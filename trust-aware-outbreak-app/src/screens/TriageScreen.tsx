// Layar 2 — Triase: P(O|D) per exposure group + kontribusi log-LR + flag koordinasi.
// Peringatan = sinyal triase utk investigasi manusia (§10). Threshold dari validation set (§9).
import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useApp } from '../store/AppContext';
import { computeOutbreakProbability } from '../engine/inference';
import { C, Card, Title, Small, RiskBar } from '../components/ui';

export default function TriageScreen() {
  const { groups, reporters, reports, threshold, audit } = useApp();

  const rows = useMemo(() => groups.map((g) => {
    const reps = reports.filter((r) => r.groupId === g.id);
    const res = computeOutbreakProbability(reps, reporters, { priorOutbreak: 0.05 });
    return { g, reps, res, warn: res.p >= threshold };
  }).sort((a, b) => b.res.p - a.res.p), [groups, reporters, reports, threshold]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg, padding: 12 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Title>Triase Outbreak — P(O|D) per kelompok paparan</Title>
      <Small>Pipeline: sparse reports → reliability → collusion mitigation → agregasi → warning (§Fig.1). Threshold={threshold} (pilih di validasi, bukan test — §9).</Small>
      {rows.map(({ g, reps, res, warn }) => (
        <Card key={g.id}>
          <Text style={{ fontWeight: '800', color: C.ink }}>{g.id} {warn ? '⚠️ WASPADA — investigasi' : '— pantau'}</Text>
          <Small>{g.dapur} • {g.batch} • {g.pemasok} • {g.menu} • {g.tanggalDistribusi}</Small>
          <RiskBar p={res.p} />
          <Small>Laporan efektif: {res.effectiveReports} • duplikat digabung: {res.duplicateCount} • logit={res.logit.toFixed(2)}</Small>
          {res.clusterFlags.map((f) => (
            <View key={f.clusterId} style={{ backgroundColor: f.capped ? '#fef3c7' : '#f0fdfa', borderRadius: 8, padding: 8, marginTop: 6 }}>
              <Text style={{ fontSize: 12, color: C.ink }}>🛰️ {f.clusterId}: {f.size} laporan — {f.reason}</Text>
            </View>
          ))}
          {res.contributions.filter((c) => !c.groupedOut).slice(0, 6).map((c) => (
            <Text key={c.reportId} style={{ fontSize: 11, color: C.muted }}>
              {c.reporterId} {c.clusterId ? `[${c.clusterId}]` : ''} logLR {c.rawLogLr.toFixed(2)}→{c.appliedLogLr.toFixed(2)}
            </Text>
          ))}
          {reps.length === 0 && <Small>Belum ada laporan (missing). Sistem TIDAK menganggapnya negatif.</Small>}
        </Card>
      ))}
      <Card>
        <Text style={{ fontWeight: '700', color: C.ink }}>Audit trail (anti-blacklist, §10)</Text>
        {audit.slice(0, 8).map((a, i) => (
          <Small key={i}>{new Date(a.t).toLocaleTimeString()} — {a.msg}</Small>
        ))}
      </Card>
    </ScrollView>
  );
}
