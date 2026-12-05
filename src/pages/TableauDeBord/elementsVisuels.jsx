import React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip } from 'recharts';

// Éléments visuels des tableaux de bord : aucune logique métier, seulement l'affichage.
// Les largeurs de rupture (600, 900, 1200 px) suivent la maquette gpr-dashboard-responsive.html.

const OMBRE_CARTE = '0 1px 2px rgba(0,0,0,0.05), 0 2px 8px rgba(0,0,0,0.04)';

export const StatCard = ({ value, label, sub, inlineSub, IconComp, iconColor, iconBg, loading, progress }) => (
  <div className="bg-white rounded-xl p-5 max-[600px]:p-4 border border-slate-100 flex-1 flex flex-col justify-between gap-3 min-w-0"
    style={{ boxShadow: OMBRE_CARTE }}>
    <div className="flex items-start justify-between gap-2">
      <div className="text-[11px] font-bold text-slate-400 tracking-[0.8px] uppercase">{label}</div>
      <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: iconBg || iconColor }}>
        <IconComp style={{ color: iconBg ? iconColor : '#fff', fontSize: 18 }} />
      </div>
    </div>
    <div>
      <div className="text-[34px] max-[1200px]:text-[30px] max-[600px]:text-[28px] font-bold text-slate-900 leading-none">
        {loading ? <CircularProgress size={24} style={{ color: iconColor }} /> : (value ?? '-')}
        {!loading && inlineSub && <span className="text-sm font-semibold text-slate-400 ml-1.5">{inlineSub}</span>}
      </div>
      {sub && <div className="text-xs text-slate-400 mt-1.5">{sub}</div>}
      {progress != null && !loading && (
        <div className="w-full h-1.5 rounded-full bg-slate-100 mt-2.5 overflow-hidden">
          <div className="h-full rounded-full transition-[width] duration-700 ease-in-out" style={{ width: `${Math.min(100, Math.max(0, progress))}%`, background: iconColor }} />
        </div>
      )}
    </div>
  </div>
);

export const Card = ({ children, style, className = '' }) => (
  <div
    className={`bg-white rounded-xl p-5 max-[600px]:p-4 border border-slate-100 h-full min-w-0 ${className}`}
    style={{ boxShadow: OMBRE_CARTE, ...style }}
  >
    {children}
  </div>
);

export const CardHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between gap-3 mb-4">
    <div className="min-w-0">
      <div className="text-sm font-bold text-slate-900">{title}</div>
      {subtitle && <div className="text-xs text-slate-400 mt-0.5">{subtitle}</div>}
    </div>
    {action}
  </div>
);

// Titre et sous-titre d'une page de tableau de bord
export const EnTetePage = ({ titre, sousTitre }) => (
  <div className="mb-6 max-[600px]:mb-4">
    <h4 className="text-[22px] max-[600px]:text-[19px]" style={{ margin: '0 0 4px', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>{titre}</h4>
    <p className="text-[13.5px] max-[600px]:text-[12.5px]" style={{ margin: 0, color: '#64748b', lineHeight: 1.45 }}>{sousTitre}</p>
  </div>
);

// Anneau recharts avec le total au centre
export const DonutChart = ({ segments, loading }) => {
  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 150 }}><CircularProgress size={28} /></div>;
  const total = segments.reduce((s, i) => s + (i.value || 0), 0);
  if (total === 0) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 150, color: '#94a3b8', fontSize: 13 }}>Aucune donnée</div>;

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
    if (percent < 0.05) return null; // Ne pas afficher le label si trop petit
    return (
      <text x={x} y={y} fill="white" fontSize="11px" fontWeight="bold" textAnchor="middle" dominantBaseline="central">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const SIZE = 180;
  const visibles = segments.filter(s => s.value > 0);

  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
      <PieChart width={SIZE} height={SIZE}>
        <Pie
          data={visibles}
          cx={SIZE / 2}
          cy={SIZE / 2}
          innerRadius={52}
          outerRadius={82}
          dataKey="value"
          stroke="none"
          labelLine={false}
          label={renderCustomizedLabel}
        >
          {visibles.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <RechartsTooltip
          formatter={(value, name, props) => [value, props.payload.label]}
          wrapperStyle={{ zIndex: 10 }}
        />
      </PieChart>
      <div style={{
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'
      }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', lineHeight: 1 }}>{total}</div>
        <div style={{ fontSize: 9, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px', marginTop: 3 }}>total</div>
      </div>
    </div>
  );
};

// Légende latérale avec pourcentages ou effectifs
export const SideLegend = ({ segments, total, showCount }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: '1 1 140px', minWidth: 0 }}>
    {segments.map((s, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <span style={{ width: 11, height: 11, borderRadius: '50%', background: s.color, display: 'inline-block', flexShrink: 0 }} />
          <span style={{ fontSize: 13.5, color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.label}</span>
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', flexShrink: 0 }}>
          {showCount ? s.value : `${total > 0 ? Math.round((s.value / total) * 100) : 0}%`}
        </span>
      </div>
    ))}
  </div>
);

// Anneau et légende côte à côte ; la légende passe dessous quand la carte est trop étroite
export const AnneauAvecLegende = ({ segments, loading, total, showCount }) => (
  <div className="flex flex-wrap items-center justify-center gap-4">
    <div style={{ flex: '0 0 180px', minWidth: 0 }}>
      <DonutChart segments={segments} loading={loading} />
    </div>
    <SideLegend segments={segments} total={total} showCount={showCount} />
  </div>
);

export const VerticalBars = ({ data, loading }) => {
  if (loading) return <div className="flex justify-center items-center h-[120px]"><CircularProgress size={24} /></div>;
  const max = Math.max(...data.map(d => d.value || 0), 1);
  return (
    <div className="flex items-end gap-2.5 h-[110px] pt-4">
      {data.map((item, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1 min-w-0">
          <span className="text-[11px] font-semibold text-gray-700">{item.value}</span>
          <div
            className="w-3/5 rounded-t transition-[height] duration-700 ease-in-out"
            style={{ background: item.color, height: `${(item.value / max) * 86}px`, minHeight: item.value > 0 ? 4 : 0 }}
          />
          <div className="text-[10px] text-slate-500 text-center leading-tight mt-0.5 break-words max-w-full">{item.label}</div>
        </div>
      ))}
    </div>
  );
};

export const HorizontalBars = ({ data, loading }) => {
  if (loading) return <div className="flex justify-center items-center h-[100px]"><CircularProgress size={24} /></div>;
  const max = Math.max(...data.map(d => d.value || 0), 1);
  return (
    <div className="flex flex-col gap-3 pt-2">
      {data.map((item, i) => (
        <div key={i} className="flex items-center gap-2.5">
          <span
            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 text-center"
            style={{ background: item.color + '1A', color: item.color }}
          >
            {item.label}
          </span>
          <div className="flex-1 h-[8px] rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-in-out"
              style={{ background: item.color, width: `${(item.value / max) * 100}%` }}
            />
          </div>
          <div className="w-6 text-xs text-gray-700 text-right font-bold">{item.value}</div>
        </div>
      ))}
    </div>
  );
};
