import React from 'react';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';

// Bannière quota de comptes utilisateurs (licence), affichée à partir de 80 %
const QuotaUtilisateurs = ({ utilises, total, pct }) => {
  const atteint = pct >= 100;
  const couleur = atteint ? '#dc2626' : '#d97706';
  const restants = Math.max(0, total - utilises);
  return (
    <div className="flex flex-wrap items-center gap-4 max-[600px]:gap-3 mb-5 max-[600px]:mb-4" style={{
      padding: '14px 18px',
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12,
      boxShadow: '0 1px 3px rgba(15,23,42,.06)',
    }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: atteint ? '#fee2e2' : '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <PersonOutlineOutlinedIcon style={{ color: couleur, fontSize: 22 }} />
      </div>
      <div style={{ flex: '1 1 220px', minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
            Comptes utilisateurs : quota {atteint ? 'atteint' : 'bientôt atteint'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 700, color: couleur, whiteSpace: 'nowrap' }}>{utilises} / {total}</span>
        </div>
        <div style={{ height: 6, background: '#f1f5f9', borderRadius: 4, margin: '8px 0 6px', overflow: 'hidden' }}>
          <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: couleur, borderRadius: 4 }} />
        </div>
        <div style={{ fontSize: 12, color: '#64748b' }}>
          {pct}% de votre licence utilisés. {atteint ? 'Aucun nouveau compte possible.' : `Il reste ${restants} compte${restants > 1 ? 's' : ''}.`}
        </div>
      </div>
      <div className="max-[600px]:w-full" style={{ textAlign: 'center', flexShrink: 0 }}>
        <a href="mailto:info@sicmagroup.com" style={{
          display: 'inline-block', padding: '8px 14px', borderRadius: 8, fontSize: 12.5, fontWeight: 600, textDecoration: 'none',
          ...(atteint ? { background: couleur, color: '#fff', border: `1px solid ${couleur}` } : { color: '#b45309', border: `1px solid ${couleur}` }),
        }}>
          Contactez SICMA
        </a>
        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>info@sicmagroup.com</div>
      </div>
    </div>
  );
};

export default QuotaUtilisateurs;
