import React from 'react';
import { NavLink } from 'react-router-dom';
import CircularProgress from '@mui/material/CircularProgress';
import AssignmentLateIcon from '@mui/icons-material/AssignmentLate';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Card, CardHeader } from './elementsVisuels';

const TYPE_BADGE_MAP = {
  CLAIM:      { label: 'Réclamation',  color: '#f97316', bg: '#fff3e8' },
  SUGGESTION: { label: 'Suggestion',   color: '#3b82f6', bg: '#eaebff' },
};
const typeBadge = (type) => TYPE_BADGE_MAP[type] || { label: 'Dénonciation', color: '#ef4444', bg: '#ffe8f0' };

const lienDossier = (item) => (item.type === 'CLAIM'
  ? (item.status === 'TREAT' ? `/reclamations/mesure/${item.claimCode}` : `/reclamations/traitement/${item.claimCode}`)
  : `/denonciations/traitement/${item.claimCode}`);

// 3 colonnes sur grand écran ; sous 600 px chaque dossier passe sur deux lignes (dossier, puis agence et retard)
const COLONNES = 'grid grid-cols-[1fr_180px_240px] max-[1200px]:grid-cols-[1fr_150px_170px] max-[600px]:grid-cols-1 gap-4 max-[600px]:gap-1.5';
const enTeteColonne = { fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' };

const LigneDossier = ({ item, derniere, primary }) => {
  const badge = typeBadge(item.type);
  return (
    <NavLink to={lienDossier(item)} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <div
        style={{ padding: '11px 8px', borderBottom: derniere ? 'none' : '1px solid #f8fafc', transition: 'background 0.15s', borderRadius: 6 }}
        onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <div className={COLONNES} style={{ alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, fontWeight: 700, flexShrink: 0, background: badge.bg, color: badge.color }}>
              {badge.label}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: primary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.claimCodeClient}
              </span>
              <span style={{ fontSize: 11, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.objetLibelle || item.objet?.libelle || item.content || '-'}
              </span>
            </div>
          </div>
          <div className="max-[600px]:flex max-[600px]:items-center max-[600px]:justify-between max-[600px]:gap-2 min-w-0">
            <span className="block min-w-0" style={{ fontSize: 12, fontWeight: 600, color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.servicePointLibelle || '-'}
            </span>
            <span className="hidden max-[600px]:inline-flex"><Retard item={item} primary={primary} /></span>
          </div>
          <div className="flex justify-end max-[600px]:hidden">
            <Retard item={item} primary={primary} />
          </div>
        </div>
      </div>
    </NavLink>
  );
};

const Retard = ({ item, primary }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 600, color: '#f9005e', background: '#ffe8f0', padding: '2px 8px', borderRadius: 20, whiteSpace: 'nowrap' }}>
      <AccessTimeIcon style={{ fontSize: 12 }} />
      {item.retardDay} retard
    </span>
    <ArrowForwardIcon style={{ fontSize: 14, color: primary, flexShrink: 0 }} />
  </span>
);

const DossiersEnRetard = ({ overdueItems, loading, primary }) => (
  <div className="mb-4">
    <Card>
      <CardHeader
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <AssignmentLateIcon style={{ fontSize: 16, color: '#f9005e' }} />
            Dossiers en retard
          </span>
        }
        action={
          <NavLink to="/alertes/reclamations" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: primary, fontWeight: 600, whiteSpace: 'nowrap' }}>
            Voir tout <ArrowForwardIcon style={{ fontSize: 14 }} />
          </NavLink>
        }
      />
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0' }}>
          <CircularProgress size={24} />
        </div>
      ) : overdueItems.length === 0 ? (
        <div style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>
          Aucun dossier en retard
        </div>
      ) : (
        <>
          <div className={`${COLONNES} max-[600px]:hidden`} style={{ padding: '0 8px 8px 8px', borderBottom: '1px solid #e2e8f0', marginBottom: 4 }}>
            <span style={enTeteColonne}>Dossier</span>
            <span style={enTeteColonne}>Agence concernée</span>
            <span style={{ ...enTeteColonne, textAlign: 'right', paddingRight: 20 }}>Délai</span>
          </div>
          {overdueItems.map((item, i) => (
            <LigneDossier key={i} item={item} derniere={i === overdueItems.length - 1} primary={primary} />
          ))}
        </>
      )}
    </Card>
  </div>
);

export default DossiersEnRetard;
