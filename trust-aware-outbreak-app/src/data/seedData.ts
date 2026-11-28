// Data awal lapangan (BUKAN simulasi): exposure groups + reporters.
// Aturan §6: historical vs synthetic DIPISAH. Data ini = "observed/operasional"
// ( Grup paparan dari metadata terverifikasi: dapur, batch, pemasok, menu, tanggal — §2.2).
// Ground truth TIDAK diisi di lapangan; hanya simulator yg mengisinya.

import { ExposureGroup, Reporter } from '../engine/types';

export const SEED_GROUPS: ExposureGroup[] = [
  { id: 'MBG-JKT-001', dapur: 'Dapur MBG-01 Jatinegara', batch: 'BATCH-241', pemasok: 'Supplier A (ayam)', menu: 'Ayam goreng + nasi', tanggalDistribusi: '2026-11-25', sekolahIds: ['SDN 01 Jatinegara', 'SDN 02 Jatinegara'] },
  { id: 'MBG-DPK-002', dapur: 'Dapur MBG-02 Depok', batch: 'BATCH-242', pemasok: 'Supplier B (telur)', menu: 'Telur balado + nasi', tanggalDistribusi: '2026-11-26', sekolahIds: ['SDN 01 Depok', 'SMPN 03 Depok'] },
  { id: 'MBG-BKS-003', dapur: 'Dapur MBG-03 Bekasi', batch: 'BATCH-243', pemasok: 'Supplier C (susu)', menu: 'Susu + roti', tanggalDistribusi: '2026-11-27', sekolahIds: ['SDN 05 Bekasi'] },
  { id: 'MBG-BGR-004', dapur: 'Dapur MBG-04 Bogor', batch: 'BATCH-244', pemasok: 'Supplier D (sayur)', menu: 'Sayur sop + ayam', tanggalDistribusi: '2026-11-28', sekolahIds: ['SDN 02 Bogor', 'SDN 07 Bogor'] },
];

export const SEED_REPORTERS: Reporter[] = [
  { id: 'SCH-01', name: 'SDN 01 Jatinegara', role: 'sekolah', a: 0.82, b: 0.08, verifiedPos: 4, verifiedTotal_pos_context: 5, verifiedFp: 1, verifiedTotal_neg_context: 12, betaA_a: 4, betaA_b: 2, betaB_a: 1.5, betaB_b: 8 },
  { id: 'SCH-02', name: 'SDN 02 Jatinegara', role: 'sekolah', a: 0.7, b: 0.12, verifiedPos: 2, verifiedTotal_pos_context: 4, verifiedFp: 2, verifiedTotal_neg_context: 10, betaA_a: 4, betaA_b: 2, betaB_a: 1.5, betaB_b: 8 },
  { id: 'SCH-03', name: 'SDN 01 Depok', role: 'sekolah', a: 0.65, b: 0.18, verifiedPos: 1, verifiedTotal_pos_context: 3, verifiedFp: 3, verifiedTotal_neg_context: 9, betaA_a: 4, betaA_b: 2, betaB_a: 1.5, betaB_b: 8 },
  { id: 'PHC-01', name: 'Puskesmas Jatinegara', role: 'puskesmas', a: 0.9, b: 0.05, verifiedPos: 6, verifiedTotal_pos_context: 6, verifiedFp: 0, verifiedTotal_neg_context: 15, betaA_a: 4, betaA_b: 2, betaB_a: 1.5, betaB_b: 8 },
  { id: 'DAP-01', name: 'Dapur MBG-01', role: 'dapur', a: 0.55, b: 0.1, verifiedPos: 1, verifiedTotal_pos_context: 4, verifiedFp: 1, verifiedTotal_neg_context: 8, betaA_a: 4, betaA_b: 2, betaB_a: 1.5, betaB_b: 8 },
];
