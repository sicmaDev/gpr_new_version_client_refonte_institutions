import React, { useEffect, useState } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import SettingsIcon from '@mui/icons-material/Settings';
import MemoryIcon from '@mui/icons-material/Memory';
import SdStorageIcon from '@mui/icons-material/SdStorage';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import RefreshIcon from '@mui/icons-material/Refresh';
import DnsIcon from '@mui/icons-material/Dns';
import { systemPerformance } from '../../apis/Configurations/ReportApi';
import { Card } from './elementsVisuels';

// Anneau de progression circulaire (style "VUE D'ENSEMBLE")
const RingGauge = ({ value, color, size = 110, thickness = 5 }) => (
  <div style={{ position: 'relative', width: size, height: size }}>
    <CircularProgress variant="determinate" value={100} size={size} thickness={thickness} style={{ color: '#f1f5f9', position: 'absolute', top: 0, left: 0 }} />
    <CircularProgress variant="determinate" value={value} size={size} thickness={thickness} style={{ color, position: 'absolute', top: 0, left: 0 }} />
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontSize: size >= 150 ? 30 : 22, fontWeight: 800, color: '#0f172a' }}>{value}%</span>
    </div>
  </div>
);

// Statut (badge) déduit du taux d'utilisation
const perfStatus = (pct) => (
  pct >= 90 ? { label: 'Critique', color: '#dc2626', bg: '#fee2e2' } :
  pct >= 70 ? { label: 'Élevé',    color: '#d97706', bg: '#fffbeb' } :
              { label: 'Normal',   color: '#059669', bg: '#ecfdf5' }
);

const libelleSection = { fontSize: 11.5, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.6px' };

const PerformanceSysteme = () => {
  const [perf, setPerf] = useState({ cpu: 0, ramUsedGo: 0, ramTotalGo: 0, diskUsedGo: 0, diskTotalGo: 0 });

  const refresh = () => {
    systemPerformance()
      .then((response) => setPerf(response.data))
      .catch(() => {});
  };

  useEffect(() => {
    refresh();
  }, []);

  const ramPct = perf.ramTotalGo ? Math.round((perf.ramUsedGo / perf.ramTotalGo) * 100) : 0;
  const diskPct = perf.diskTotalGo ? Math.round((perf.diskUsedGo / perf.diskTotalGo) * 100) : 0;

  const metrics = [
    { key: 'cpu',  label: 'Utilisation CPU', pct: perf.cpu,  sub: `${perf.cpu} % / 100 %`,                         color: '#06b6d4', Icon: SettingsIcon },
    { key: 'ram',  label: 'Mémoire (RAM)',   pct: ramPct,    sub: `${perf.ramUsedGo} Go / ${perf.ramTotalGo} Go`,   color: '#8b5cf6', Icon: MemoryIcon },
    { key: 'disk', label: 'Espace disque',   pct: diskPct,   sub: `${perf.diskUsedGo} Go / ${perf.diskTotalGo} Go`, color: '#f59e0b', Icon: SdStorageIcon },
  ];

  return (
    <div style={{ marginBottom: 16, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <MonitorHeartIcon style={{ color: '#10b981', fontSize: 20 }} />
          </div>
          <div>
            <div className="text-[18px] max-[600px]:text-[16px]" style={{ fontWeight: 800, color: '#0f172a' }}>Performance du système</div>
            <div style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 2 }}>Suivi des ressources serveur en temps réel</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '6px 14px', borderRadius: 20 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981' }} /> En direct
          </span>
          <button
            onClick={refresh}
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: '#334155', background: '#fff', border: '1px solid #e2e8f0', padding: '7px 14px', borderRadius: 10, cursor: 'pointer' }}
          >
            <RefreshIcon style={{ fontSize: 16 }} /> Actualiser
          </button>
        </div>
      </div>

      <Card style={{ padding: '28px 32px', marginBottom: 16 }}>
        <div style={{ ...libelleSection, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
          <DnsIcon style={{ fontSize: 16 }} /> Vue d'ensemble
        </div>
        <div className="flex flex-wrap justify-center items-center gap-12 max-[600px]:gap-6">
          {metrics.map((m) => (
            <div key={m.key} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <RingGauge value={m.pct} color={m.color} size={160} thickness={6} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16, fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                <m.Icon style={{ fontSize: 18, color: m.color }} /> {m.label}
              </div>
              <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>{m.sub}</div>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', flex: 1 }}>
        <div style={{ flex: '1 1 300px', display: 'flex', minWidth: 0 }}>
          <Card style={{ padding: 24, flex: 1 }}>
            <div style={{ ...libelleSection, marginBottom: 20 }}>Détails des ressources</div>
            {metrics.map((m, i) => {
              const status = perfStatus(m.pct);
              return (
                <div key={m.key} style={{ marginBottom: i < metrics.length - 1 ? 22 : 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: `${m.color}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <m.Icon style={{ fontSize: 16, color: m.color }} />
                      </div>
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>{m.label}</div>
                        <div style={{ fontSize: 11.5, color: '#94a3b8' }}>{m.sub}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: status.color, background: status.bg, padding: '3px 10px', borderRadius: 20 }}>{status.label}</span>
                      <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', minWidth: 36, textAlign: 'right' }}>{m.pct}%</span>
                    </div>
                  </div>
                  <div style={{ height: 6, borderRadius: 6, background: '#f1f5f9', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${m.pct}%`, background: m.color, borderRadius: 6, transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PerformanceSysteme;
