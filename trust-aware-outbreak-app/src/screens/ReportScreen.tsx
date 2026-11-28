// Layar 1 — Lapor: positive / explicit_negative / (tidak melapor = missing, bukan negatif).
// Metadata paparan wajib dari sumber terverifikasi: dapur, batch, pemasok, menu, tanggal (§2.2).
import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View, StyleSheet, Alert } from 'react-native';
import { useApp } from '../store/AppContext';
import { C, Card, Title, Small, Btn } from '../components/ui';

export default function ReportScreen() {
  const { groups, reporters, addReport } = useApp();
  const [groupId, setGroupId] = useState(groups[0]?.id ?? '');
  const [reporterId, setReporterId] = useState(reporters[0]?.id ?? '');
  const [type, setType] = useState<'positive' | 'explicit_negative'>('positive');
  const [channel, setChannel] = useState('app');
  const [eventKey, setEventKey] = useState(`EV-${new Date().toISOString().slice(0, 10)}-001`);
  const [notes, setNotes] = useState('');

  const submit = () => {
    if (!groupId || !reporterId) { Alert.alert('Lengkapi grup & pelapor'); return; }
    addReport({
      groupId, reporterId, type, channel, notes,
      provenance: { sourceOrigin: reporterId, eventKey: eventKey.trim() || `EV-${Date.now()}` },
      symptoms: type === 'positive' ? ['mual'] : [],
    } as any);
    Alert.alert('Tersimpan', 'Laporan masuk pipeline: reliability → collusion mitigation → agregasi → probabilitas (§4).');
    setNotes('');
  };

  return (
    <ScrollView style={st.wrap} contentContainerStyle={{ paddingBottom: 40 }}>
      <Title>Lapor Gejala / Konfirmasi Negatif</Title>
      <Small>Triase — bukan diagnosis klinis (§10). Tidak ada laporan = MISSING, bukan bukti negatif.</Small>

      <Card>
        <Text style={st.h}>1. Kelompok paparan (metadata terverifikasi)</Text>
        {groups.map((g) => (
          <TouchableOpacity key={g.id} onPress={() => setGroupId(g.id)} style={[st.opt, groupId === g.id && st.optOn]}>
            <Text style={st.optT}>{g.id}</Text>
            <Small>{g.dapur} • {g.batch} • {g.pemasok}{'\n'}{g.menu} • {g.tanggalDistribusi}</Small>
          </TouchableOpacity>
        ))}
      </Card>

      <Card>
        <Text style={st.h}>2. Pelapor</Text>
        {reporters.map((r) => (
          <TouchableOpacity key={r.id} onPress={() => setReporterId(r.id)} style={[st.opt, reporterId === r.id && st.optOn]}>
            <Text style={st.optT}>{r.name} ({r.role})</Text>
            <Small>a={r.a.toFixed(2)} b={r.b.toFixed(2)} — heterogen (§4.2)</Small>
          </TouchableOpacity>
        ))}
      </Card>

      <Card>
        <Text style={st.h}>3. Jenis laporan</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['positive', 'explicit_negative'] as const).map((t) => (
            <TouchableOpacity key={t} onPress={() => setType(t)} style={[st.pill, type === t && st.pillOn]}>
              <Text style={[st.pillT, type === t && { color: '#fff' }]}>{t === 'positive' ? 'Positif (ada gejala)' : 'Negatif eksplisit'}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Small>Contoh negatif eksplisit: "Sudah cek 40 anak, tidak ada gejala per {new Date().toISOString().slice(0, 10)}". Diam/tidak melapor ≠ negatif.</Small>
        <Text style={st.h}>4. Kanal + provenance (duplikat detection §4.4)</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['app', 'wa-forward', 'telepon'].map((c) => (
            <TouchableOpacity key={c} onPress={() => setChannel(c)} style={[st.pill, channel === c && st.pillOn]}>
              <Text style={[st.pillT, channel === c && { color: '#fff' }]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={st.lbl}>Event key (satu kejadian informasi → satu bukti)</Text>
        <TextInput value={eventKey} onChangeText={setEventKey} style={st.input} placeholder="EV-2026-11-28-001" />
        <Text style={st.lbl}>Catatan (tanpa identitas anak — §10)</Text>
        <TextInput value={notes} onChangeText={setNotes} style={st.input} placeholder="cth: 3 anak mual 1 jam setelah makan" multiline />
        <Btn label="Kirim laporan" onPress={submit} />
      </Card>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg, padding: 12 },
  h: { fontWeight: '700', color: C.ink, marginTop: 8, marginBottom: 4 },
  lbl: { fontSize: 12, color: C.muted, marginTop: 8 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 10, backgroundColor: '#fff', marginTop: 4 },
  opt: { borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 8, marginVertical: 4, backgroundColor: '#fff' },
  optOn: { borderColor: C.teal, backgroundColor: '#ecfdf5' },
  optT: { fontWeight: '700', color: C.ink },
  pill: { borderWidth: 1, borderColor: C.teal, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 12, marginVertical: 4 },
  pillOn: { backgroundColor: C.teal },
  pillT: { color: C.teal, fontWeight: '700', fontSize: 12 },
});
