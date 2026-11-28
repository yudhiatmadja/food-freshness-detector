# ATURAN ANOTASI — derived annotations §6.1 (dibaca SEBELUM mengisi CSV ini)
#
# 1. Kolom WAJIB: text,label. Label HANYA: positive | explicit_negative | non_report.
#    - positive: ada indikasi kasus/gejala (tetap positive walau satu anak).
#    - explicit_negative: pernyataan EKSPLISIT tidak ada indikasi pada periode tertentu
#      ("sudah cek...", "nihil", "nol kasus"). Diam/tidak melapor BUKAN baris di sini.
#    - non_report: teks yg bukan laporan (sapaan, pertanyaan jadwal, dsb).
# 2. Deduplikasi: satu kejadian informasi = satu baris (forward pesan keluarga yg sama
#    digabung; catat eventKey di kolom opsional event_key bila perlu).
# 3. Jangan mengarang timestamp/hubungan pasokan (§6.1). Kolom opsional: source,date,note.
# 4. Minimalkan data pribadi: TANPA nama anak/korban/sekolah teridentifikasi tanpa izin (§10).
# 5. Split: train 70% / valid 15% / test 15% berdasarkan KEJADIAN (bukan baris), seed tercatat,
#    test HELD-OUT tidak dipakai tuning (§9). Contoh split ada di training/split_help.txt.
# 6. Target volume: 300-500 baris berlabel, seimbang antar kelas, sebelum training pertama.
