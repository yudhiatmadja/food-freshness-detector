#Requires -Version 5.1
# Download dataset citra kesegaran ke training/image/data/ + verifikasi manifest.
# Butuh: git + internet (~174 MB). Jalankan dari root trust-aware-outbreak-app.
$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot 'data'
if (Test-Path $root) { Write-Host 'data/ sudah ada — hapus dulu bila ingin download ulang.'; exit 0 }
git clone --depth 1 https://github.com/zijianchen98/Fruit-freshness-detection-dataset.git $root
$man = Get-Content (Join-Path $PSScriptRoot 'manifest.json') | ConvertFrom-Json
$n = (Get-ChildItem (Join-Path $root 'JPEGImages') -File).Count
Write-Host "Images: $n (manifest: $($man.n_images))"
if ($n -ne $man.n_images) { throw 'Jumlah file TIDAK cocok dengan manifest!' }
Write-Host 'OK — dataset terverifikasi. Lanjut: baca komentar header train_freshness_mobilenet.py'
