import React from 'react';
import { NavLink } from 'react-router-dom';
import CircularProgress from '@mui/material/CircularProgress';
import AssignmentLateIcon from '@mui/icons-material/AssignmentLate';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import { Card, CardHeader } from './elementsVisuels';

const TYPE_BADGE_MAP = {
  CLAIM:      { label: 'Réclamation',  color: '#f97316', bg: '#fff3e8' },
  SUGGESTION: { label: 'Suggestion',   color: '#3b82f6', bg: '#eaebff' },
};
const typeBadge = (type) => TYPE_BADGE_MAP[type] || { label: 'Dénonciation', color: '#ef4444', bg: '#ffe8f0' };

const lienDossier = (item) => (item.type === 'CLAIM'
  ? (item.status === 'TREAT' ? `/reclamations/mesure/${item.claimCode}` : `/reclamations/traitement/${item.claimCode}`)
  : `/denonciations/traitement/${item.claimCode}`);

// Grand écran : 3 colonnes (Dossier, Agence concernée, Délai). À 900 px et moins : petites cartes,
// 2 par ligne sur tablette, 1 sur téléphone.
const COLONNES = 'grid grid-cols-[1fr_180px_240px] sous-1200:grid-cols-[1fr_150px_170px] gap-4';
const enTeteColonne = { fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' };
const coupe = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 };

const BadgeType = ({ type }) => {
  const badge = typeBadge(type);
  return (
    <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, fontWeight: 700, flexShrink: 0, whiteSpace: 'nowrap', background: badge.bg, color: badge.color }}>
      {badge.label}
    </span>
  );
};

const Code = ({ item, primary }) => (
  <span style={{ fontSize: 13, fontWeight: 600, color: primary, ...coupe }}>{item.claimCodeClient}</span>
);

const Objet = ({ item }) => (
  <span style={{ fontSize: 11, color: '#64748b', ...coupe }}>
    {item.objetLibelle || item.objet?.libelle || item.content || '-'}
  </span>
);

const PastilleRetard = ({ item }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 600, color: '#f9005e', background: '#ffe8f0', padding: '2px 8px', borderRadius: 20, whiteSpace: 'nowrap', flexShrink: 0 }}>
    <AccessTimeIcon style={{ fontSize: 12 }} />
    {item.retardDay} retard
  </span>
);

const survol = {
  onMouseEnter: (e) => { e.currentTarget.style.background = '#f8fafc'; },
  onMouseLeave: (e) => { e.currentTarget.style.background = 'transparent'; },
};

const LigneDossier = ({ item, derniere, primary }) => (
  <NavLink to={lienDossier(item)} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
    <div style={{ padding: '11px 8px', borderBottom: derniere ? 'none' : '1px solid #f8fafc', transition: 'background 0.15s', borderRadius: 6 }} {...survol}>
      <div className={COLONNES} style={{ alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <BadgeType type={item.type} />
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
            <Code item={item} primary={primary} />
            <Objet item={item} />
          </div>
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#475569', ...coupe }}>{item.servicePointLibelle || '-'}</span>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
          <PastilleRetard item={item} />
          <ArrowForwardIcon style={{ fontSize: 14, color: primary, flexShrink: 0 }} />
        </div>
      </div>
    </div>
  </NavLink>
);

const CarteDossier = ({ item, primary }) => (
  <NavLink to={lienDossier(item)} style={{ textDecoration: 'none', color: 'inherit', display: 'block', minWidth: 0 }}>
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 5, padding: '10px 12px', border: '1px solid #f1f5f9', borderLeft: '3px solid #f9005e', borderRadius: 10, transition: 'background 0.15s', height: '100%' }}
      {...survol}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
        <BadgeType type={item.type} />
        <PastilleRetard item={item} />
      </div>
      <Code item={item} primary={primary} />
      <Objet item={item} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 2 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 600, color: '#475569', ...coupe }}>
          <LocationOnOutlinedIcon style={{ fontSize: 14, color: '#94a3b8', flexShrink: 0 }} />
          <span style={coupe}>{item.servicePointLibelle || '-'}</span>
        </span>
        <ArrowForwardIcon style={{ fontSize: 14, color: primary, flexShrink: 0 }} />
      </div>
    </div>
  </NavLink>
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
          <div className="tablette:hidden">
            <div className={COLONNES} style={{ padding: '0 8px 8px 8px', borderBottom: '1px solid #e2e8f0', marginBottom: 4 }}>
              <span style={enTeteColonne}>Dossier</span>
              <span style={enTeteColonne}>Agence concernée</span>
              <span style={{ ...enTeteColonne, textAlign: 'right', paddingRight: 20 }}>Délai</span>
            </div>
            {overdueItems.map((item, i) => (
              <LigneDossier key={i} item={item} derniere={i === overdueItems.length - 1} primary={primary} />
            ))}
          </div>
          <div className="hidden tablette:grid grid-cols-2 telephone:grid-cols-1 gap-2.5">
            {overdueItems.map((item, i) => (
              <CarteDossier key={i} item={item} primary={primary} />
            ))}
          </div>
        </>
      )}
    </Card>
  </div>
);

export default DossiersEnRetard;
