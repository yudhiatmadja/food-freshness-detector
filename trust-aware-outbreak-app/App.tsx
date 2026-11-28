// Entry: tab sederhana tanpa lib navigasi (instalasi ringan, tinggal `npx expo start`).
import React, { useState } from 'react';
import { SafeAreaView, StatusBar, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { StatusBar as ExpoBar } from 'expo-status-bar';
import { AppProvider } from './src/store/AppContext';
import ReportScreen from './src/screens/ReportScreen';
import TriageScreen from './src/screens/TriageScreen';
import ReliabilityScreen from './src/screens/ReliabilityScreen';
import ExperimentsScreen from './src/screens/ExperimentsScreen';
import HistoricalScreen from './src/screens/HistoricalScreen';
import FreshnessScreen from './src/screens/FreshnessScreen';
import AboutScreen from './src/screens/AboutScreen';
import { C } from './src/components/ui';

type Tab = 'Lapor' | 'Triase' | 'Histori' | 'Citra' | 'Kepercayaan' | 'Eksperimen' | 'Etika';

const TABS: { id: Tab; icon: string }[] = [
  { id: 'Lapor', icon: '📝' },
  { id: 'Triase', icon: '🚨' },
  { id: 'Histori', icon: '📚' },
  { id: 'Citra', icon: '📷' },
  { id: 'Kepercayaan', icon: '🤝' },
  { id: 'Eksperimen', icon: '🧪' },
  { id: 'Etika', icon: '⚖️' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('Triase');
  return (
    <AppProvider>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="light-content" backgroundColor={C.tealDark} />
        <ExpoBar style="light" />
        <View style={s.header}>
          <Text style={s.hTitle}>Trust-Aware Outbreak Detection</Text>
          <Text style={s.hSub}>MBG • sparse • unreliable • collusive — v2.3</Text>
        </View>
        <View style={{ flex: 1 }}>
          {tab === 'Lapor' && <ReportScreen />}
          {tab === 'Triase' && <TriageScreen />}
          {tab === 'Histori' && <HistoricalScreen />}
          {tab === 'Citra' && <FreshnessScreen />}
          {tab === 'Kepercayaan' && <ReliabilityScreen />}
          {tab === 'Eksperimen' && <ExperimentsScreen />}
          {tab === 'Etika' && <AboutScreen />}
        </View>
        <View style={s.tabs}>
          {TABS.map((t) => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id)} style={[s.tab, tab === t.id && s.tabOn]}>
              <Text style={s.icon}>{t.icon}</Text>
              <Text style={[s.tabT, tab === t.id && s.tabTOn]}>{t.id}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </SafeAreaView>
    </AppProvider>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { backgroundColor: C.tealDark, padding: 12, paddingTop: 8 },
  hTitle: { color: '#fff', fontWeight: '800', fontSize: 16 },
  hSub: { color: '#ccfbf1', fontSize: 11 },
  tabs: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line, paddingBottom: 8 },
  tab: { flex: 1, alignItems: 'center', paddingTop: 8 },
  tabOn: { borderTopWidth: 2, borderTopColor: C.teal },
  tabT: { fontSize: 10, color: C.muted },
  tabTOn: { color: C.teal, fontWeight: '700' },
  icon: { fontSize: 18 },
});
