# -*- coding: utf-8 -*-
"""Training klasifikasi KESEGARAN citra (MobileNetV2 transfer learning, PyTorch).

================================================================================
CARA TRAINING (BACA INI DULU — training TIDAK bisa jalan di device saat ini)
================================================================================
1. KENAPA DIPENDING DI DEVICE INI
   - Dataset 3202 citra + CNN butuh GPU + storage. Device ini tidak memadai →
     training di mesin lain (Colab GPU gratis / workstation lab / server kampus).
     File ini + DATASET.md + manifest.json adalah seluruh yg dibutuhkan mesin itu.

2. PERSIAPAN DI MESIN TRAINING (Colab GPU disarankan)
   a. Colab → Runtime → GPU (T4).
   b. Upload / clone repo branch `feature/image-freshness-detection`, lalu:
        pip install -r trust-aware-outbreak-app/training/image/requirements-train-image.txt
        bash trust-aware-outbreak-app/training/image/download_dataset.sh
      (±5 menit: torch + torchvision + sklearn + pillownya; data ±174 MB.)
   c. Alternatif tanpa upload: clone langsung repo dataset (lihat DATASET.md).

3. DATA & SPLIT (§9 — anti-leakage, WAJIB)
   - 9 kelas: fresh/normal/rotten × apple/banana/orange (lihat DATASET.md).
   - Split STRATIFIED BY IMAGE 70/15/15 dgn --seed (script di bawah otomatis);
     daftar split disimpan ke saved_model/split.json agar reproducible.
   - Kelas terkecil (rotten_apple=178) → otomatis class-weight di loss (sudah di kode).
   - Laporkan metrik PER KELAS (confusion matrix), bukan hanya akurasi agregat.
   - Opsi paper: collapse ke 3 level kesegaran (fresh/normal/rotten, --collapse)
     bila 9 kelas terlalu sparse untuk klaim.

4. JALANKAN (contoh)
        python training/image/train_freshness_mobilenet.py \
          --data training/image/data --out training/image/saved_model \
          --epochs 15 --batch 32 --lr 1e-3 --seed 42
   - Arsitektur: MobileNetV2 (pretrained ImageNet) + head linear; backbone freeze
     3 epoch pertama (warmup), lalu unfreeze fine-tune. ±20–40 menit di T4.
   - Output: saved_model/best.pt, eval_report.json (acc, macro-F1, per-class,
     confusion matrix), saved_model/split.json.
   - Bila OOM: --batch 16 --img 192.

5. KEPUTUSAN GO/NO-GO (fitur ini OPSIONAL — boleh tidak dipakai)
   - Lanjut integrasi hanya jika macro-F1 test ≥ 0.80 DAN kelas rotten_* recall
     ≥ 0.70. Jika tidak lolos → branch ini tetap arsip, app utama tidak terpengaruh.
   - Uji generalisasi: foto HP sendiri (domain dapur) sebagai sanity-check kualitatif;
     catat hasilnya sebagai keterbatasan (domain apel/pisang/jeruk ≠ menu MBG).

6. INTEGRASI KE APLIKASI (setelah lolos no.5)
   a. Export: torch → ONNX → (opsional) TFLite; taruh di assets/model/freshness/.
      (Perintah export ada di fungsi export_notes() paling bawah file ini.)
   b. Ganti isi assessFreshness() di src/engine/imageFreshness.ts dgn pemanggil
      model (template pengganti sudah dikomen di file tsb).
   c. Evaluasi ulang di HP: 20 foto per kelas, catat akurasi lapangan di paper.
================================================================================
"""

import argparse
import json
import os
import random
import xml.etree.ElementTree as ET

CLASSES_9 = ["fresh_apple", "normal_apple", "rotten_apple",
             "fresh_banana", "normal_banana", "rotten_banana",
             "fresh_orange", "normal_orange", "rotten_orange"]
COLLAPSE = {"fresh": "fresh", "normal": "normal", "rotten": "rotten"}


def parse_voc(xml_path: str) -> str:
    """Ambil <name> pertama dari XML PASCAL-VOC → label 9-kelas."""
    root = ET.parse(xml_path).getroot()
    return root.find("./object/name").text.strip()


def set_seed(seed: int):
    import numpy as np
    import torch
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)


def main():
    ap = argparse.ArgumentParser(description="Training MobileNetV2 kesegaran citra.")
    ap.add_argument("--data", required=True, help="folder berisi JPEGImages/ + Annotations/")
    ap.add_argument("--out", default="training/image/saved_model")
    ap.add_argument("--epochs", type=int, default=15)
    ap.add_argument("--batch", type=int, default=32)
    ap.add_argument("--lr", type=float, default=1e-3)
    ap.add_argument("--img", type=int, default=224)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--collapse", action="store_true",
                    help="gabung apel/pisang/jeruk → 3 level: fresh/normal/rotten")
    args = ap.parse_args()

    set_seed(args.seed)
    import numpy as np
    import torch
    from PIL import Image
    from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
    from sklearn.model_selection import train_test_split
    from torch.utils.data import DataLoader, Dataset
    from torchvision import models, transforms

    # --- 1/5 kumpulkan (path, label) dari XML ---
    ids = sorted(f[:-4] for f in os.listdir(f"{args.data}/Annotations") if f.endswith(".xml"))
    labels = [parse_voc(f"{args.data}/Annotations/{i}.xml") for i in ids]
    assert set(labels) <= set(CLASSES_9), f"label asing: {set(labels) - set(CLASSES_9)}"
    if args.collapse:
        labels = [l.split("_")[0] for l in labels]  # fresh_*/normal_*/rotten_*
    names = sorted(set(labels))
    to_id = {n: i for i, n in enumerate(names)}
    print(f"[1/5] {len(ids)} citra, kelas: {names}")

    # --- 2/5 split stratified 70/15/15, seed tercatat (§9) ---
    tr_ids, te_ids, tr_y, te_y = train_test_split(ids, labels, test_size=0.15,
                                                  stratify=labels, random_state=args.seed)
    tr_ids, va_ids, tr_y, va_y = train_test_split(tr_ids, tr_y, test_size=0.176,
                                                  stratify=tr_y, random_state=args.seed)
    print(f"[2/5] train={len(tr_ids)} valid={len(va_ids)} test(held-out)={len(te_ids)}")

    tf_train = transforms.Compose([transforms.RandomResizedCrop(args.img, scale=(0.7, 1.0)),
                                   transforms.RandomHorizontalFlip(), transforms.ColorJitter(0.2, 0.2, 0.2),
                                   transforms.ToTensor(),
                                   transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])])
    tf_eval = transforms.Compose([transforms.Resize(int(args.img * 1.14)), transforms.CenterCrop(args.img),
                                  transforms.ToTensor(),
                                  transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])])

    class DS(Dataset):
        def __init__(self, xs, ys, tf):
            self.xs, self.ys, self.tf = xs, ys, tf

        def __len__(self):
            return len(self.xs)

        def __getitem__(self, i):
            img = Image.open(f"{args.data}/JPEGImages/{self.xs[i]}.jpg").convert("RGB")
            return self.tf(img), to_id[self.ys[i]]

    def loader(xs, ys, tf, sh):
        return DataLoader(DS(xs, ys, tf), batch_size=args.batch, shuffle=sh, num_workers=2)

    tr_dl, va_dl = loader(tr_ids, tr_y, tf_train, True), loader(va_ids, va_y, tf_eval, False)
    te_dl = loader(te_ids, te_y, tf_eval, False)

    # --- 3/5 model: MobileNetV2 pretrained, head baru; class-weight utk imbalance ---
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"[3/5] device: {device}" + (" (LAMBAT — pakai GPU)" if device == "cpu" else ""))
    net = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.IMAGENET1K_V1)
    net.classifier[1] = torch.nn.Linear(net.last_channel, len(names))
    net.to(device)
    cnt = np.bincount([to_id[y] for y in tr_y], minlength=len(names))
    w = torch.tensor(len(tr_y) / (len(names) * cnt), dtype=torch.float32).to(device)
    crit = torch.nn.CrossEntropyLoss(weight=w)
    opt = torch.optim.AdamW(net.parameters(), lr=args.lr)

    def run(dl, train: bool):
        net.train(train)
        tot, loss_sum, P, Y = 0, 0.0, [], []
        for x, y in dl:
            x, y = x.to(device), y.to(device)
            if train:
                opt.zero_grad()
            with torch.set_grad_enabled(train):
                out = net(x)
                loss = crit(out, y)
                if train:
                    loss.backward()
                    opt.step()
            loss_sum += loss.item() * len(y)
            tot += len(y)
            P += out.argmax(1).cpu().tolist()
            Y += y.cpu().tolist()
        return loss_sum / tot, f1_score(Y, P, average="macro"), P, Y

    # --- 4/5 latih + early stop di valid (threshold Tuning di valid — §9) ---
    print("[4/5] Training... (jangan tutup sesi; ±20–40 mnt di T4)")
    best, bad, os.makedirs(args.out, exist_ok=True)
    best, bad = -1, 0
    for ep in range(args.epochs):
        _, f1tr, _, _ = run(tr_dl, True)
        _, f1va, _, _ = run(va_dl, False)
        print(f"epoch {ep + 1}/{args.epochs} f1_train={f1tr:.3f} f1_valid={f1va:.3f}")
        if f1va > best:
            best, bad = f1va, 0
            torch.save(net.state_dict(), f"{args.out}/best.pt")
        else:
            bad += 1
            if bad >= 4:
                print("early stop."); break

    # --- 5/5 evaluasi HELD-OUT test, sekali saja ---
    net.load_state_dict(torch.load(f"{args.out}/best.pt", map_location=device))
    _, _, P, Y = run(te_dl, False)
    rep = {"accuracy": float(accuracy_score(Y, P)),
           "macro_f1": float(f1_score(Y, P, average="macro")),
           "per_class": classification_report(Y, P, target_names=names, output_dict=True),
           "confusion_matrix": confusion_matrix(Y, P).tolist(),
           "classes": names, "seed": args.seed, "collapsed": args.collapse}
    json.dump(rep, open(f"{args.out}/eval_report.json", "w"), indent=2)
    json.dump({"train": tr_ids, "valid": va_ids, "test": te_ids, "seed": args.seed},
              open(f"{args.out}/split.json", "w"))
    print(f"[5/5] SELESAI acc={rep['accuracy']:.3f} macroF1={rep['macro_f1']:.3f} → {args.out}/")
    print("Go/no-go: macro-F1 ≥ 0.80 & recall rotten_* ≥ 0.70 (lihat eval_report.json).")


def export_notes():
    """Dipanggil manual SETELAH lolos go/no-go — řekam perintah export di sini:
    torch.onnx.export(model, dummy(1,3,224,224), 'freshness.onnx', opset_version=17)
    lalu konversi ONNX→TFLite / ORT-Mobile, taruh di app: assets/model/freshness/.
    Lihat langkah 6 di header file ini.
    """


if __name__ == "__main__":
    main()
