// Global store: laporan lapangan + audit trail + pengaturan ambang.
// Etika §10: peringatan = triase manusia, bukan diagnosis/sanksi. Skor reliabilitas
// TIDAK untuk blacklist. Minimalkan data pribadi (tanpa identitas anak/korban).

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ExposureGroup, Report, Reporter } from '../engine/types';
import { SEED_GROUPS, SEED_REPORTERS } from '../data/seedData';
import { uid } from '../engine/rng';

interface AuditEvent { t: number; msg: string }

interface AppState {
  groups: ExposureGroup[];
  reporters: Reporter[];
  reports: Report[];
  audit: AuditEvent[];
  threshold: number;
  addReport: (r: Omit<Report, 'id' | 'timestamp'> & { timestamp?: number }) => void;
  verifyReporter: (reporterId: string, wasOutbreak: boolean, reportedPositive: boolean) => void;
  setThreshold: (v: number) => void;
  resetDemo: () => void;
}

const Ctx = createContext<AppState | null>(null);
const KEY = 'trust-aware-v1';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [groups] = useState<ExposureGroup[]>(SEED_GROUPS);
  const [reporters, setReporters] = useState<Reporter[]>(SEED_REPORTERS);
  const [reports, setReports] = useState<Report[]>([]);
  const [audit, setAudit] = useState<AuditEvent[]>([
    { t: Date.now(), msg: 'App init: scope dikunci — reliability + collusion + early detection (§15).' },
  ]);
  const [threshold, setThresholdState] = useState(0.5);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const d = JSON.parse(raw);
          if (d.reporters) setReporters(d.reporters);
          if (d.reports) setReports(d.reports);
          if (d.audit) setAudit(d.audit);
          if (typeof d.threshold === 'number') setThresholdState(d.threshold);
        }
      } catch {}
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(KEY, JSON.stringify({ reporters, reports, audit, threshold })).catch(() => {});
  }, [reporters, reports, audit, threshold]);

  const value = useMemo<AppState>(() => ({
    groups, reporters, reports, audit, threshold,
    addReport: (r) => {
      const rep: Report = { id: uid('rep'), timestamp: Date.now(), ...r } as Report;
      setReports((prev) => [rep, ...prev]);
      setAudit((prev) => [{ t: Date.now(), msg: `Laporan ${rep.type} → ${rep.groupId} oleh ${rep.reporterId} (${rep.channel}, event=${rep.provenance.eventKey})` }, ...prev].slice(0, 200));
    },
    verifyReporter: (reporterId, wasOutbreak, reportedPositive) => {
      setReporters((prev) => prev.map((x) => {
        if (x.id !== reporterId) return x;
        const n = { ...x };
        if (wasOutbreak) { n.verifiedTotal_pos_context += 1; if (reportedPositive) n.verifiedPos += 1; }
        else { n.verifiedTotal_neg_context += 1; if (reportedPositive) n.verifiedFp += 1; }
        return n;
      }));
      setAudit((prev) => [{ t: Date.now(), msg: `Verifikasi ${reporterId}: outbreak=${wasOutbreak ? 1 : 0}, laporPos=${reportedPositive ? 1 : 0} (verification bias dicatat)` }, ...prev].slice(0, 200));
    },
    setThreshold: (v) => {
      setThresholdState(v);
      setAudit((prev) => [{ t: Date.now(), msg: `Threshold validasi diubah → ${v} (threshold HANYA dari validation set — §9)` }, ...prev].slice(0, 200));
    },
    resetDemo: () => { setReports([]); setReporters(SEED_REPORTERS); setAudit([{ t: Date.now(), msg: 'Reset demo.' }]); },
  }), [groups, reporters, reports, audit, threshold]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp di luar provider');
  return v;
}
