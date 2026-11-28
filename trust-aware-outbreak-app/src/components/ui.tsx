import React from 'react';
import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';

export const C = {
  teal: '#0f766e', tealDark: '#115e59', bg: '#f0fdfa', card: '#ffffff',
  ink: '#134e4a', muted: '#5f766f', line: '#ccfbf1',
  warn: '#b45309', danger: '#b91c1c', ok: '#15803d',
};

export function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text style={s.title}>{children}</Text>;
}

export function Small({ children }: { children: React.ReactNode }) {
  return <Text style={s.small}>{children}</Text>;
}

export function Btn({ label, onPress, kind = 'primary' }: { label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger' }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.btn, kind === 'ghost' && s.btnGhost, kind === 'danger' && s.btnDanger]}>
      <Text style={[s.btnT, kind === 'ghost' && s.btnTGhost]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function RiskBar({ p }: { p: number }) {
  const pct = Math.round(p * 100);
  const col = p >= 0.7 ? C.danger : p >= 0.5 ? C.warn : p >= 0.25 ? '#a16207' : C.ok;
  return (
    <View>
      <View style={s.barBg}><View style={[s.barFill, { width: `${pct}%`, backgroundColor: col }]} /></View>
      <Text style={s.small}>P(outbreak|data) = {p.toFixed(3)} ({pct}%)</Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 12, padding: 12, marginVertical: 6, borderWidth: 1, borderColor: C.line },
  title: { fontSize: 18, fontWeight: '700', color: C.ink, marginBottom: 4 },
  small: { fontSize: 12, color: C.muted, marginTop: 2 },
  btn: { backgroundColor: C.teal, borderRadius: 10, padding: 12, alignItems: 'center', marginVertical: 6 },
  btnGhost: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.teal },
  btnDanger: { backgroundColor: C.danger },
  btnT: { color: '#fff', fontWeight: '700' },
  btnTGhost: { color: C.teal },
  barBg: { height: 10, backgroundColor: '#e6f4f1', borderRadius: 6, overflow: 'hidden', marginVertical: 6 },
  barFill: { height: 10, borderRadius: 6 },
});
