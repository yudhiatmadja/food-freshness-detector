// Layar 3 — Kepercayaan: estimasi a_i/b_i (Beta posterior), verifikasi outcome, anti-blacklist.
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useApp } from '../store/AppContext';
import { estimateReliability } from '../engine/inference';
import { C, Card, Title, Small, Btn } from '../components/ui';

export default function ReliabilityScreen() {
  const { reporters, verifyReporter, resetDemo } = useApp();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg, padding: 12 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Title>Reliabilitas Pelapor (aᵢ, bᵢ)</Title>
      <Small>aᵢ=P(lapor|outbreak), bᵢ=P(lapor|sehat). Update HANYA dari outcome terverifikasi (§4.2). Skor BUKAN untuk blacklist/sanksi (§10).</Small>
      {reporters.map((r) => {
        const est = estimateReliability(r);
        return (
          <Card key={r.id}>
            <Text style={{ fontWeight: '800', color: C.ink }}>{r.name} ({r.role})</Text>
            <Small>â={est.a.toFixed(2)} (TP {r.verifiedPos}/{r.verifiedTotal_pos_context}) • b̂={est.b.toFixed(2)} (FP {r.verifiedFp}/{r.verifiedTotal_neg_context})</Small>
            <Small>LR(+)={(est.a / est.b).toFixed(2)} • LR(−)={((1 - est.a) / (1 - est.b)).toFixed(2)} — cap ±3.0 cegah ekstrem</Small>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
              <View style={{ flex: 1 }}><Btn label="✓ Outbreak, lapor +" kind="ghost" onPress={() => verifyReporter(r.id, true, true)} /></View>
              <View style={{ flex: 1 }}><Btn label="✗ Sehat, lapor +" kind="ghost" onPress={() => verifyReporter(r.id, false, true)} /></View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}><Btn label="✓ Outbreak, bungkam" kind="ghost" onPress={() => verifyReporter(r.id, true, false)} /></View>
              <View style={{ flex: 1 }}><Btn label="✗ Sehat, diam" kind="ghost" onPress={() => verifyReporter(r.id, false, false)} /></View>
            </View>
          </Card>
        );
      })}
      <Btn label="Reset demo" kind="danger" onPress={resetDemo} />
    </ScrollView>
  );
}
