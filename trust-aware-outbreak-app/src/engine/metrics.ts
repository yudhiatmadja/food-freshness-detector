// Metrik minimum — Blueprint §8.2 + operasionalisasi H1–H3
// Detection delay & recall (insiden-level), missed outbreak rate, false-alarm burden per
// group-day, precision, FPR, attack success, Brier/log-loss, ECE, runtime.

export interface IncidentResult {
  groupId: string;
  truth: 0 | 1;
  p: number;
  warned: boolean;
  delaySteps: number | null; // langkah laporan hingga peringatan (simulasi sekuensial)
}

export function detectionMetrics(inc: IncidentResult[]) {
  const outbreaks = inc.filter((x) => x.truth === 1);
  const non = inc.filter((x) => x.truth === 0);
  const tp = inc.filter((x) => x.truth === 1 && x.warned).length;
  const fp = inc.filter((x) => x.truth === 0 && x.warned).length;
  const fn = outbreaks.length - tp;
  const recall = outbreaks.length ? tp / outbreaks.length : 0;
  const missed = outbreaks.length ? fn / outbreaks.length : 0;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const fpr = non.length ? fp / non.length : 0;
  // false-alarm burden per group-day: fp / total group-day (di sini 1 window = 1 group-day)
  const falseAlarmBurden = inc.length ? fp / inc.length : 0;
  const delays = outbreaks.filter((x) => x.warned && x.delaySteps != null).map((x) => x.delaySteps as number);
  const meanDelay = delays.length ? delays.reduce((a, b) => a + b, 0) / delays.length : NaN;
  return { n: inc.length, tp, fp, fn, recall, missed, precision, fpr, falseAlarmBurden, meanDelay };
}

export function brierScore(ps: number[], ys: number[]): number {
  if (!ps.length) return NaN;
  return ps.reduce((s, p, i) => s + (p - ys[i]) ** 2, 0) / ps.length;
}

export function logLoss(ps: number[], ys: number[]): number {
  if (!ps.length) return NaN;
  const eps = 1e-12;
  return -ps.reduce((s, p, i) => {
    const c = Math.min(1 - eps, Math.max(eps, p));
    return s + (ys[i] * Math.log(c) + (1 - ys[i]) * Math.log(1 - c));
  }, 0) / ps.length;
}

/** Expected Calibration Error (10 bin default; hati-hati sampel kecil — §4.5). */
export function ece(ps: number[], ys: number[], bins = 10): number {
  if (!ps.length) return NaN;
  let err = 0;
  for (let b = 0; b < bins; b++) {
    const lo = b / bins, hi = (b + 1) / bins;
    const idx = ps.map((p, i) => ({ p, i })).filter(({ p }) => p > lo && p <= hi || (b === 0 && p === 0));
    if (!idx.length) continue;
    const acc = idx.reduce((s, { i }) => s + ys[i], 0) / idx.length;
    const conf = idx.reduce((s, { p }) => s + p, 0) / idx.length;
    err += (idx.length / ps.length) * Math.abs(acc - conf);
  }
  return err;
}

export function calibrationInLarge(ps: number[], ys: number[]): number {
  if (!ps.length) return NaN;
  const mP = ps.reduce((a, b) => a + b, 0) / ps.length;
  const mY = ys.reduce((a, b) => a + b, 0) / ys.length;
  return mP - mY;
}
