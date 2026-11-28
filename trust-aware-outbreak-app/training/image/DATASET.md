# Dataset citra kesegaran — training/image/ (BRANCH FITUR, opsional)

**Sumber:** `zijianchen98/Fruit-freshness-detection-dataset` (GitHub),
**Lisensi Apache-2.0**. Format PASCAL-VOC: `JPEGImages/*.jpg` + `Annotations/*.xml`
(label di tag `<name>`).

**Isi (manifest.json, terverifikasi sha1):** 3202 citra, 9 kelas.

| Kelas | n | Kelas | n | Kelas | n |
|---|---|---|---|---|---|
| fresh_apple | 444 | normal_apple | 319 | rotten_apple | 178 |
| fresh_banana | 394 | normal_banana | 525 | rotten_banana | 393 |
| fresh_orange | 310 | normal_orange | 328 | rotten_orange | 311 |

**Catatan jujur untuk paper:**
- Ketidakseimbangan kelas (rotten_apple hanya 178) → wajib class-weight / oversampling
  saat training, dan laporkan metrik PER KELAS, bukan hanya akurasi agregat.
- Domain = apel/pisang/jeruk pasar; generalisasi ke menu MBG (ayam, telur, susu, sayur)
  BELUM terbukti → bila dipakai di paper, labeli *out-of-domain pilot*, atau kumpulkan
  data dapur sendiri (lihat template di bawah).
- Foto pengguna (kamera/galeri) TIDAK dikirim ke mana pun — inferensi on-device setelah
  model diekspor (TFLite/ONNX). Tanpa identitas anak/orang di frame bila memungkinkan (§10).

**Cara mendapatkan data (tidak di-commit ke git — 174 MB):**
```powershell
# Windows
powershell -ExecutionPolicy Bypass -File training/image/download_dataset.ps1
# Linux/macOS
bash training/image/download_dataset.sh
```
Script meng-clone repo sumber (depth-1) ke `training/image/data/` lalu verifikasi
jumlah file + sha1 terhadap `manifest.json`. Butuh git + internet (±174 MB).

**Struktur setelah download:**
```
training/image/
  data/JPEGImages/*.jpg + data/Annotations/*.xml   (gitignored)
  manifest.json        (commit: daftar file + sha1 + jumlah kelas)
  train_freshness_mobilenet.py  (training, DIPENDING — cara di komentar header)
  requirements-train-image.txt
  DATASET.md (file ini)
```
