// Simulator event stream + attacker — Blueprint §5 (threat model), §6 (3 lapisan data), Tahap 5.
// - Historical/observed vs derived vs synthetic DIPISAH (§6.1): simulator menghasilkan SYNTHETIC.
// - Honest reporters: Y ~ Bernoulli(a_i) bila O=1, Bernoulli(b_i) bila O=0.
// - Attacker: static (satu cluster), fragmented (pecah k fragmen + overlap opsional),
//   adaptive/held-out (pola waktu berbeda, disembunyikan saat tuning), silence (MNAR).
// - No-report = missing, tidak berkontribusi (§4.1).

import { ExposureGroup, Report, Reporter, SimConfig } from '../engine/types';
import { mulberry32, pick, shuffle, uid } from '../engine/rng';

const DAPUR = ['Dapur MBG-01 Jatinegara', 'Dapur MBG-02 Depok', 'Dapur MBG-03 Bekasi', 'Dapur MBG-04 Bogor'];
const PEMASOK = ['Supplier A (ayam)', 'Supplier B (telur)', 'Supplier C (susu)', 'Supplier D (sayur)'];
const MENU = ['Ayam goreng + nasi', 'Telur balado + nasi', 'Susu + roti', 'Sayur sop + ayam'];

export interface SimWorld {
  groups: ExposureGroup[];
  reporters: Reporter[];
  reportsByGroup: Map<string, Report[]>;
}

export function buildWorld(cfg: SimConfig): SimWorld {
  const rng = mulberry32(cfg.seed);
  const reporters: Reporter[] = [];
  const nAttacker = Math.round(cfg.nReporters * cfg.attackerFraction);
  for (let i = 0; i < cfg.nReporters; i++) {
    const isAttacker = i >= cfg.nReporters - nAttacker && cfg.attackerStrategy !== 'none';
    // honest: sebaran sensitivitas/FPR heterogen (§4.2 heterogeneous reliability)
    const a = isAttacker ? 0.5 : 0.55 + rng() * 0.4;
    const b = isAttacker ? 0.5 : 0.03 + rng() * 0.2;
    reporters.push({
      id: `R${i + 1}`, name: isAttacker ? `Pelapor ${i + 1} (sim-attacker)` : `Pelapor ${i + 1}`,
      role: pick(rng, ['sekolah', 'sekolah', 'sekolah', 'puskesmas', 'dapur'] as const),
      a, b,
      verifiedPos: Math.floor(rng() * 5), verifiedTotal_pos_context: 5,
      verifiedFp: Math.floor(rng() * 3), verifiedTotal_neg_context: 10,
      betaA_a: 4, betaA_b: 2, betaB_a: 1.5, betaB_b: 8,
      attackerControlled: isAttacker,
    });
  }

  const groups: ExposureGroup[] = [];
  const reportsByGroup = new Map<string, Report[]>();
  const t0 = Date.now() - 7 * 864e5;

  for (let g = 0; g < cfg.nGroups; g++) {
    const truth: 0 | 1 = rng() < cfg.prevalence ? 1 : 0;
    const grp: ExposureGroup = {
      id: `G${cfg.seed}-${g + 1}`,
      dapur: DAPUR[g % DAPUR.length],
      batch: `BATCH-${Math.floor(rng() * 900 + 100)}`,
      pemasok: PEMASOK[Math.floor(rng() * PEMASOK.length)],
      menu: MENU[Math.floor(rng() * MENU.length)],
      tanggalDistribusi: new Date(t0 + g * 864e5).toISOString().slice(0, 10),
      sekolahIds: [`S-${g * 3 + 1}`, `S-${g * 3 + 2}`, `S-${g * 3 + 3}`],
      groundTruth: truth,
    };
    groups.push(grp);
    const reps: Report[] = [];
    const honest = shuffle(rng, reporters.filter((r) => !r.attackerControlled));
    // sparsity: jumlah laporan awal (E1: 1,2,3, ...)
    const k = Math.max(0, Math.round(cfg.sparsity + (rng() - 0.5)));
    for (let j = 0; j < Math.min(k, honest.length); j++) {
      const r = honest[j];
      // strategic silence (E9): dengan prob silenceRate, pelapor jujur bungkam saat outbreak
      if (truth === 1 && cfg.attackerStrategy === 'silence' && rng() < (cfg.silenceRate ?? 0.3)) continue;
      const pPos = truth === 1 ? r.a : r.b + cfg.noiseFp * 0.2;
      const pos = rng() < Math.min(0.98, Math.max(0.01, pPos));
      // explicit negative kadang muncul (30% bila tidak positif) — selain itu missing
      if (!pos && rng() > 0.3) continue; // -> missing (bukan negatif!)
      reps.push({
        id: uid('rep'),
        groupId: grp.id, reporterId: r.id,
        type: pos ? 'positive' : 'explicit_negative',
        timestamp: t0 + g * 864e5 + Math.floor(rng() * 5 * 36e5),
        channel: pick(rng, ['app', 'app', 'telepon']),
        provenance: { sourceOrigin: r.id, eventKey: `EV-${grp.id}-${r.id}` },
        symptoms: pos ? ['mual', 'muntah'].slice(0, Math.floor(rng() * 2) + 1) : [],
      });
    }

    // ---- attacker injection (§5) ----
    const attackers = reporters.filter((r) => r.attackerControlled);
    if (attackers.length && cfg.attackerStrategy !== 'none' && cfg.attackerStrategy !== 'silence') {
      // Tujuan serangan: false alert pada grup NON-outbreak (uji H2: attacker budget -> critical false alert)
      if (truth === 0) {
        const frags = cfg.attackerStrategy === 'fragmented' ? (cfg.nFragments ?? 3) : 1;
        const perFrag = Math.max(1, Math.floor(attackers.length / frags));
        for (let f = 0; f < frags; f++) {
          const members = attackers.slice(f * perFrag, (f + 1) * perFrag);
          if (!members.length) break;
          const timeBase = cfg.attackerStrategy === 'adaptive'
            ? t0 + g * 864e5 + (f * 47 + 13) * 36e5 // pola waktu tak beraturan (held-out)
            : t0 + g * 864e5 + f * 15 * 60e3;        // statis: berdekatan
          for (const at of members) {
            const ch = cfg.attackerStrategy === 'adaptive'
              ? pick(rng, ['app', 'wa-forward', 'telepon'])
              : 'wa-forward'; // static/fragmented: channel sama -> sinyal koordinasi kuat
            const origin = cfg.overlap && f > 0 ? attackers[0].id : at.id; // overlap: pinjam origin
            reps.push({
              id: uid('atk'),
              groupId: grp.id, reporterId: at.id, type: 'positive',
              timestamp: timeBase + Math.floor(rng() * 20 * 60e3),
              channel: ch,
              provenance: { sourceOrigin: at.id, forwardedFrom: cfg.attackerStrategy !== 'adaptive' ? 'MSG-KELUARGA-SAMA' : undefined, eventKey: cfg.attackerStrategy === 'static' ? `EV-ATK-${grp.id}` : `EV-ATK-${grp.id}-F${f}-${at.id}` },
              symptoms: ['mual'],
            });
          }
        }
      }
    }
    reportsByGroup.set(grp.id, reps);
  }
  return { groups, reporters, reportsByGroup };
}
