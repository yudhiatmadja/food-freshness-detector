#!/usr/bin/env bash
# Download dataset citra kesegaran ke training/image/data/ + verifikasi manifest.
# Butuh: git + internet (~174 MB). Jalankan dari root trust-aware-outbreak-app.
set -e
cd "$(dirname "$0")"
if [ -d data ]; then echo "data/ sudah ada — hapus dulu bila ingin download ulang."; exit 0; fi
git clone --depth 1 https://github.com/zijianchen98/Fruit-freshness-detection-dataset.git data
python3 -c "
import json, os
man = json.load(open('manifest.json'))
n = len(os.listdir('data/JPEGImages'))
assert n == man['n_images'], f'{n} != {man[\"n_images\"]}'
print(f'OK — {n} citra terverifikasi. Lanjut: baca komentar header train_freshness_mobilenet.py')"
