import React from 'react';
import { NavLink } from 'react-router-dom';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Card, CardHeader } from './elementsVisuels';

const LOG_TYPE_STYLE = {
  ERROR:   { color: '#dc2626', bg: '#fee2e2', icon: ErrorOutlineIcon },
  WARNING: { color: '#d97706', bg: '#fffbeb', icon: WarningAmberIcon },
  INFO:    { color: '#0891b2', bg: '#ecfeff', icon: InfoOutlinedIcon },
};

const TYPE_COLORS = { claims: '#3B82F6', denunciations: '#F59E0B', suggestions: '#10B981', configs: '#8B5CF6' };
const TYPE_LABELS = { claims: 'Réclamations', denunciations: 'Dénonciations', suggestions: 'Suggestions', configs: 'Configurations' };

const timeAgo = (dateStr) => {
  if (!dateStr) return '-';
  const diffMin = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  if (diffMin < 1)  return "à l'instant";
  if (diffMin < 60) return `il y a ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24)   return `il y a ${diffH} h`;
  const diffJ = Math.floor(diffH / 24);
  return `il y a ${diffJ} j`;
};

const VoirTout = ({ to, primary }) => (
  <NavLink to={to} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: primary, fontWeight: 600, whiteSpace: 'nowrap' }}>
    Voir tout <ArrowForwardIcon style={{ fontSize: 14 }} />
  </NavLink>
);

const ListeVide = ({ texte }) => (
  <div style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>{texte}</div>
);

const separateur = (i, n) => (i < n - 1 ? '1px solid #f8fafc' : 'none');

// Derniers journaux système
export const ActiviteRecente = ({ recentLogs, primary }) => (
  <Card style={{ flex: 1 }}>
    <CardHeader title="Activité récente" action={<VoirTout to="/configurations/logs" primary={primary} />} />
    {recentLogs.length === 0 ? <ListeVide texte="Aucune activité récente" /> : recentLogs.map((log, i) => {
      const style = LOG_TYPE_STYLE[(log.type || '').toUpperCase()] || LOG_TYPE_STYLE.INFO;
      const Icon  = style.icon;
      return (
        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0', borderBottom: separateur(i, recentLogs.length) }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: style.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon style={{ color: style.color, fontSize: 15 }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {log.libelle || log.content || '-'}
            </div>
          </div>
          <div style={{ fontSize: 11, color: '#94a3b8', flexShrink: 0, whiteSpace: 'nowrap' }}>{timeAgo(log.createdAt)}</div>
        </div>
      );
    })}
  </Card>
);

// Derniers exports ; sous 600 px la date passe sous le type et l'adresse
export const HistoriqueExportations = ({ exportHistory, primary }) => (
  <Card style={{ flex: 1 }}>
    <CardHeader title="Historique des exportations" action={<VoirTout to="/configurations/exportations" primary={primary} />} />
    {exportHistory.length === 0 ? <ListeVide texte="Aucun export effectué" /> : exportHistory.map((exp, i) => {
      const bg    = TYPE_COLORS[exp.content] || '#64748B';
      const label = TYPE_LABELS[exp.content] || exp.content || '-';
      const date  = exp.createdAt
        ? new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(exp.createdAt))
        : '-';
      return (
        <div key={i} className="flex flex-wrap items-center gap-x-2.5 gap-y-1" style={{ padding: '10px 0', borderBottom: separateur(i, exportHistory.length) }}>
          <span style={{ background: bg, color: '#fff', fontWeight: 700, fontSize: 11, borderRadius: 6, padding: '3px 10px', whiteSpace: 'nowrap' }}>{label}</span>
          <div style={{ flex: '1 1 120px', fontSize: 12.5, color: '#334155', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
            {exp.userIpAddress || '-'}
          </div>
          <div style={{ fontSize: 11, color: '#94a3b8', flexShrink: 0, whiteSpace: 'nowrap' }}>{date}</div>
        </div>
      );
    })}
  </Card>
);
