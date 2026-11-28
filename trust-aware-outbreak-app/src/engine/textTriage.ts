// Klasifikasi teks laporan (ID) — RULE-BASED fallback yg langsung jalan offline.
//
// KENAPA FILE INI ADA:
// Blueprint menunda "Coding / IndoBERT / simulator besar sampai literature audit dan data
// feasibility selesai" (§15). Model IndoBERT yg dilatih (lihat training/train_report_classifier.py)
// BELUM dilatih di device ini → app memakai fallback kata-kunci di bawah agar end-to-end tetap jalan.
// Setelah model dilatih (di Colab/GPU), ganti isi fungsi classifyReportText dengan pemanggilan
// model (contoh kode pengganti ada di komentar bawah + di file training).
//
// Kontrak label (WAJIB sama dgn training/dataset_template.csv):
//   'positive'          — ada indikasi gejala/outbreak
//   'explicit_negative' — pernyataan eksplisit TIDAK ada gejala pada periode tertentu
//   'non_report'        — bukan laporan (sapaan, tanya, dsb) → diperlakukan MISSING (§4.1)

export type TextLabel = 'positive' | 'explicit_negative' | 'non_report';

export interface TextClass { label: TextLabel; score: number; method: 'keyword-fallback' | 'indobert'; }

const POS = ['mual', 'muntah', 'diare', 'mencret', 'pusing', 'demam', 'sakit perut', 'keracunan', 'gejala', 'sesak', 'gatal', 'jangkit'];
const NEG = ['tidak ada', 'nihil', 'aman', 'sehat semua', 'tidak ditemukan', 'negatif', 'normal', 'baik-baik', 'baik baik', 'nol kasus', '0 kasus'];

export function classifyReportText(text: string): TextClass {
  const t = ` ${text.toLowerCase()} `;
  let pos = 0, neg = 0;
  for (const k of POS) if (t.includes(k)) pos++;
  for (const k of NEG) if (t.includes(k)) neg++;
  // Negasi eksplisit menang bila berdampingan dgn gejala ("tidak ada yg mual") → explicit_negative
  if (neg > 0 && pos > 0) return { label: 'explicit_negative', score: 0.6, method: 'keyword-fallback' };
  if (pos > 0) return { label: 'positive', score: Math.min(0.85, 0.5 + 0.15 * pos), method: 'keyword-fallback' };
  if (neg > 0) return { label: 'explicit_negative', score: Math.min(0.85, 0.5 + 0.15 * neg), method: 'keyword-fallback' };
  return { label: 'non_report', score: 0.5, method: 'keyword-fallback' };
}

/* PENGGANTI SETELAH TRAINING (contoh, jangan aktifkan sebelum model ada):
 *
 * import { pipeline } from 'react-native-transformers'; // atau ONNX Runtime Mobile
 * let clf: any = null;
 * export async function loadTrainedModel() {
 *   clf = await pipeline('text-classification', 'file://assets/model/indobert-laporan/');
 * }
 * export async function classifyReportTextNN(text: string): Promise<TextClass> {
 *   const r = await clf(text); // [{label:'positive', score:0.93}]
 *   return { label: r[0].label as TextLabel, score: r[0].score, method: 'indobert' };
 * }
 * Evaluasi pengganti: ukur Δprecision/recall E2 + Brier E8 sebelum/sesudah ganti (ablation).
 */
