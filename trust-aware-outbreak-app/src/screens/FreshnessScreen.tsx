// Layar Citra (OPSIONAL) — ambil foto via kamera/galeri sbg dokumentasi/provenance.
// Klasifikasi otomatis AKTIF hanya setelah model dilatih (status assessFreshness).
// Foto tidak dikirim ke mana pun (on-device). Hindari wajah/identitas orang di frame (§10).
import React, { useState } from 'react';
import { ScrollView, Text, Image, View, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { C, Card, Title, Small, Btn } from '../components/ui';
import { assessFreshness } from '../engine/imageFreshness';

export default function FreshnessScreen() {
  const [uri, setUri] = useState<string | null>(null);

  const fromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) { Alert.alert('Izin kamera ditolak'); return; }
    const r = await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: true, aspect: [4, 3] });
    if (!r.canceled) setUri(r.assets[0].uri);
  };
  const fromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Izin galeri ditolak'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, allowsEditing: true, aspect: [4, 3] });
    if (!r.canceled) setUri(r.assets[0].uri);
  };

  const res = uri ? assessFreshness(uri) : null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg, padding: 12 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Title>📷 Citra Kesegaran (Opsional)</Title>
      <Small>Fitur eksperimental — tidak masuk pipeline triase & tidak dipakai evaluasi E1–E9 sampai model lolos go/no-go.</Small>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Btn label="📸 Kamera" onPress={fromCamera} /></View>
        <View style={{ flex: 1 }}><Btn label="🖼️ Galeri" kind="ghost" onPress={fromGallery} /></View>
      </View>
      {uri && (
        <Card>
          <Image source={{ uri }} style={{ width: '100%', height: 240, borderRadius: 8, backgroundColor: '#e6f4f1' }} />
          <Small>{uri.slice(0, 80)}…</Small>
          <View style={{ backgroundColor: '#fef3c7', borderRadius: 8, padding: 8, marginTop: 6 }}>
            <Text style={{ fontSize: 12, color: C.ink }}>🤖 {res?.note}</Text>
          </View>
          <Small>Checklist foto baik: cahaya cukup • fokus tajam • satu jenis bahan • sertakan label/batch bila ada.</Small>
        </Card>
      )}
      {!uri && <Card><Small>Belum ada foto. Ambil via kamera atau galeri — tersimpan on-device sebagai lampiran laporan.</Small></Card>}
    </ScrollView>
  );
}
