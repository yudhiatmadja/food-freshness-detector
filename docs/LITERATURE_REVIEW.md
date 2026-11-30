# Literature Review — 25 Artikel Review Jurnal (2021–2026)

**Penelitian:** Trust-Aware Early Foodborne Outbreak Detection (Blueprint v2.3)
**Tanggal pencarian:** 30 November 2026 • **Rentang:** 2021–2026 • **Berkas ringkasan:** 1 file (ini)
**Status jujur:** tahap *triage* dari abstrak + halaman metadata penerbit. **Belum ada yang dibaca
full-text** — matriks §11 blueprint baru sah setelah baca paper asli, bukan abstrak.
Kolom "Cek-FT" menandai info yang wajib diverifikasi saat baca penuh (daftar penulis/tahun
bertanda ⚠️ artinya belum terkonfirmasi dari snippet dan JANGAN dikutip sebelum dicek).

**File PDF:** 10 dari 25 sudah diunduh di `docs/papers/` — lihat `docs/papers/DOWNLOAD_LOG.md`
(status per paper + DOI/link utk 15 sisanya yg paywall/butuh 1 klik browser).

**Protokol pencarian:** web search dengan query per sisi masalah (truth discovery, crowdsourcing/
crowdsensing security, food safety & foodborne ML, syndromic surveillance/EWS, kalibrasi).
Kriteria inklusi: (a) tipe review/survey/systematic review di jurnal, (b) 2021–2026,
(c) relevan ke RQ1–RQ3. Kriteria eksklusi: paper riset original, preprint, proceeding,
editorial. Hasil saringan: 25 review jurnal + daftar cadangan di bawah.

## 1. Matriks audit (§11) — R=reliability, C=collusion, D=dependency, A=adaptive attacker, K=kalibrasi, O=outbreak

| # | Review | R | C | D | A | K | O |
|---|---|---|---|---|---|---|---|
| 1 | Wang dkk. 2025, IEEE TBD — Truth Discovery survey | ✓ | parsial | ✓ | ✗ | ✗ | parsial |
| 2 | Peng dkk. 2025, CAI — TD in Crowdsensing survey | ✓ | parsial | ✗ | ✗ | ✗ | ✗ |
| 3 | Hasan dkk. 2022, ACM CSUR — Privacy-Preserving Reputation survey | ✓ | ✓ | ✗ | parsial | ✗ | ✗ |
| 4 | Aaqib dkk. 2023, J Cloud Comp — IoT trust & reputation survey | ✓ | parsial | ✗ | ✗ | ✗ | ✗ |
| 5 | Suhag & Jha 2023, J Syst Archit — MCS survey | ✓ | parsial | ✗ | ✗ | ✗ | ✗ |
| 6 | Cicek & Kantarci 2023, Sensors — MCS disaster systematic review | ✓ | parsial | ✗ | ✗ | ✗ | parsial |
| 7 | Kim dkk. 2022, JNCA — location privacy MCS survey | ✓ | parsial | ✗ | ✗ | ✗ | ✗ |
| 8 | Xia & Cheng 2024, Cluster Comp — PPFL vs poisoning survey | parsial | ✓ | ✗ | ✓ | ✗ | ✗ |
| 9 | Wang dkk. 2022, Comp Rev Food Sci — ML food safety review | parsial | ✗ | ✗ | ✗ | ✗ | ✓ |
| 10 | ⚠️Annual Reviews 2023 — AI for Food Safety review | parsial | ✗ | ✗ | ✗ | ✗ | ✓ |
| 11 | Mu 2024, Comp Rev Food Sci — AI/big data/IoT early warning review | parsial | ✗ | ✗ | ✗ | ✗ | ✓ |
| 12 | Salaris dkk. 2025, Foods — social media foodborne systematic review | parsial | ✗ | ✗ | ✗ | ✗ | ✓ |
| 13 | Du & Guo 2022, Food Control — ML foodborne surveillance framework | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ |
| 14 | Deng dkk. 2021, Annu Rev Food Sci — Emerging ML in food safety | parsial | ✗ | ✗ | ✗ | ✗ | ✓ |
| 15 | Meckawy dkk. 2022, BMC Public Health — EWS effectiveness SR | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| 16 | ⚠️BMC Public Health 2024 — EWS progress review 2019–2023 | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| 17 | Spector dkk. 2022, IJERPH — syndromic surveillance mass gathering SR | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| 18 | Alkhattabi dkk. 2023, DMPHP — syndromic surveillance disaster review | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| 19 | Hyllestad dkk. 2021, BMC Infect Dis — waterborne syndromic SR | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| 20 | Hussain-Alkhateeb dkk. 2021, PLOS NTD — EWS vector-borne SR | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| 21 | Morbey dkk. 2024, JMIR — 25 thn syndromic surveillance Inggris | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ |
| 22 | Liscano dkk. 2025, IJERPH — social media early warning SR | parsial | ✗ | ✗ | ✗ | ✗ | ✓ |
| 23 | Wang dkk. 2023, BDCC — social media outbreak prediction review | parsial | ✗ | ✗ | ✗ | ✗ | ✓ |
| 24 | Gawlikowski dkk. 2023, Artif Intell Rev — uncertainty in DNN survey | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ |
| 25 | Silva Filho dkk. 2023, Machine Learning — classifier calibration survey | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ |

## 2. Ringkasan per review

### A. Truth discovery, reputasi & keamanan crowdsensing (R1–R8 → RQ2)

**R1. Wang S. dkk. (2025). A Survey on Truth Discovery: Concepts, Methods, Applications, and
Opportunities. IEEE Trans. Big Data 11(2):314–332. DOI: 10.1109/TBDATA.2024.3423677**
Survei terlengkap: taksonomi objek–sumber–observasi; metode dibandingkn pd sumbu
single/multi-value, independent/dependent sources, static/dynamic, supervised/unsupervised;
+ daftar kode & dataset. **Gap-hook:** dependent-source dibahas tapi evaluasi anti-kolusi
fragmented minim → justifikasi E4 + mekanisme cap kita. Cek-FT: tabel perbandingan metode
utk baseline §8.1.

**R2. Peng Y. dkk. (2025). A Survey on Truth Discovery in Crowdsensing. Computers and
Artificial Intelligence 2(2). DOI: 10.70267/cai.25v2n2.0108**
Klasifikasi metode TD crowdsensing per paradigma modeling + tantangan data quality &
user reliability. **Gap-hook:** fokus modeling, bukan adversarial evaluation → E3/E6 kita
melengkapi. Cek-FT: venue baru, nilai seleksi sumbernya saat baca penuh.

**R3. Hasan O. dkk. (2022). Privacy-Preserving Reputation Systems…: A Survey. ACM Comput.
Surv. 55(2):32. DOI: 10.1145/3490236**
33 parameter anonimitas + 28 parameter kerahasiaan; temuan: anonimitas mempersulit
pencegahan ballot-stuffing/slandering; sistem desentralisata TANPA satupun yg tahan semua
serangan. **Gap-hook:** dukung klaim §10 (tidak tahan semua kolusi) + failure boundary H3.

**R4. Aaqib M. dkk. (2023). IoT trust and reputation: a survey and taxonomy. J. Cloud
Computing 12:42. DOI: 10.1186/s13677-023-00416-8**
SLR ACM/IEEE/Elsevier/Springer; model trust tradisional tak cukup utk perilaku dinamis.
**Gap-hook:** pembanding skema update aᵢ/bᵢ kita (Beta + verifikasi) vs model dinamis IoT.

**R5. Suhag D. & Jha V. (2023). A comprehensive survey on mobile crowdsensing systems.
J. Syst. Architecture 142:102952.**
Arsitektur MCS umum. **Pakai utk:** positioning komponen app (Lapor→Triase) di Related Work.

**R6. Cicek D. & Kantarci B. (2023). Use of MCS in disaster management: systematic review.
Sensors 23(3):1699.**
Tantangan + open issues MCS tanggap bencana ≈ setting sparse & tak tepercaya kita.
**Gap-hook:** bukti tak ada evaluasi adversarial terfragmentasi → E4/E6.

**R7. Kim J.W. dkk. (2022). Privacy-preserving mechanisms for location privacy in MCS:
A survey. J. Netw. Comput. Appl. 200:103315.**
Trade-off privasi vs utilitas/keamanan. **Pakai utk:** argumen etika §10 (anonimisasi
vs akuntabilitas pelapor).

**R8. Xia F. & Cheng W. (2024). A survey on privacy-preserving FL against poisoning attacks.
Cluster Computing 27:13565–13582. DOI: 10.1007/s10586-024-04629-7**
Taksonomi serangan poisoning adaptif + defense. **Gap-hook:** attacker adaptif yg belajar
↔ held-out attacker E6/H3 kita.

### B. Food safety & foodborne ML (R9–R14 → RQ1)

**R9. Wang X. dkk. (2022). Application of ML to the monitoring and prediction of food safety:
A review. Comp. Rev. Food Sci. Food Saf. 21(1):416–434. DOI: 10.1111/1541-4337.12868**
SLR EFSA-style (Scopus/CAB/IEEE, 2011–2021): dominan Bayesian nets, NN, SVM; semua klaim
akurasi tinggi (waspada publication bias). Saran sumber data & variabel input.
**Gap-hook:** tak satu pun gabung reliability pelapor + collusion → celah RQ1–RQ2.

**R10. ⚠️ How Can AI Help Improve Food Safety? (2023). Annual Reviews.
DOI: 10.1146/annurev-food-060721-013815** (daftar penulis ⚠️ cek-FT)
Early warning outbreak + source attribution sbg aplikasi AI; hambatan: data sharing &
kolaborasi. **Pakai utk:** motivasi + batasan data §6.

**R11. Mu (2024). Making food systems more resilient… AI, big data, IoT… Comp. Rev. Food
Sci. DOI: 10.1111/1541-4337.13296**
Review 40 riset + 57 review: sistem real-time multi-sumber; reproducibility challenging;
masih butuh expert judgment. **Gap-hook:** dukung posisi blueprint: warning = triase,
bukan keputusan otomatis (§10).

**R12. Salaris S. dkk. (2025). Foodborne Event Detection Based on Social Media Mining:
A Systematic Review. Foods 14(2):239. DOI: 10.3390/foods14020239**
PRISMA (PubMed/EMBASE/Scopus/WoS s.d. Des 2024): sosmed+ML utk event tak terlapor.
**Gap-hook:** sumber tak tepercaya diakui tapi ketahanan terhadap manipulasi koordinasi
tak dievaluasi → RQ2 kita.

**R13. Du Y. & Guo Y. (2022). Machine learning techniques and research framework in
foodborne disease surveillance system. Food Control 131:108448.**
Framework riset surveilans foodborne + ML. Cek-FT: pastikan porsi validasi empirisnya
sblm jadikan baseline pembanding.

**R14. Deng X. dkk. (2021). Emerging applications of ML in food safety. Annu. Rev. Food
Sci. Technol. 12:513–538.**
Review awal ML food safety. **Pakai utk:** pelacak pergeseran metode 2021→2026.

### C. Syndromic surveillance & early warning systems (R15–R23 → RQ1)

**R15. Meckawy R. dkk. (2022). Effectiveness of EWS in infectious diseases outbreaks:
a systematic review. BMC Public Health 22:2216. DOI: 10.1186/s12889-022-14625-4**
EWS data pra-diagnosis (sindromik) lebih proaktif, TAPI proaktif ≠ efektif deteksi.
**Gap-hook:** kutipan kunci utk hipotesis H1 yg hati-hati (delay vs false-alarm trade-off).

**R16. ⚠️ Reviewing the progress of infectious disease EWS and planning for the future
(2024). BMC Public Health 24:3080. DOI: 10.1186/s12889-024-20537-2** (penulis ⚠️ cek-FT)
Review 49 artikel (2019–2023, WoS/PubMed/CNKI): kelemahan model manual & statistik.
**Pakai utk:** update lanskap pasca-2022.

**R17. Spector E. dkk. (2022). Syndromic Surveillance Systems for Mass Gatherings:
A Scoping Review. IJERPH. DOI: 10.3390/ijerph19084673**
19 studi: sumber ED dominan; TAK terbukti andal deteksi event kritis.
**Gap-hook:** peringatan overclaim EWS — nada yg sama dgn §10/§14 blueprint.

**R18. Alkhattabi E. dkk. (2023). Syndromic Surveillance Implementation During Disaster
Events. Disaster Med. Public Health Prep. 17:e542. DOI: 10.1017/dmp.2023.204**
16 studi: timely tapi sensitif pd incomplete/erroneous reporting → perlu standardisasi.
**Gap-hook:** analogi langsung error pelapor kita (E2).

**R19. Hyllestad S. dkk. (2021). Effectiveness of syndromic surveillance for early detection
of waterborne outbreaks: SR. BMC Infect. Dis. 21:696. DOI: 10.1186/s12879-021-06387-y**
ROBINS-I + PRECEPT; bukti terbatas & heterogen. **Pakai utk:** standar penilaian bias
utk audit data kita (§6.2).

**R20. Hussain-Alkhateeb L. dkk. (2021). EWS for vector-borne outbreaks: scoping review.
PLOS NTD. DOI: 10.1371/journal.pntd.0009686**
37 studi: EWS canggih pun gagal bila tak terintegrasi ke sistem nasional & aksi lokal.
**Gap-hook:** relevansi operasional MBG: integrasi dinkes/puskesmas > akurasi model.

**R21. Morbey R. dkk. (2024). 25-Year Evolution of Real-Time Syndromic Surveillance in
England. JMIR 26:e58704. DOI: 10.2196/58704**
Evolusi pilot→ layanan nasional multi-sistem. **Pakai utk:** contoh maturitas yg BELUM
kita klaim (§14: jangan klaim validasi operasional).

**R22. Liscano Y. dkk. (2025). Early Warning of Infectious Disease Outbreaks Using Social
Media and Digital Data: scoping review. IJERPH.** (detail sitasi ⚠️ cek-FT)
Sosmed utk early warning. **Pakai utk:** pelengkap R12 di sisi digital surveillance.

**R23. Wang A. dkk. (2023). Social media data utilization for outbreak prediction review.
BDCC.** (detail sitasi ⚠️ cek-FT)
**Pakai utk:**streaming real-time sbg pembanding desain simulator event stream kita.

### D. Kalibrasi (R24–R25 → analisis pendukung §4.5)

**R24. Gawlikowski J. dkk. (2023). A survey of uncertainty in DNN. Artif. Intell. Rev.
56(S1):1513–1589. DOI: 10.1007/s10462-023-10562-9**
1400+ sitasi: sumber ketidakpastian, BNN/ensembles, + seksi kalibrasi & re-calibration.
**Pakai utk:** fondasi E8 (ECE/Brier dgn hati-hati sampel kecil).

**R25. Silva Filho T. dkk. (2023). Classifier calibration: a survey. Machine Learning
112:3211–3260. DOI: 10.1007/s10994-023-06336-7**
Sejarah kalibrasi pra-ML; ECE bukan proper scoring rule; temperature scaling dkk tak
selalu cocok. **Gap-hook:** dukung keputusan blueprint: kalibrasi = evaluasi pendukung,
bukan kontribusi (§1).

## 3. Jawaban sementara go/no-go (§11.1) — PROVISIONAL, kunci setelah baca penuh

1. **Kombinasi reliability + collusion utk early outbreak sparse?** Belum terlihat di 25
   review (R1 survei TD tak sentuh outbreak; R9–R14 tak sentuh adversarial). Sinyal
   celah ADA, dgn catatan: cek R4/R8 (reputasi vs poisoning) agar tak duplikat.
2. **Uji fragmentasi / held-out attacker?** R3/R8 bahas adaptif di reputasi/FL, bukan
   agregasi TD sparse. Celah metodologi evaluasi ADA.
3. **Data realistis?** R10/R15/R17/R21 kompak: klaim operasional butuh integrasi sistem
   + data terverifikasi → paper diposisikan simulation-based methodological study,
   konteks MBG sbg motivasi (§2.1).

## 4. Cadangan baca (di luar hitungan 25 — tipe/venue di luar kriteria, tapi berguna)

- Li Y. dkk. (2016). A Survey on Truth Discovery. ACM SIGKDD Explor. — fondasi historis.
- Vasilev & D'yakonov (2023). Calibration of Neural Networks (arXiv:2303.10761) — preprint.
- Geng dkk. (2024). Confidence Estimation & Calibration in LLMs (NAACL) — proceeding.
- RAND RRA1812-1 (2023). Syndromic Surveillance 2.0 — laporan institusi.
- Mu dkk./penulis terkait: cek sitasi di R11 utk paper original pembanding E1.

## 5. Langkah berikut (urutan blueprint §12)

1. Baca penuh R1, R3, R9, R11, R15, R25 (inti); isi 8 kolom audit per paper (§11).
2. Bekukan gap statement + baseline §8.1 berdasar temuan baca penuh.
3. Baru lanjut scope lock → formal method (jangan coding dulu).
