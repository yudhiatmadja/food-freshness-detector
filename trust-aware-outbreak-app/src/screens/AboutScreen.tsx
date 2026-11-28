// Layar 5 — Metode & Etika: ringkasan blueprint + batasan klaim (§10, §15).
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { C, Card, Title, Small } from '../components/ui';
import { useApp } from '../store/AppContext';
import { Btn } from '../components/ui';

export default function AboutScreen() {
  const { threshold, setThreshold } = useApp();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg, padding: 12 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Title>Metode, Batasan & Etika</Title>
      <Card>
        <Text style={{ fontWeight: '800', color: C.ink }}>Formulasi (§4)</Text>
        <Small>{'LR(+)ᵢ = aᵢ/bᵢ, LR(−)ᵢ = (1−aᵢ)/(1−bᵢ). Kontribusi = log-LR dgn cap ±3. Posterior via logit(prior)+ΣlogLR. No-report = missing (0). Grouping: eventKey sama <60 mnt → 1 bukti terkuat. Anti-kolusi: cluster (target+waktu+provenance mirip) dicap ±4/grup & ±8 global. Koordinasi ≠ vonis jahat.'}</Small>
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', color: C.ink }}>Threshold triase (validasi saja — §9)</Text>
        <Small>Saat ini {threshold}. Pilih dari validation set; jangan optimasi di test. Jangan campur laporan insiden yg sama ke train & test. Pisahkan attacker tuning vs held-out.</Small>
        <Btn label="0.3 (sensitif)" kind="ghost" onPress={() => setThreshold(0.3)} />
        <Btn label="0.5 (seimbang)" onPress={() => setThreshold(0.5)} />
        <Btn label="0.7 (konservatif)" kind="ghost" onPress={() => setThreshold(0.7)} />
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', color: C.ink }}>Batasan & etika (§10) — WAJIB dibaca</Text>
        <Small>• Peringatan = triase investigasi manusia, BUKAN diagnosis/sanksi.{'\n'}• TIDAK tahan semua kolusi — laporkan kelas serangan + failure boundary.{'\n'}• Simulasi ≠ validasi lapangan.{'\n'}• Sekolah satu batch yg lapor berdekatan ≠ kolusi otomatis (shared exposure).{'\n'}• Skor reliabilitas BUKAN blacklist. Sediakan audit & klarifikasi.{'\n'}• Minimalkan data pribadi; tanpa identitas anak/korban.</Small>
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', color: C.ink }}>Status scope v2.3 (§15)</Text>
        <Small>Inti DIKUNCI: reliability + collusion + early detection. Dependency DIPERKECIL (pendukung). Kalibrasi = metrik pendukung. Severity KELUAR dari inti. Silence opsional. Fragmentasi + held-out DIPERTAHANKAN. Novelty & Q1 BELUM terverifikasi — tanpa overclaim.</Small>
      </Card>
    </ScrollView>
  );
}
