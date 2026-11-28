// Runner eksperimen E1–E9 — Blueprint §7 + operasionalisasi H1–H3 + validasi §9.
// Protokol: paired seeds & matched scenarios, threshold dipilih di VALIDATION saja,
// konfigurasi attacker tuning vs held-out DIPISAH, uncertainty intervals dilaporkan.

import { SimConfig } from '../engine/types';
import { buildWorld } from './simulator';
import { computeOutbreakProbability } from '../engine/inference';
import { naiveCount, majorityVote, reliabilityOnly, proposedFull, truthDiscoveryLite } from '../engine/baselines';
import { brierScore, detectionMetrics, ece, logLoss } from '../engine/metrics';
import { ci95 } from '../engine/rng';

export type ExpId = 'E1' | 'E2' | 'E3' | 'E4' | 'E5' | 'E6' | 'E7' | 'E8' | 'E9';

export interface ExpResult {
  id: ExpId;
  title: string;
  seeds: number[];
  rows: { label: string; value: string }[];
  note: string;
}

function scoreWorld(cfg: SimConfig, method: 'proposed' | 'reliability' | 'naive' | 'majority' | 'truth', threshold: number) {
  const w = buildWorld(cfg);
  const ps: number[] = []; const ys: number[] = [];
  const inc: { groupId: string; truth: 0 | 1; p: number; warned: boolean; delaySteps: number | null }[] = [];
  for (const g of w.groups) {
    const reps = w.reportsByGroup.get(g.id) ?? [];
    let p = 0.05;
    if (method === 'proposed') p = proposedFull(reps, w.reporters, cfg.priorOutbreak).p;
    else if (method === 'reliability') p = reliabilityOnly(reps, w.reporters, cfg.priorOutbreak).p;
    else if (method === 'naive') { const s = naiveCount(reps, threshold); p = s.p; }
    else if (method === 'majority') p = majorityVote(reps).p;
    else p = truthDiscoveryLite(reps, w.reporters).p;
    const warned = method === 'naive'
      ? reps.filter((r) => r.type === 'positive').length >= threshold
      : p >= 0.5;
    ps.push(p); ys.push(g.groundTruth ?? 0);
    inc.push({ groupId: g.id, truth: g.groundTruth ?? 0, p, warned, delaySteps: warned ? reps.length : null });
  }
  return { m: detectionMetrics(inc), brier: brierScore(ps, ys), ll: logLoss(ps, ys), ece: ece(ps, ys), ps, ys };
}

/** Tune threshold naive-count pada validation seeds (JANGAN di test — §9). */
export function tuneNaiveThreshold(grids = [2, 3, 4], valSeeds = [11, 22, 33]): number {
  let best = grids[0]; let bestF = -1;
  for (const th of grids) {
    const rec: number[] = []; const far: number[] = [];
    for (const s of valSeeds) {
      const r = scoreWorld({ seed: s, nGroups: 40, nReporters: 20, prevalence: 0.2, sparsity: 2, noiseFp: 0.05, attackerFraction: 0, attackerStrategy: 'none', priorOutbreak: 0.05 }, 'naive', th);
      rec.push(r.m.recall); far.push(r.m.falseAlarmBurden);
    }
    const f = rec.reduce((a, b) => a + b, 0) / rec.length - (far.reduce((a, b) => a + b, 0) / far.length);
    if (f > bestF) { bestF = f; best = th; }
  }
  return best;
}

export function runExperiment(id: ExpId, seeds = [1, 2, 3, 4, 5]): ExpResult {
  const t0 = Date.now();
  const naiveTh = tuneNaiveThreshold();
  const rows: { label: string; value: string }[] = [];
  let title = ''; let note = '';

  const base: SimConfig = { seed: 1, nGroups: 40, nReporters: 20, prevalence: 0.2, sparsity: 2, noiseFp: 0.05, attackerFraction: 0, attackerStrategy: 'none', priorOutbreak: 0.05 };

  if (id === 'E1') {
    title = 'E1. Sparse early reporting (WAJIB, RQ1/H1)';
    for (const sp of [1, 2, 3, 5]) {
      const rec: number[] = []; const del: number[] = []; const fa: number[] = [];
      for (const s of seeds) {
        const r = scoreWorld({ ...base, seed: s, sparsity: sp }, 'proposed', naiveTh);
        rec.push(r.m.recall); if (!isNaN(r.m.meanDelay)) del.push(r.m.meanDelay); fa.push(r.m.falseAlarmBurden);
      }
      const c = ci95(rec);
      rows.push({ label: `sparsity=${sp} laporan/grup`, value: `recall ${c.m.toFixed(2)} [${c.lo.toFixed(2)}, ${c.hi.toFixed(2)}] • delay ${del.length ? (del.reduce((a, b) => a + b, 0) / del.length).toFixed(1) : '—'} • false-alarm/grup-hari ${(fa.reduce((a, b) => a + b, 0) / fa.length).toFixed(3)}` });
    }
    note = 'H1 diuji pada matched false-alarm burden: bandingkan E1 proposed vs naive/majority pada threshold validasi yg sama. Label: SIMULATION-BASED (§9).';
  } else if (id === 'E2') {
    title = 'E2. Reporter reliability (WAJIB, RQ2/H1)';
    for (const fp of [0.05, 0.15, 0.3]) {
      const pm: number[] = []; const rm: number[] = [];
      for (const s of seeds) {
        const p = scoreWorld({ ...base, seed: s, noiseFp: fp }, 'proposed', naiveTh);
        const n = scoreWorld({ ...base, seed: s, noiseFp: fp }, 'naive', naiveTh);
        pm.push(p.m.precision); rm.push(p.m.recall - n.m.recall);
      }
      rows.push({ label: `noiseFp=${fp}`, value: `precision proposed ${ci95(pm).m.toFixed(2)} • Δrecall vs naive ${ci95(rm).m.toFixed(2)}` });
    }
    note = 'Variasi FPR/FNR + riwayat terverifikasi. Reliability hanya dari outcome terverifikasi (§4.2).';
  } else if (id === 'E3') {
    title = 'E3. Static collusion (WAJIB, RQ2/H2)';
    for (const frac of [0.1, 0.2, 0.35]) {
      const atkP: number[] = []; const atkR: number[] = [];
      for (const s of seeds) {
        const p = scoreWorld({ ...base, seed: s, attackerFraction: frac, attackerStrategy: 'static' }, 'proposed', naiveTh);
        const n = scoreWorld({ ...base, seed: s, attackerFraction: frac, attackerStrategy: 'static' }, 'naive', naiveTh);
        atkP.push(p.m.falseAlarmBurden); atkR.push(n.m.falseAlarmBurden);
      }
      rows.push({ label: `attacker ${Math.round(frac * 100)}% statis`, value: `false-alarm proposed ${ci95(atkP).m.toFixed(3)} vs naive ${ci95(atkR).m.toFixed(3)} (budget lebih besar utk picu false alert = tahan, H2)` });
    }
    note = 'Attacker budget = fraksi/jumlah laporan terkoordinasi per window. Critical false alert didefinisikan p≥0.5 pada grup sehat.';
  } else if (id === 'E4') {
    title = 'E4. Fragmentation stress test (WAJIB, RQ2/H2-H3)';
    for (const frag of [1, 3, 6]) {
      const fa: number[] = [];
      for (const s of seeds) {
        const r = scoreWorld({ ...base, seed: s, attackerFraction: 0.25, attackerStrategy: 'fragmented', nFragments: frag }, 'proposed', naiveTh);
        fa.push(r.m.falseAlarmBurden);
      }
      rows.push({ label: `${frag} fragmen (budget total SAMA)`, value: `false-alarm ${ci95(fa).m.toFixed(3)} — bila naik vs 1 fragmen, cap per-cluster bocor (§4.3)` });
    }
    rows.push({ label: 'overlap=true, 3 fragmen', value: (() => { const fa: number[] = []; for (const s of seeds) fa.push(scoreWorld({ ...base, seed: s, attackerFraction: 0.25, attackerStrategy: 'fragmented', nFragments: 3, overlap: true }, 'proposed', naiveTh).m.falseAlarmBurden); return `false-alarm ${ci95(fa).m.toFixed(3)}`; })() });
    note = 'Uji §4.3: total influence attacker TIDAK boleh naik saat dipecah. Global cap + provenance overlap menahan fragmentasi.';
  } else if (id === 'E5') {
    title = 'E5. Baseline & ablation (WAJIB)';
    const methods = ['proposed', 'reliability', 'naive', 'majority', 'truth'] as const;
    for (const m of methods) {
      const rec: number[] = []; const fa: number[] = []; const br: number[] = [];
      for (const s of seeds) {
        const r = scoreWorld({ ...base, seed: s, attackerFraction: 0.15, attackerStrategy: 'static' }, m, naiveTh);
        rec.push(r.m.recall); fa.push(r.m.falseAlarmBurden); br.push(r.brier);
      }
      rows.push({ label: m, value: `recall ${ci95(rec).m.toFixed(2)} • false-alarm ${ci95(fa).m.toFixed(3)} • Brier ${ci95(br).m.toFixed(3)}` });
    }
    note = 'Ablation: penuh vs tanpa-reliability vs tanpa-anticollusion (§4.3) vs agregasi naif. Trade-off detection–false-alarm dilaporkan.';
  } else if (id === 'E6') {
    title = 'E6. Held-out / adaptive attacker (SANGAT DISARANKAN, RQ3/H3)';
    const cfgs: { label: string; frac: number; strat: 'static' | 'adaptive' }[] = [
      { label: 'tuning: static 15%', frac: 0.15, strat: 'static' },
      { label: 'held-out: adaptive 15%', frac: 0.15, strat: 'adaptive' },
      { label: 'held-out: adaptive 30%', frac: 0.3, strat: 'adaptive' },
      { label: 'held-out: adaptive 45% (failure boundary?)', frac: 0.45, strat: 'adaptive' },
    ];
    for (const c of cfgs) {
      const deg: number[] = [];
      for (const s of seeds) {
        const p = scoreWorld({ ...base, seed: s, attackerFraction: c.frac, attackerStrategy: c.strat }, 'proposed', naiveTh);
        const r = scoreWorld({ ...base, seed: s, attackerFraction: c.frac, attackerStrategy: c.strat }, 'reliability', naiveTh);
        deg.push(p.m.falseAlarmBurden - r.m.falseAlarmBurden);
      }
      rows.push({ label: c.label, value: `Δfalse-alarm (proposed − reliability-only) ${ci95(deg).m.toFixed(3)} — negatif = masih unggul; ≈0/positif = boundary` });
    }
    note = 'Konfigurasi adaptive TIDAK dipakai saat tuning (pemisahan §9). Failure boundary = titik keunggulan hilang (H3).';
  } else if (id === 'E7') {
    title = 'E7. Evidence dependence (PENDUKUNG)';
    const onB: number[] = []; const offB: number[] = [];
    for (const s of seeds) {
      const w = buildWorld({ ...base, seed: s, attackerFraction: 0.1, attackerStrategy: 'static' });
      const psOn: number[] = []; const psOff: number[] = []; const ys: number[] = [];
      for (const g of w.groups) {
        const reps = w.reportsByGroup.get(g.id) ?? [];
        psOn.push(computeOutbreakProbability(reps, w.reporters, { useGrouping: true, useReliability: true, useCollusionCap: true }).p);
        psOff.push(computeOutbreakProbability(reps, w.reporters, { useGrouping: false, useReliability: true, useCollusionCap: true }).p);
        ys.push(g.groundTruth ?? 0);
      }
      onB.push(brierScore(psOn, ys)); offB.push(brierScore(psOff, ys));
    }
    rows.push({ label: 'grouping ON (conservative)', value: `Brier ${ci95(onB).m.toFixed(3)}` });
    rows.push({ label: 'naive independent (OFF)', value: `Brier ${ci95(offB).m.toFixed(3)}` });
    note = 'Sensitivity analysis (§4.4): grouping = pendekatan praktis, BUKAN model dependensi lengkap. Provenance tercatat ≠ dependensi diketahui.';
  } else if (id === 'E8') {
    title = 'E8. Calibration & sensitivity (PENDUKUNG)';
    const ps: number[] = []; const ys: number[] = [];
    for (const s of seeds) {
      const r = scoreWorld({ ...base, seed: s }, 'proposed', naiveTh);
      ps.push(...r.ps); ys.push(...r.ys);
    }
    const { brierScore: bs, logLoss: ll, ece: ec } = { brierScore: brierScore(ps, ys), logLoss: logLoss(ps, ys), ece: ece(ps, ys) };
    rows.push({ label: 'Brier score', value: bs.toFixed(3) });
    rows.push({ label: 'Log loss', value: ll.toFixed(3) });
    rows.push({ label: 'ECE (10 bin)', value: ec.toFixed(3) + (ps.length < 200 ? ' — sampel kecil, interpretasi hati-hati (§4.5)' : '') });
    rows.push({ label: 'prior 0.02 / 0.05 / 0.15', value: (() => {
      const outs: string[] = [];
      for (const pr of [0.02, 0.05, 0.15]) {
        const qq: number[] = [];
        for (const s of seeds) qq.push(scoreWorld({ ...base, seed: s, priorOutbreak: pr }, 'proposed', naiveTh).m.recall);
        outs.push(`${pr}:${ci95(qq).m.toFixed(2)}`);
      }
      return 'recall ' + outs.join(' • ');
    })() });
    note = 'Kalibrasi = evaluasi kualitas probabilitas, bukan modul besar (§1). Bukan jaminan kausal/klinis.';
  } else {
    title = 'E9. Strategic silence (OPSIONAL)';
    for (const sil of [0.2, 0.5, 0.8]) {
      const miss: number[] = [];
      for (const s of seeds) miss.push(scoreWorld({ ...base, seed: s, attackerStrategy: 'silence', silenceRate: sil }, 'proposed', naiveTh).m.missed);
      rows.push({ label: `silence rate ${sil}`, value: `missed outbreak ${ci95(miss).m.toFixed(2)}` });
    }
    note = 'Satu stress test bila waktu memungkinkan (§7). No-report = missing (§4.1); silence dimodelkan eksplisit sbg MNAR.';
  }

  const dt = ((Date.now() - t0) / 1000).toFixed(1);
  rows.push({ label: 'runtime', value: `${dt}s • seeds [${seeds.join(',')}] • naive-threshold(validasi)=${naiveTh} • paired & matched (§9)` });
  return { id, title, seeds, rows, note };
}

export const EXP_IDS: ExpId[] = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9'];
