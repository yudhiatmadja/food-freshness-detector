// Tipe inti — memetakan Blueprint §4.1, §4.2, §5, §6
// O(g,t) = indikator laten outbreak pada exposure group g, window t.
// Observasi per sumber: positive | explicit_negative | missing (no-report = missing, BUKAN negatif — §4.1, §10).

export type ReportType = 'positive' | 'explicit_negative';

export interface ExposureGroup {
  id: string;
  dapur: string;
  batch: string;
  pemasok: string;
  menu: string;
  tanggalDistribusi: string; // YYYY-MM-DD
  sekolahIds: string[];
  // ground truth HANYA untuk simulasi / audit (§6). Di lapangan tidak diketahui.
  groundTruth?: 0 | 1;
}

export interface Reporter {
  id: string;
  name: string;
  role: 'sekolah' | 'puskesmas' | 'dapur' | 'validator' | 'lainnya';
  // sensitivitas a_i = P(Y=1|O=1), false-positive rate b_i = P(Y=1|O=0) — §4.2
  a: number;
  b: number;
  verifiedPos: number; // riwayat terverifikasi: outbreak & lapor positif
  verifiedTotal_pos_context: number; // total exposure outbreak terverifikasi yg dihadapi
  verifiedFp: number; // lapor positif padahal tidak outbreak (terverifikasi)
  verifiedTotal_neg_context: number;
  // Beta prior untuk regularisasi (§4.2)
  betaA_a: number; betaA_b: number;
  betaB_a: number; betaB_b: number;
  attackerControlled?: boolean; // HANYA label simulator, bukan vonis lapangan (§10)
}

export interface Report {
  id: string;
  groupId: string;
  reporterId: string;
  type: ReportType;
  timestamp: number; // ms epoch — bedakan waktu kejadian vs waktu laporan (§6.2)
  channel: string; // mis. 'app', 'wa-forward', 'telepon'
  provenance: {
    sourceOrigin: string; // asal informasi
    forwardedFrom?: string; // bila forward pesan keluarga yg sama (§4.4)
    eventKey: string; // kunci kejadian informasi (untuk grouping duplikat)
  };
  symptoms?: string[];
  notes?: string;
}

export type AttackerStrategy =
  | 'none'
  | 'static'       // E3: sekelompok terkoordinasi ke target sama
  | 'fragmented'   // E4: dipecah ke subkelompok / overlap
  | 'adaptive'     // E6 held-out: ubah waktu/pola, tak terlihat saat tuning
  | 'silence';     // E9 opsional: tidak melapor saat outbreak

export interface SimConfig {
  seed: number;
  nGroups: number;
  nReporters: number;
  prevalence: number;      // P(O=1)
  sparsity: number;        // laporan awal per grup (1,2,3, ...)
  noiseFp: number;         // baseline noise (§5 accidental error)
  attackerFraction: number;// proporsi pelapor dikontrol attacker
  attackerStrategy: AttackerStrategy;
  nFragments?: number;     // E4
  overlap?: boolean;       // E4
  silenceRate?: number;    // E9 missing-not-at-random
  priorOutbreak: number;
}

export interface InferenceOptions {
  priorOutbreak: number;   // prior P(O=1)
  logLrCap: number;        // batas numerik cegah bobot ekstrem (§4.2), default 3
  clusterCap: number;      // group-aware influence control (§4.3), default 4
  globalCap: number;       // batas pengaruh global, default 8
  timeWindowMs: number;    // jendela koordinasi, default 2 jam
  useReliability: boolean; // ablation: matikan reliability (§E5)
  useCollusionCap: boolean;// ablation: matikan anti-collusion (§E5)
  useGrouping: boolean;    // E7: grouping vs naive
}

export const DEFAULT_INFERENCE: InferenceOptions = {
  priorOutbreak: 0.05,
  logLrCap: 3.0,
  clusterCap: 4.0,
  globalCap: 8.0,
  timeWindowMs: 2 * 3600 * 1000,
  useReliability: true,
  useCollusionCap: true,
  useGrouping: true,
};

export interface Contribution {
  reportId: string;
  reporterId: string;
  rawLogLr: number;
  appliedLogLr: number;
  clusterId: string | null;
  groupedOut: boolean; // true bila dideduplikasi oleh grouping (§4.4)
}

export interface InferenceResult {
  p: number;          // P(O=1|D)
  logit: number;
  contributions: Contribution[];
  clusterFlags: { clusterId: string; size: number; capped: boolean; reason: string }[];
  effectiveReports: number;
  duplicateCount: number;
}
