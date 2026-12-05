import React from 'react';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { Card, CardHeader } from './elementsVisuels';

// Répartition par agence (RA de direction) : tableau sur grand écran, une carte par agence sous 900 px

const COLONNES = 'grid grid-cols-[160px_1fr_1fr_1fr_70px] max-[1200px]:grid-cols-[130px_1fr_1fr_1fr_60px]';
const libelleColonne = { fontSize: 9.5, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px' };
const titreGroupe = (couleur) => ({ fontSize: 10, fontWeight: 700, color: couleur, textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 6 });
const chiffrePrincipal = (couleur) => ({ fontSize: 16, fontWeight: 700, color: couleur, fontVariantNumeric: 'tabular-nums' });
const chiffre = { fontSize: 15, fontWeight: 500, color: '#374151', fontVariantNumeric: 'tabular-nums' };
const groupe = { display: 'flex', borderLeft: '1px solid #e2e8f0', paddingLeft: 16 };

const GROUPES = [
  { titre: 'Réclamations',  couleur: '#f97316', valeurs: (s) => [s.claims, s.claimsTrait, s.claimsSatisfait], libelles: ['Enreg.', 'Traité', 'Satisf.'] },
  { titre: 'Dénonciations', couleur: '#ef4444', valeurs: (s) => [s.denuns, s.denunsTrait],                    libelles: ['Enreg.', 'Traité'] },
  { titre: 'Suggestions',   couleur: '#3b82f6', valeurs: (s) => [s.suggests, s.suggestsTrait],                libelles: ['Enreg.', 'Traité'] },
];

const BadgeRetard = ({ retard }) => ((retard || 0) > 0 ? (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11.5, fontWeight: 700, color: '#dc2626', background: '#fee2e2', padding: '3px 10px', borderRadius: 4, whiteSpace: 'nowrap' }}>
    <AccessTimeIcon style={{ fontSize: 12 }} />{retard}
  </span>
) : (
  <span style={{ fontSize: 13, color: '#94a3b8' }}>-</span>
));

const TableauAgences = ({ agencesStats }) => (
  <div className="max-[900px]:hidden">
    <div className={COLONNES} style={{ alignItems: 'end', padding: '0 4px 10px', borderBottom: '1px solid #e2e8f0' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Agence</div>
      {GROUPES.map((g) => (
        <div key={g.titre} style={{ borderLeft: '1px solid #e2e8f0', paddingLeft: 16 }}>
          <div style={titreGroupe(g.couleur)}>{g.titre}</div>
          <div style={{ display: 'flex' }}>
            {g.libelles.map((l) => <div key={l} style={{ flex: 1, ...libelleColonne }}>{l}</div>)}
          </div>
        </div>
      ))}
      <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>Retard</div>
    </div>

    {agencesStats.map((stat, i) => (
      <div key={i} className={COLONNES} style={{ alignItems: 'center', padding: '14px 4px', borderBottom: i < agencesStats.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 8 }}>{stat.agenceLabel}</div>
        {GROUPES.map((g) => (
          <div key={g.titre} style={groupe}>
            {g.valeurs(stat).map((v, j) => (
              <div key={j} style={{ flex: 1 }}>
                <span style={j === 0 ? chiffrePrincipal(g.couleur) : chiffre}>{v || 0}</span>
              </div>
            ))}
          </div>
        ))}
        <div style={{ textAlign: 'center' }}><BadgeRetard retard={stat.retard} /></div>
      </div>
    ))}
  </div>
);

const CartesAgences = ({ agencesStats }) => (
  <div className="hidden max-[900px]:flex flex-col gap-3">
    {agencesStats.map((stat, i) => (
      <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{stat.agenceLabel}</div>
          <BadgeRetard retard={stat.retard} />
        </div>
        <div className="grid grid-cols-3 max-[600px]:grid-cols-1 gap-3 max-[600px]:gap-2">
          {GROUPES.map((g) => (
            <div key={g.titre} className="max-[600px]:flex max-[600px]:items-center max-[600px]:justify-between">
              <div style={{ ...titreGroupe(g.couleur), marginBottom: 4 }}>{g.titre}</div>
              <div style={{ display: 'flex', gap: 12 }}>
                {g.valeurs(stat).map((v, j) => (
                  <div key={j} style={{ textAlign: 'center' }}>
                    <div style={j === 0 ? chiffrePrincipal(g.couleur) : chiffre}>{v || 0}</div>
                    <div style={libelleColonne}>{g.libelles[j]}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const RepartitionAgences = ({ agencesStats }) => (
  <div className="mb-4">
    <Card>
      <CardHeader
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--gpr-primary, #005081)" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Répartition par agence
          </span>
        }
        subtitle="Réclamations, dénonciations et suggestions par point de service"
      />
      <TableauAgences agencesStats={agencesStats} />
      <CartesAgences agencesStats={agencesStats} />
    </Card>
  </div>
);

export default RepartitionAgences;
