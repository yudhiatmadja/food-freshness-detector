// Mesin inferensi inti — Blueprint §4.2–§4.5
// - §4.2 Reporter reliability: LR(+)=a/b, LR(-)=(1-a)/(1-b), log-LR + regularisasi Beta + cap numerik.
// - §4.3 Collusion resistance: coordination signals + group-aware influence control (cluster cap + global cap).
// - §4.4 Evidence dependency (pendukung sederhana): provenance tracking + source/event grouping + conservative aggregation.
// - §4.5 Posterior P(O|D) + calibration sebagai evaluasi (di metrics.ts).
// - §10: no-report = missing (kontribusi 0). Koordinasi != niat jahat (flag = indikator, bukan vonis).

import { DEFAULT_INFERENCE, InferenceOptions, InferenceResult, Report, Reporter } from './types';
import { sigmoid } from './rng';

const EPS = 1e-3;

function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}

/** Posterior-mean Beta untuk a_i dan b_i (partial pooling sederhana). */
export function estimateReliability(r: Reporter): { a: number; b: number } {
  const aHat = (r.betaA_a + r.verifiedPos) / (r.betaA_a + r.betaA_b + Math.max(1, r.verifiedTotal_pos_context));
  const bHat = (r.betaB_a + r.verifiedFp) / (r.betaB_a + r.betaB_b + Math.max(1, r.verifiedTotal_neg_context));
  return { a: clamp(aHat, 0.05, 0.99), b: clamp(bHat, 0.01, 0.6) };
}

export function rawLogLr(type: 'positive' | 'explicit_negative', a: number, b: number, cap: number): number {
  const ac = clamp(a, EPS, 1 - EPS);
  const bc = clamp(b, EPS, 1 - EPS);
  const lr = type === 'positive' ? ac / bc : (1 - ac) / (1 - bc);
  return clamp(Math.log(Math.max(lr, 1e-9)), -cap, cap);
}

/**
 * Deteksi koordinasi SEDERHANA (sinyal, bukan bukti — §4.3):
 * laporan dengan target sama + waktu berdekatan + provenance/channel mirip -> satu cluster.
 * Sekolah satu batch yg lapor berdekatan secara sah BISA ter-cluster (false clustering) — dilaporkan sebagai risiko.
 */
export function detectCoordinationClusters(
  reports: Report[],
  timeWindowMs: number
): Map<string, Report[]> {
  const sorted = [...reports].sort((x, y) => x.timestamp - y.timestamp);
  const clusters = new Map<string, Report[]>();
  let cid = 0;
  const assigned = new Set<string>();
  for (let i = 0; i < sorted.length; i++) {
    if (assigned.has(sorted[i].id)) continue;
    const members: Report[] = [sorted[i]];
    assigned.add(sorted[i].id);
    for (let j = i + 1; j < sorted.length; j++) {
      if (assigned.has(sorted[j].id)) continue;
      const sameTarget = sorted[j].groupId === sorted[i].groupId;
      const closeTime = Math.abs(sorted[j].timestamp - sorted[i].timestamp) <= timeWindowMs;
      const sameChannel = sorted[j].channel === sorted[i].channel;
      const sameOrigin = (sorted[j].provenance.forwardedFrom ?? sorted[j].provenance.sourceOrigin) ===
        (sorted[i].provenance.forwardedFrom ?? sorted[i].provenance.sourceOrigin);
      // butuh target sama + waktu dekat + (channel sama ATAU origin sama) utk dianggap terkoordinasi
      if (sameTarget && closeTime && (sameChannel || sameOrigin)) {
        members.push(sorted[j]);
        assigned.add(sorted[j].id);
      }
    }
    if (members.length >= 2) {
      clusters.set(`C${++cid}`, members);
    }
  }
  return clusters;
}

/** Grouping duplikat: eventKey sama + grup sama + <60 mnt => hanya 1 yg dihitung (terkuat). §4.4 */
export function applyGrouping(reports: Report[], reporterOf: Map<string, Reporter>, cap: number, useReliability: boolean): { kept: Report[]; droppedIds: Set<string> } {
  const byKey = new Map<string, Report[]>();
  for (const r of reports) {
    const k = `${r.groupId}::${r.provenance.eventKey}`;
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k)!.push(r);
  }
  const kept: Report[] = [];
  const dropped = new Set<string>();
  for (const [, arr] of byKey) {
    if (arr.length === 1) { kept.push(arr[0]); continue; }
    const tSorted = [...arr].sort((a, b) => a.timestamp - b.timestamp);
    // kelompokkan yg berdekatan <60 menit sebagai duplikat
    let window: Report[] = [tSorted[0]];
    const flush = () => {
      if (window.length === 1) { kept.push(window[0]); }
      else {
        // conservative: simpan 1 terkuat (|logLR| terbesar), sisanya didrop tapi dicatat (audit trail)
        let best = window[0]; let bestAbs = -1;
        for (const w of window) {
          const rep = reporterOf.get(w.reporterId);
          const a = rep && useReliability ? estimateReliability(rep).a : 0.8;
          const b = rep && useReliability ? estimateReliability(rep).b : 0.2;
          const v = Math.abs(rawLogLr(w.type, a, b, cap));
          if (v > bestAbs) { bestAbs = v; best = w; }
        }
        kept.push(best);
        for (const w of window) if (w.id !== best.id) dropped.add(w.id);
      }
      window = [];
    };
    for (let i = 1; i < tSorted.length; i++) {
      if (tSorted[i].timestamp - window[window.length - 1].timestamp <= 60 * 60 * 1000) window.push(tSorted[i]);
      else { flush(); window = [tSorted[i]]; }
    }
    flush();
  }
  return { kept, droppedIds: dropped };
}

export function computeOutbreakProbability(
  reports: Report[],
  reporters: Reporter[],
  opts: Partial<InferenceOptions> = {}
): InferenceResult {
  const o: InferenceOptions = { ...DEFAULT_INFERENCE, ...opts };
  const reporterOf = new Map(reporters.map((r) => [r.id, r]));
  const priorLogit = Math.log(clamp(o.priorOutbreak, 1e-6, 1 - 1e-6) / (1 - clamp(o.priorOutbreak, 1e-6, 1 - 1e-6)));

  // 1) grouping (E7 ablation: bisa dimatikan -> naive independent)
  let working = reports;
  let dropped = new Set<string>();
  if (o.useGrouping) {
    const g = applyGrouping(reports, reporterOf, o.logLrCap, o.useReliability);
    working = g.kept; dropped = g.droppedIds;
  }

  // 2) hitung raw log-LR per laporan
  const raw = new Map<string, number>();
  for (const rep of working) {
    const r = reporterOf.get(rep.reporterId);
    const a = r && o.useReliability ? estimateReliability(r).a : 0.8;
    const b = r && o.useReliability ? estimateReliability(r).b : 0.2;
    raw.set(rep.id, rawLogLr(rep.type, a, b, o.logLrCap));
  }

  // 3) deteksi cluster koordinasi + group-aware influence control (§4.3)
  const clusters = detectCoordinationClusters(working, o.timeWindowMs);
  const inCluster = new Map<string, string>();
  for (const [cid, members] of clusters) for (const m of members) inCluster.set(m.id, cid);

  const clusterFlags: InferenceResult['clusterFlags'] = [];
  const scale = new Map<string, number>(); // skala per laporan akibat cap
  for (const [cid, members] of clusters) {
    const sum = members.reduce((s, m) => s + (raw.get(m.id) ?? 0), 0);
    if (o.useCollusionCap && Math.abs(sum) > o.clusterCap) {
      const f = o.clusterCap / Math.abs(sum);
      for (const m of members) scale.set(m.id, f);
      clusterFlags.push({ clusterId: cid, size: members.length, capped: true, reason: `Koordinasi terdeteksi (${members.length} laporan, target+waktu+provenance mirip). Pengaruh dibatasi ke ±${o.clusterCap} (bukan vonis kolusi — §4.3).` });
    } else {
      clusterFlags.push({ clusterId: cid, size: members.length, capped: false, reason: 'Cluster kecil — tidak dibatasi.' });
    }
  }

  // 4) agregasi + global cap
  let total = 0;
  const contributions = working.map((rep) => {
    const cid = inCluster.get(rep.id) ?? null;
    const s = scale.get(rep.id) ?? 1;
    const applied = (raw.get(rep.id) ?? 0) * s;
    total += applied;
    return { reportId: rep.id, reporterId: rep.reporterId, rawLogLr: raw.get(rep.id) ?? 0, appliedLogLr: applied, clusterId: cid, groupedOut: false };
  });
  if (o.useCollusionCap && Math.abs(total) > o.globalCap) {
    const f = o.globalCap / Math.abs(total);
    total *= f;
    for (const c of contributions) c.appliedLogLr *= f;
  }
  // dropped (duplikat) tetap dicatat untuk audit
  for (const d of dropped) {
    const orig = reports.find((r) => r.id === d);
    if (orig) contributions.push({ reportId: d, reporterId: orig.reporterId, rawLogLr: 0, appliedLogLr: 0, clusterId: null, groupedOut: true });
  }

  const logit = priorLogit + total;
  return {
    p: sigmoid(logit),
    logit,
    contributions,
    clusterFlags,
    effectiveReports: working.length,
    duplicateCount: dropped.size,
  };
}

/** Update reliabilitas HANYA dari outcome terverifikasi (§4.2) — catat verification bias. */
export function updateReporterAfterVerification(
  r: Reporter,
  wasOutbreak: boolean,
  reportedPositive: boolean
): Reporter {
  const n = { ...r };
  if (wasOutbreak) {
    n.verifiedTotal_pos_context += 1;
    if (reportedPositive) n.verifiedPos += 1;
  } else {
    n.verifiedTotal_neg_context += 1;
    if (reportedPositive) n.verifiedFp += 1;
  }
  const est = estimateReliability(n);
  n.a = est.a; n.b = est.b;
  return n;
}
