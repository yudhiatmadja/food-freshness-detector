# -*- coding: utf-8 -*-
"""Fine-tune IndoBERT untuk klasifikasi teks LAPORAN gejala (Bahasa Indonesia).

================================================================================
CARA TRAINING (BACA INI DULU — training TIDAK bisa jalan di device saat ini)
================================================================================
1. KENAPA DIPENDING DI DEVICE INI
   - IndoBERT-base ≈ 124 jt parameter; fine-tuning butuh GPU + RAM besar + download
     ±500 MB model + dataset. Device ini tidak memadai → training dilakukan di
     mesin lain (Google Colab GPU gratis / workstation lab / server kampus).

2. PERSIAPAN DI MESIN TRAINING (Colab disarankan)
   a. Buka Google Colab → Runtime → Change runtime type → GPU (T4 gratis cukup).
   b. Upload 3 file: script ini, training/dataset_template.csv (yg SUDAH diisi
      anotasi, lihat aturan di file tsb), training/requirements-train.txt.
   c. Install dependensi (1x per sesi Colab):
        !pip install -r training/requirements-train.txt
      Isi requirements: torch, transformers>=4.44, datasets, scikit-learn,
      pandas, accelerate. (±5–10 menit download pertama, lalu di-cache.)

3. SIAPKAN DATA (paling penting — §6.1 derived annotations)
   - Format: CSV kolom [text,label] persis seperti training/dataset_template.csv.
   - Label WAJIB salah satu: positive | explicit_negative | non_report
     (definisi SAMA dgn src/engine/textTriage.ts — jangan ubah nama label).
   - Aturan ekstraksi/duplikasi/ketidakpastian dicatat di dataset_template.csv;
     minimal 300–500 baris berlabel dgn seimbang antar kelas untuk hasil yg stabil.
   - Pisahkan test set (10–20%) yg TIDAK PERNAH dilihat saat tuning (§9), dan
     simpan daftar id-nya agar split reproducible (argumen --seed).

4. JALANKAN TRAINING (contoh perintah, sesuaikan path)
        python training/train_report_classifier.py \
          --train training/dataset_labeled_train.csv \
          --valid training/dataset_labeled_valid.csv \
          --test  training/dataset_labeled_test.csv \
          --model indobenchmark/indobert-base-p1 \
          --epochs 3 --batch 16 --lr 5e-5 --seed 42 \
          --out training/saved_model
   - Lama: ±15–40 menit di GPU T4 untuk ~1–2 rb baris, 3 epoch.
   - Output: training/saved_model/ (config, pytorch_model.bin, tokenizer) +
     training/saved_model/eval_report.json (accuracy, precision, recall, F1,
     confusion matrix) + training/saved_model/threshold_note.txt.
   - Jika "CUDA out of memory": turunkan --batch ke 8, atau --maxlen 96.

5. EVALUASI & KEPUTUSAN GO/NO-GO (§11.1 versi modeling)
   - Bandingkan F1 model vs baseline keyword (src/engine/textTriage.ts) pada TEST
     yg sama. Lanjut integrasi hanya jika F1 naik ≥ 0.05 absolut dgn CI yg jelas.
   - Catat failure cases (slang daerah, singkatan) sebagai keterbatasan.

6. INTEGRASI KE APLIKASI (setelah training sukses)
   a. Convert ke format mobile (pilih satu):
        - ONNX:  python training/export_onnx.py --model training/saved_model
        - atau task khusus teks via transformers.js / ONNX Runtime Mobile.
   b. Taruh hasil di: assets/model/indobert-laporan/
   c. Ganti isi classifyReportText() di src/engine/textTriage.ts dgn pemanggil
      model (template pengganti sudah dikomen di file tsb).
   d. Ulangi E2 (precision/recall) + E8 (Brier/ECE) sebagai ablation
      keyword vs IndoBERT; laporkan Δ-nya di paper (§E5).

7. ETIKA (§10): data training TIDAK boleh memuat identitas anak/korban/sekolah
   yg dapat diidentifikasi tanpa izin. Anonimkan sebelum upload ke Colab.
================================================================================
Penggunaan: python train_report_classifier.py --train ... --valid ... [args]
Hipotesis yg diuji: H1 (deteksi) via kualitas klasifikasi laporan → E2/E8.
"""

import argparse
import json
import os
import random

# NOTE: import berat (torch/transformers/sklearn) dilakukan di dalam main() agar
# file ini tetap bisa dibuka/dibaca tanpa instalasi — training HANYA jalan dgn
# `python train_report_classifier.py ...` di mesin yg sudah `pip install -r requirements-train.txt`.


LABELS = ["positive", "explicit_negative", "non_report"]


def set_seed(seed: int):
    import numpy as np  # noqa: F401  (diimpor di sini agar file ringan saat dibaca)
    import torch

    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def load_csv(path: str):
    """Kembalikan (texts, label_ids). Validasi label ketat sesuai kontrak TextLabel."""
    import pandas as pd

    df = pd.read_csv(path)
    assert {"text", "label"} <= set(df.columns), "CSV wajib punya kolom [text,label]"
    bad = set(df["label"].unique()) - set(LABELS)
    assert not bad, f"Label tak dikenal {bad}; hanya boleh {LABELS}"
    return df["text"].astype(str).tolist(), [LABELS.index(x) for x in df["label"].tolist()]


def main():
    ap = argparse.ArgumentParser(description="Fine-tune IndoBERT klasifikasi laporan (ID).")
    ap.add_argument("--train", required=True, help="CSV train [text,label]")
    ap.add_argument("--valid", required=True, help="CSV validasi [text,label] (threshold & early stop)")
    ap.add_argument("--test", required=True, help="CSV test HELD-OUT [text,label] (evaluasi akhir, 1x saja)")
    ap.add_argument("--model", default="indobenchmark/indobert-base-p1")
    ap.add_argument("--epochs", type=int, default=3)
    ap.add_argument("--batch", type=int, default=16, help="turunkan ke 8 bila OOM")
    ap.add_argument("--lr", type=float, default=5e-5)
    ap.add_argument("--maxlen", type=int, default=128)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--out", default="training/saved_model")
    args = ap.parse_args()

    set_seed(args.seed)
    import numpy as np
    import torch
    from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
    from transformers import (AutoModelForSequenceClassification, AutoTokenizer,
                              Trainer, TrainingArguments)

    print(f"[1/5] Model: {args.model} | device: {'cuda' if torch.cuda.is_available() else 'cpu (LAMBAT — pakai GPU)'}")
    tok = AutoTokenizer.from_pretrained(args.model)
    model = AutoModelForSequenceClassification.from_pretrained(args.model, num_labels=3)

    def tok_batch(texts):
        return tok(texts, padding="max_length", truncation=True, max_length=args.maxlen)

    class DS(torch.utils.data.Dataset):
        def __init__(self, texts, ids):
            self.enc = tok_batch(texts)
            self.ids = ids

        def __len__(self):
            return len(self.ids)

        def __getitem__(self, i):
            return {"input_ids": torch.tensor(self.enc["input_ids"][i]),
                    "attention_mask": torch.tensor(self.enc["attention_mask"][i]),
                    "labels": torch.tensor(self.ids[i])}

    tr_t, tr_y = load_csv(args.train)
    va_t, va_y = load_csv(args.valid)
    te_t, te_y = load_csv(args.test)
    print(f"[2/5] Data: train={len(tr_y)} valid={len(va_y)} test(held-out)={len(te_y)}")

    targs = TrainingArguments(
        output_dir=os.path.join(args.out, "checkpoints"),
        num_train_epochs=args.epochs,
        per_device_train_batch_size=args.batch,
        per_device_eval_batch_size=args.batch,
        learning_rate=args.lr,
        warmup_steps=100,
        weight_decay=0.01,
        eval_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="f1",
        logging_steps=50,
        seed=args.seed,
        report_to="none",
    )

    def compute_metrics(p):
        pred = np.argmax(p.predictions, axis=1)
        return {"accuracy": accuracy_score(p.label_ids, pred),
                "f1": f1_score(p.label_ids, pred, average="macro")}

    from transformers import EarlyStoppingCallback  # noqa: E402

    trainer = Trainer(model=model, args=targs,
                      train_dataset=DS(tr_t, tr_y), eval_dataset=DS(va_t, va_y),
                      compute_metrics=compute_metrics,
                      callbacks=[EarlyStoppingCallback(early_stopping_patience=2)])
    print("[3/5] Training berjalan... (jangan tutup sesi Colab; ±15–40 mnt di T4)")
    trainer.train()

    print("[4/5] Evaluasi HELD-OUT test (sekali saja — §9, jangan tuning dari sini)")
    pred = trainer.predict(DS(te_t, te_y)).predictions.argmax(axis=1)
    report = {"accuracy": float(accuracy_score(te_y, pred)),
              "macro_f1": float(f1_score(te_y, pred, average="macro")),
              "per_class": classification_report(te_y, pred, target_names=LABELS, output_dict=True),
              "confusion_matrix": confusion_matrix(te_y, pred).tolist(),
              "model": args.model, "seed": args.seed}
    os.makedirs(args.out, exist_ok=True)
    trainer.save_model(args.out)
    tok.save_pretrained(args.out)
    with open(os.path.join(args.out, "eval_report.json"), "w") as f:
        json.dump(report, f, indent=2)
    with open(os.path.join(args.out, "threshold_note.txt"), "w") as f:
        f.write("Threshold keputusan deployment (default argmax) dipilih di VALIDASI, bukan test (§9).\n"
                "Bila butuh threshold per-kelas (mis. utamakan recall 'positive'), tune di valid dan catat di sini.\n")
    print(f"[5/5] SELESAI. acc={report['accuracy']:.3f} macroF1={report['macro_f1']:.3f}")
    print(f"Model → {args.out} | laporan → {args.out}/eval_report.json")
    print("Langkah berikut: lihat Komentar no.6 di header file ini (export ONNX + integrasi + ablation E2/E8).")


if __name__ == "__main__":
    main()
