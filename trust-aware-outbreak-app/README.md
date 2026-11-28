# Trust-Aware Early Foodborne Outbreak Detection — Mobile App (Blueprint v2.3)

Implementasi mobile end-to-end (React Native via Expo, TypeScript) dari
**Research Blueprint v2.3**: *Trust-Aware Early Foodborne Outbreak Detection
Under Sparse, Unreliable, and Collusive Reporting* (kasus motivasi: program makan sekolah Indonesia).

> Status jujur: ini **artefak engineering + simulator**, bukan bukti novelty / validasi lapangan.
> Semua hasil simulator diberi label **SIMULATION-BASED** (§9). Novelty & target Q1 **belum terverifikasi** (§15).

## 1. Cara jalan (lu tinggal ini doang, bang)

```powershell
cd trust-aware-outbreak-app
npm install
npx expo start
# scan QR pakai Expo Go (Android/iOS), atau tekan `w` untuk web, `a` untuk emulator Android
```

Dependensi sengaja minimal (expo + react-native + async-storage, tanpa lib navigasi/chart)
agar instalasi ringan dan tidak gampang pecah.

## 2. Struktur & pemetaan blueprint

| Path | Isi | Blueprint |
|---|---|---|
| `App.tsx` | entry + 5 tab | Fig.1 pipeline |
| `src/engine/types.ts` | O(g,t), positive/explicit_negative/missing, reporter aᵢ/bᵢ, SimConfig | §4.1, §4.2, §5, §6 |
| `src/engine/inference.ts` | log-LR + Beta + cap, cluster-cap, grouping, posterior | §4.2–§4.5 |
| `src/engine/baselines.ts` | naive-count, majority, reliability-only (Dawid–Skene-lite), truth-discovery-lite | §8.1 |
| `src/engine/metrics.ts` | delay, recall, missed, false-alarm/group-day, precision, FPR, Brier, log-loss, ECE | §8.2 |
| `src/simulator/simulator.ts` | event stream + attacker static/fragmented/adaptive/silence | §5, §6 |
| `src/simulator/experiments.ts` | runner **E1–E9** + tune threshold di validasi + CI95 | §7, §9, H1–H3 |
| `src/screens/ReportScreen.tsx` | form lapor + provenance/eventKey | §2.2, §4.1, §4.4 |
| `src/screens/TriageScreen.tsx` | P(O\|D) per grup + flag koordinasi + audit | Fig.1, §4.3–§4.5, §10 |
| `src/screens/ReliabilityScreen.tsx` | aᵢ/bᵢ + verifikasi outcome | §4.2, §10 |
| `src/screens/ExperimentsScreen.tsx` | UI E1–E9 | §7 |
| `src/screens/AboutScreen.tsx` | batasan, etika, threshold | §9, §10, §15 |

Kebijakan §7 soal "1 peneliti" **diabaikan sesuai permintaan**: semua E1–E9 diimplementasikan
(E1–E5 wajib, E6 sangat disarankan, E7–E8 pendukung, E9 opsional — semua bisa dijalankan dari tab Eksperimen).

## 3. Keputusan engineering penting (ditulis eksplisit agar tidak overclaim)

1. **No-report = missing (0 kontribusi)** — tidak pernah dianggap negatif (§4.1, §10).
2. **Koordinasi ≠ vonis kolusi** — flag cluster = indikator, bukan bukti; false clustering (sekolah satu batch) dilaporkan sebagai risiko (§4.3).
3. **Cap anti-fragmen**: cluster-cap ±4 + global-cap ±8 — total influence attacker tidak naik saat dipecah (diuji E4).
4. **Grouping konservatif**: eventKey sama + <60 mnt → 1 bukti terkuat; sisanya dicatat di audit (bukan model dependensi lengkap — §4.4).
5. **Threshold hanya dari validation seeds**; tuning attacker ≠ held-out attacker (§9).
6. **Reliabilitas hanya dari outcome terverifikasi**; verification bias dicatat di audit (§4.2).
7. **Data lapangan vs simulasi dipisah**: `seedData.ts` = operasional (tanpa ground truth); `simulator.ts` = synthetic (dengan ground truth). Jangan satukan klaimnya (§6.1).

## 4. Verifikasi cepat tanpa HP

```powershell
npx tsc --noEmit
```

Lalu buka tab **Eksperimen → Jalankan SEMUA** untuk E1–E9 (±10–20 detik di HP).

## 4b. Dataset real (sudah didownload & dipasang)

- **CDC NORS public dataset** (Public Domain U.S. Government), via Socrata API
  `https://data.cdc.gov/resource/5xkq-dg7x.json`, diakses 28 Nov 2026.
- Filter: `primary_mode='Food' AND setting='School/college/university'` → **401 insiden (1998–2023)**.
- File: `assets/data/nors_school_food_raw.json` (mentah, 117 KB) → `src/data/norsSchoolFood.ts`
  (kompak, auto-generated) → audit & grounding di `src/data/norsAudit.ts` → tab **Histori**.
- Posisi jujur (§6.1/§6.2, ditampilkan di tab Histori): hanya tahun+bulan onset (tanpa waktu
  laporan → delay historis presisi TIDAK bisa diklaim), tanpa identitas pelapor (aᵢ/bᵢ tidak
  bisa dipelajari), tanpa metadata dapur/batch/pemasok, tanpa denominator (prior tidak bisa
  di-fit). Dipakai untuk: motivasi, tren deskriptif, grounding skala simulator. E1–E6 tetap
  SIMULATION-BASED. Bukan data MBG — jangan klaim validasi operasional.

## 4c. Training (DIPENDING — tidak bisa di device ini, code + caranya sudah disiapkan)

- Script: `training/train_report_classifier.py` — **cara training lengkap ada di komentar
  header file itu** (langkah Colab GPU, pip install, format data, perintah run, evaluasi,
  export ONNX, integrasi). Ringkasnya: isi `training/dataset_template.csv` (aturan di
  `training/dataset_template_README.txt`, minimal 300–500 baris) → training di Colab GPU
  ±15–40 menit → model ke `assets/model/indobert-laporan/` → ganti `classifyReportText()`.
- Dependensi training: `training/requirements-train.txt` (hanya di mesin training).
- Selama model belum ada, app memakai fallback kata-kunci offline
  (`src/engine/textTriage.ts`) — kontrak label identik sehingga penggantian tinggal swap.

## 5. Yang BELUM / jangan diklaim

- Severity modeling: dikeluarkan dari inti (§1) — tidak ada di app.
- Validasi lapangan/MBG operasional: butuh data feasibility audit (§6.2) — app ini simulasi + pelaporan.
- Q1: aspirasi, bukan jaminan (§14).
