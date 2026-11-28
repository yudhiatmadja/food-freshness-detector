// Audit + grounding dari CDC NORS — Blueprint §6 (dataset & validitas), §6.2 (feasibility audit).
//
// SUMBER: CDC National Outbreak Reporting System, public dataset via Socrata API
//   https://data.cdc.gov/resource/5xkq-dg7x.json
//   Filter yg diunduh: primary_mode='Food' AND setting='School/college/university'
//   N = 401 insiden, tahun 1998–2023. Lisensi: Public Domain U.S. Government.
//   Sitasi: Centers for Disease Control and Prevention (CDC). BEAM Dashboard.
//   Diakses: 28 Nov 2026. File mentah: assets/data/nors_school_food_raw.json.
//
// POSISI JUJUR (§6.1 — tiga lapisan dipisah):
//   - File ini = HISTORICAL/OBSERVED (kejadian nyata terverifikasi, AS, setting sekolah).
//   - BUKAN data MBG Indonesia. Untuk paper: jadikan PEMBANDING/motivasi + grounding
//     simulator, BUKAN klaim validasi operasional MBG (§2.1).
//   - Data berita MBG (derived annotations) = file TERPISAH (lihat training/dataset_template.csv).

import { NORS_SCHOOL_FOOD } from './norsSchoolFood';

/** Hasil audit §6.2 — dibaca tab Histori + dipakai grounding simulator. */
export interface NorsAudit {
  n: number;
  yearMin: number; yearMax: number;
  medianIll: number; maxIll: number;
  etiologyKnown: number; etiologyMissing: number;
  confirmed: number; suspected: number;
  topEtiology: { name: string; n: number }[];
  perYear: { year: number; n: number }[];
}

export function norsAudit(): NorsAudit {
  const rows = NORS_SCHOOL_FOOD;
  const ills = rows.map((r) => r.ill).sort((a, b) => a - b);
  const medianIll = ills.length ? ills[Math.floor(ills.length / 2)] : 0;
  const byEt: Record<string, number> = {};
  let known = 0, confirmed = 0, suspected = 0;
  const byYear: Record<number, number> = {};
  for (const r of rows) {
    if (r.et && r.et !== 'Unknown') { known++; byEt[r.et] = (byEt[r.et] ?? 0) + 1; }
    if (r.ets === 'Confirmed') confirmed++;
    if (r.ets === 'Suspected') suspected++;
    byYear[r.y] = (byYear[r.y] ?? 0) + 1;
  }
  return {
    n: rows.length,
    yearMin: Math.min(...rows.map((r) => r.y)),
    yearMax: Math.max(...rows.map((r) => r.y)),
    medianIll, maxIll: Math.max(...ills),
    etiologyKnown: known, etiologyMissing: rows.length - known,
    confirmed, suspected,
    topEtiology: Object.entries(byEt).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, n]) => ({ name, n })),
    perYear: Object.entries(byYear).sort((a, b) => Number(a[0]) - Number(b[0])).map(([year, n]) => ({ year: Number(year), n })),
  };
}

/**
 * DATA FEASIBILITY AUDIT §6.2 — jawaban jujur untuk dataset ini.
 * Ditampilkan di tab Histori agar penulis tidak overclaim.
 */
export const NORS_FEASIBILITY: { info: string; tanya: string; jawab: string }[] = [
  {
    info: 'Tanggal/waktu kejadian',
    tanya: 'Apakah waktu kejadian dan waktu laporan dapat dibedakan?',
    jawab: 'TIDAK SEPENUHNYA. Hanya tersedia tahun+bulan onset awal — tanpa timestamp laporan. → Tidak bisa klaim detection delay historis yg presisi (§6.2). Delay hanya diuji via SIMULASI (E1).',
  },
  {
    info: 'Status konfirmasi',
    tanya: 'Apakah kasus memiliki status terkonfirmasi/tidak terkonfirmasi?',
    jawab: 'SEBAGIAN. Ada etiology_status (Confirmed/Suspected) tapi 117/401 tanpa etiologi. → Reliabilitas empiris per sumber sulit diidentifikasi; pakai skenario sintetis sbg stress test (§4.2).',
  },
  {
    info: 'Identitas sumber',
    tanya: 'Apakah laporan berulang dari sumber yg sama dapat ditautkan secara etis?',
    jawab: 'TIDAK. NORS per-insiden, tanpa identitas pelapor. → Estimasi reliabilitas per sumber (aᵢ,bᵢ) TIDAK bisa dipelajari dari data ini; aᵢ/bᵢ di app = prior + verifikasi lapangan.',
  },
  {
    info: 'Hubungan paparan',
    tanya: 'Apakah dapur, batch, pemasok, menu, tanggal distribusi diketahui?',
    jawab: 'TIDAK (hanya food_vehicle + IFSAC category). → Kelompok paparan g HARUS disimulasikan / dibuat dgn ketidakpastian (§6.2).',
  },
  {
    info: 'Denominator',
    tanya: 'Apakah ada data non-outbreak (sekolah-hari sehat)?',
    jawab: 'TIDAK. NORS hanya berisi outbreak. → Prevalensi/prior TIDAK bisa diestimasi dari sini; prior di app = elisitasi (default 0.05), BUKAN hasil fit.',
  },
];

/**
 * Grounding simulator yg JUJUR dari data historis (§6):
 * - skala jumlah kasus (median 33) → panduan sparsity/serangan, bukan ground truth O(g,t).
 * - campuran etiologi → variasi skenario, bukan label training.
 */
export function norsGrounding(): { medianIll: number; pEtiologyKnown: number; note: string } {
  const a = norsAudit();
  return {
    medianIll: a.medianIll,
    pEtiologyKnown: a.n ? a.etiologyKnown / a.n : 0,
    note: 'Grounding deskriptif saja. Tidak ada denominator → tidak ada estimasi prevalensi. ' +
      'E1–E6 tetap SIMULATION-BASED (§9).',
  };
}
