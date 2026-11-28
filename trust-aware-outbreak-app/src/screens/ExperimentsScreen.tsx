// Layar 4 — Eksperimen E1–E9: jalankan simulator + baseline + metrik (§7, §8).
// Semua dgn paired seeds, threshold validasi, uncertainty intervals (§9). Hasil = SIMULATION-BASED.
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { EXP_IDS, ExpId, ExpResult, runExperiment } from '../simulator/experiments';
import { C, Card, Title, Small, Btn } from '../components/ui';

export default function ExperimentsScreen() {
  const [active, setActive] = useState<ExpId>('E1');
  const [results, setResults] = useState<Record<string, ExpResult>>({});
  const [busy, setBusy] = useState(false);

  const run = (id: ExpId) => {
    setBusy(true);
    setTimeout(() => {
      try {
        const r = runExperiment(id, [1, 2, 3, 4, 5]);
        setResults((prev) => ({ ...prev, [id]: r }));
      } finally { setBusy(false); }
    }, 30);
  };
  const runAll = () => {
    setBusy(true);
    setTimeout(() => {
      const out: Record<string, ExpResult> = {};
      for (const id of EXP_IDS) out[id] = runExperiment(id, [1, 2, 3, 4, 5]);
      setResults(out); setBusy(false);
    }, 30);
  };

  const cur = results[active];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg, padding: 12 }} contentContainerStyle={{ paddingBottom: 60 }}>
      <Title>Eksperimen E1–E9 (§7 — semua, bukan 1 peneliti)</Title>
      <Small>Paired seeds 1–5 • threshold naive dari validasi • interval 95% • label SIMULATION-BASED bila tanpa data historis (§9). Jangan klaim validasi lapangan dari simulasi (§10).</Small>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 8 }}>
        {EXP_IDS.map((id) => (
          <TouchableOpacity key={id} onPress={() => setActive(id)} style={{ borderWidth: 1, borderColor: active === id ? C.teal : C.line, backgroundColor: active === id ? C.teal : '#fff', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 10 }}>
            <Text style={{ color: active === id ? '#fff' : C.teal, fontWeight: '700', fontSize: 12 }}>{id}{results[id] ? ' ✓' : ''}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Btn label={busy ? 'Jalan...' : `Jalankan ${active}`} onPress={() => run(active)} /></View>
        <View style={{ flex: 1 }}><Btn label="Jalankan SEMUA" kind="ghost" onPress={runAll} /></View>
      </View>
      {busy && <ActivityIndicator style={{ margin: 12 }} />}
      {cur ? (
        <Card>
          <Text style={{ fontWeight: '800', color: C.ink }}>{cur.title}</Text>
          {cur.rows.map((r, i) => (
            <View key={i} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 6 }}>
              <Text style={{ fontWeight: '700', fontSize: 12, color: C.ink }}>{r.label}</Text>
              <Text style={{ fontSize: 12, color: C.muted }}>{r.value}</Text>
            </View>
          ))}
          <Small>Catatan: {cur.note}</Small>
        </Card>
      ) : (
        <Card><Small>Belum dijalankan. {active} siap — tekan Jalankan. Prioritas: E1–E5 wajib, E6 sangat disarankan, E7–E8 pendukung, E9 opsional (§7).</Small></Card>
      )}
      <Card>
        <Text style={{ fontWeight: '700', color: C.ink }}>Pemetaan RQ/Hipotesis</Text>
        <Small>RQ1/H1 detection → E1,E2,E5 • RQ2/H2 reliability+collusion → E2,E3,E4,E5 • RQ3/H3 failure boundary → E6 • Pendukung: E7 (dependency), E8 (kalibrasi) • Opsional: E9 (silence). Baselines §8.1: naive-count, majority, reliability-only (Dawid–Skene-lite), truth-discovery-lite.</Small>
      </Card>
    </ScrollView>
  );
}
