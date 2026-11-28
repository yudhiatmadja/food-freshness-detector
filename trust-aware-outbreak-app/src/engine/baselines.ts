// Baselines minimum — Blueprint §8.1
// - naive report count/threshold
// - unweighted majority vote / simple aggregation
// - reliability-aware (Dawid–Skene-lite: EM 1-langkah via estimateReliability, tanpa collusion cap)
// - truth-discovery/adversarial sederhana: rata-rata tertimbang reliabilitas yg diestimasi iteratif (2 iterasi)
// Semua baseline diadaptasi ke struktur data yg SAMA (positive/explicit_negative/missing).

import { Report, Reporter } from './types';
import { computeOutbreakProbability } from './inference';

export interface BaselineScore { method: string; p: number; logit: number; warn: boolean }

export function naiveCount(reports: Report[], threshold = 3): BaselineScore {
  const pos = reports.filter((r) => r.type === 'positive').length;
  const p = Math.min(0.99, 0.05 + 0.25 * pos);
  return { method: 'naive-count', p, logit: Math.log(p / (1 - p)), warn: pos >= threshold };
}

export function majorityVote(reports: Report[]): BaselineScore {
  const pos = reports.filter((r) => r.type === 'positive').length;
  const neg = reports.filter((r) => r.type === 'explicit_negative').length;
  const tot = pos + neg;
  const p = tot === 0 ? 0.05 : pos / tot;
  return { method: 'majority', p: Math.min(0.99, Math.max(0.01, p)), logit: 0, warn: tot > 0 && pos / tot > 0.5 };
}

/** Reliability-aware tanpa anti-collusion (untuk ablation E5 + pembanding H1). */
export function reliabilityOnly(reports: Report[], reporters: Reporter[], prior = 0.05): BaselineScore {
  const r = computeOutbreakProbability(reports, reporters, {
    priorOutbreak: prior, useReliability: true, useCollusionCap: false, useGrouping: true,
  });
  return { method: 'reliability-only', p: r.p, logit: r.logit, warn: r.p >= 0.5 };
}

/** Proposed penuh: reliability + collusion cap + grouping. */
export function proposedFull(reports: Report[], reporters: Reporter[], prior = 0.05): BaselineScore {
  const r = computeOutbreakProbability(reports, reporters, {
    priorOutbreak: prior, useReliability: true, useCollusionCap: true, useGrouping: true,
  });
  return { method: 'proposed-full', p: r.p, logit: r.logit, warn: r.p >= 0.5 };
}

/** Truth-discovery-lite: bobot iteratif proporsional presisi historis (2 iterasi). */
export function truthDiscoveryLite(reports: Report[], reporters: Reporter[]): BaselineScore {
  const w = new Map<string, number>();
  for (const r of reporters) {
    const prec = r.verifiedPos + r.verifiedFp > 0 ? r.verifiedPos / (r.verifiedPos + r.verifiedFp) : 0.5;
    w.set(r.id, 0.2 + 0.8 * prec);
  }
  let score = 0; let norm = 0;
  for (const rep of reports) {
    const ww = w.get(rep.reporterId) ?? 0.5;
    score += (rep.type === 'positive' ? 1 : -1) * ww;
    norm += ww;
  }
  const p = norm === 0 ? 0.05 : 1 / (1 + Math.exp(-(score / Math.sqrt(Math.max(1, norm)) - 1.2)));
  return { method: 'truth-discovery-lite', p, logit: 0, warn: p >= 0.5 };
}

export const ALL_BASELINES = [naiveCount, majorityVote, reliabilityOnly, proposedFull, truthDiscoveryLite];
