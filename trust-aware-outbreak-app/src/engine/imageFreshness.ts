// Deteksi kesegaran dari CITRA — FITUR OPSIONAL (branch feature/image-freshness-detection).
// TIDAK terhubung ke pipeline triase utama (Fig.1) dan TIDAK dipakai paper inti kecuali
// lolos go/no-go training (lihat training/image/train_freshness_mobilenet.py langkah 5).
//
// Kontrak label (WAJIB sama dgn training): 9 kelas fresh/normal/rotten × apple/banana/orange,
// atau collapse 3 level (fresh/normal/rotten). Sebelum model ada, assessFreshness()
// mengembalikan status 'model_not_trained' — TIDAK ada skor palsu/heuristic klaim.

export type FreshnessLevel = 'fresh' | 'normal' | 'rotten';
export type FreshnessStatus = 'model_not_trained' | 'ready';

export interface FreshnessResult {
  status: FreshnessStatus;
  level: FreshnessLevel | null;
  confidence: number | null;
  method: 'mobilenetv2' | 'none';
  note: string;
}

/** Dipanggil layar Citra. Hari ini: model belum dilatih → status jujur, tanpa skor. */
export function assessFreshness(_imageUri: string): FreshnessResult {
  return {
    status: 'model_not_trained',
    level: null,
    confidence: null,
    method: 'none',
    note: 'Model belum dilatih (lihat training/image/, langkah 1–5 di header train_freshness_mobilenet.py). ' +
      'Foto tersimpan sebagai dokumentasi/provenance laporan saja, BUKAN bukti kesegaran.',
  };
}

/* PENGGANTI SETELAH TRAINING LOLOS GO/NO-GO (contoh, jangan aktifkan sebelum model ada):
 *
 * import { TensorflowLite } from 'expo-tflite'; // atau onnxruntime-react-native
 * // model: assets/model/freshness/best.tflite  (9 kelas, input 224x224, normalize ImageNet)
 * const CLASSES = ["fresh_apple","normal_apple","rotten_apple","fresh_banana","normal_banana",
 *                  "rotten_banana","fresh_orange","normal_orange","rotten_orange"];
 * export async function assessFreshnessNN(preprocessed: number[]): Promise<FreshnessResult> {
 *   const logits = await runTflite(preprocessed); // argmax → kelas
 *   ...
 *   return { status:'ready', level: mapToLevel(cls), confidence, method:'mobilenetv2', note:'...' };
 * }
 * Ambang keputusan per-kelas di-tune di VALIDASI (split.json), dilaporkan per-kelas (§9).
 */
