import React from 'react';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AgenceChips from './AgenceChips';

// Bannière direction : RA dont le point de service est une DIRECTION
export const BandeauDirection = ({ scopeLabel, agencesStats }) => (
  <div className="flex flex-wrap items-center gap-3 mb-5 max-[600px]:mb-4" style={{
    padding: '12px 18px',
    background: '#ffffff',
    border: '1px solid #bfdbfe', borderRadius: 12,
    borderLeft: '4px solid #3b82f6',
  }}>
    <div style={{ width: 36, height: 36, borderRadius: 8, background: '#3b82f620', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <InfoOutlinedIcon style={{ color: '#3b82f6', fontSize: 20 }} />
    </div>
    <div style={{ flex: '1 1 220px', minWidth: 0 }}>
      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1d4ed8' }}>
        Vue Direction {scopeLabel}
      </div>
      <div style={{ fontSize: 12.5, color: '#2563eb', marginTop: 2 }}>
        Vous consultez les données de votre direction et des agences qui sont rattachées à votre direction.
      </div>
    </div>
    <AgenceChips agencesStats={agencesStats} />
  </div>
);

// Agent simple : ses dossiers par agence (il peut en avoir enregistré pour une autre agence que la sienne)
export const BandeauDossiersAgent = ({ repartition }) => (
  <div className="mb-5 max-[600px]:mb-4" style={{
    padding: '12px 18px', background: '#ffffff',
    border: '1px solid #e2e8f0', borderRadius: 12, borderLeft: '4px solid var(--gpr-primary, #005081)',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
      <InfoOutlinedIcon style={{ color: 'var(--gpr-primary, #005081)', fontSize: 20, flexShrink: 0 }} />
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>Vos dossiers par agence</div>
        <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
          Plaintes (réclamations et dénonciations) et suggestions que vous avez enregistrées ou qui vous sont affectées, selon l'agence du dossier.
        </div>
      </div>
    </div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {repartition.map((a) => {
        const plaintes = (a.reclamations || 0) + (a.denonciations || 0);
        return (
          <div key={a.agence} style={{
            padding: '6px 12px', borderRadius: 8, fontSize: 12.5,
            background: a.agenceActuelle ? '#eff6ff' : '#f8fafc',
            border: `1px solid ${a.agenceActuelle ? '#bfdbfe' : '#e2e8f0'}`, color: '#334155',
          }}>
            <span style={{ fontWeight: 700, color: '#0f172a' }}>{a.agence}</span>
            <span style={{ color: '#64748b' }}>{a.agenceActuelle ? ' (votre agence)' : ' (autre agence)'}</span>
            {' : '}{plaintes} plainte{plaintes > 1 ? 's' : ''}
            {a.suggestions > 0 && `, ${a.suggestions} suggestion${a.suggestions > 1 ? 's' : ''}`}
          </div>
        );
      })}
    </div>
  </div>
);
