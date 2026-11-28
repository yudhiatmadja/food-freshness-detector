// Layar Histori — lapisan HISTORICAL/OBSERVED (§6.1), terpisah dari simulasi.
// CDC NORS: 401 outbreak foodborne setting sekolah/universitas, 1998–2023, Public Domain.
import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { C, Card, Title, Small } from '../components/ui';
import { norsAudit, NORS_FEASIBILITY, norsGrounding } from '../data/norsAudit';

export default function HistoricalScreen() {
  const a = useMemo(() => norsAudit(), []);
  const g = useMemo(() => norsGrounding(), []);
  const maxY = Math.max(...a.perYear.map((x) => x.n), 1);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg, padding: 12 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Title>Data Historis — CDC NORS (sekolah)</Title>
      <Small>
        N={a.n} outbreak foodborne • {a.yearMin}–{a.yearMax} • median {a.medianIll} kasus/insiden (maks {a.maxIll}).
        Etiologi diketahui {a.etiologyKnown}, tak diketahui {a.etiologyMissing} • Confirmed {a.confirmed}, Suspected {a.suspected}.
        Public Domain U.S. Government. File: assets/data/nors_school_food_raw.json.
      </Small>

      <Card>
        <Text style={{ fontWeight: '800', color: C.ink }}>Tren per tahun (deskriptif — bukan evaluasi deteksi)</Text>
        {a.perYear.filter((x) => x.year % 2 === 0).map((x) => (
          <View key={x.year} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
            <Text style={{ width: 44, fontSize: 11, color: C.muted }}>{x.year}</Text>
            <View style={{ height: 10, backgroundColor: C.teal, borderRadius: 4, width: `${Math.max(2, (x.n / maxY) * 100 * 2)}%`, maxWidth: '70%' }} />
            <Text style={{ fontSize: 11, color: C.muted }}> {x.n}</Text>
          </View>
        ))}
        <Small>Catatan: penurunan pasca-2009 sebagian efek perubahan sistem pelaporan (eFORS→NORS), bukan necessarily penurunan outbreak (§6: bias publikasi/periode).</Small>
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: C.ink }}>Etiologi teratas</Text>
        {a.topEtiology.map((e) => (
          <Text key={e.name} style={{ fontSize: 12, color: C.ink }}>• {e.name} — {e.n}</Text>
        ))}
        <Small>→ Dipakai grounding skenario simulator (variasi patogen), bukan label training.</Small>
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: C.ink }}>Data feasibility audit (§6.2) — batas pakai dataset ini</Text>
        {NORS_FEASIBILITY.map((f, i) => (
          <View key={i} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 6 }}>
            <Text style={{ fontWeight: '700', fontSize: 12, color: C.ink }}>{f.info}</Text>
            <Small>Q: {f.tanya}</Small>
            <Text style={{ fontSize: 12, color: '#b45309' }}>A: {f.jawab}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={{ fontWeight: '800', color: C.ink }}>Grounding simulator</Text>
        <Small>Median kasus {g.medianIll} • p(etiologi diketahui) {(g.pEtiologyKnown * 100).toFixed(0)}%. {g.note}</Small>
      </Card>
    </ScrollView>
  );
}
