import React from 'react';
import { NavLink } from 'react-router-dom';
import SettingsIcon from '@mui/icons-material/Settings';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Card, AnneauAvecLegende } from './elementsVisuels';

// Anneau « État de configuration » : anneau et légende côte à côte, l'un sous l'autre sur petit écran
export const AnneauConfiguration = ({ compte }) => {
  const segments = [
    { label: 'Configuré', value: compte,     color: '#10b981' },
    { label: 'Manquant',  value: 7 - compte, color: '#ef4444' },
  ];
  return (
    <Card style={{ padding: 28 }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>État de configuration</div>
        <div style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 3 }}>Répartition des modules configurés</div>
      </div>
      <AnneauAvecLegende segments={segments} loading={false} total={7} />
    </Card>
  );
};

const enTete = { textAlign: 'left', padding: '8px 12px', fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px' };
const cellule = { padding: '11px 12px' };

// Tableau des configurations ; il défile horizontalement s'il ne tient pas dans la largeur
export const ConfigurationsACompleter = ({ allConfigItems, pendingConfigs, primary }) => (
  <Card>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, background: '#e0f0ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <SettingsIcon style={{ color: primary, fontSize: 18 }} />
      </div>
      <div>
        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 14 }}>Configurations à compléter</div>
        <div style={{ fontSize: 12, color: '#64748b', marginTop: 1 }}>
          {pendingConfigs.length === 0
            ? 'Toutes les configurations sont complètes ✓'
            : `${pendingConfigs.length} module${pendingConfigs.length > 1 ? 's' : ''} en attente de configuration`}
        </div>
      </div>
    </div>

    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', minWidth: 480, borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
            {['Module', 'Éléments', 'Statut', 'Action'].map(h => <th key={h} style={enTete}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {allConfigItems.map((item, i) => {
            const done = item.data.length > 0;
            return (
              <tr key={i} style={{ borderBottom: '1px solid #f8fafc', background: done ? 'transparent' : '#fffbf0' }}>
                <td style={cellule}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 6, background: item.color + '1a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <item.IconComp style={{ color: item.color, fontSize: 15 }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>{item.label}</span>
                  </div>
                </td>
                <td style={{ ...cellule, fontSize: 13, color: '#64748b' }}>
                  {item.data.length} élément{item.data.length !== 1 ? 's' : ''}
                </td>
                <td style={cellule}>
                  <span style={{
                    fontSize: 11, padding: '3px 9px', borderRadius: 20, fontWeight: 600, whiteSpace: 'nowrap',
                    background: done ? '#d1fae5' : '#fee2e2',
                    color:      done ? '#065f46' : '#dc2626',
                  }}>
                    {done ? '✓ Configuré' : '⚠ Manquant'}
                  </span>
                </td>
                <td style={cellule}>
                  {!done && (
                    <NavLink to={item.route} style={{ textDecoration: 'none' }}>
                      <span style={{
                        fontSize: 12, padding: '5px 12px', borderRadius: 7, fontWeight: 600,
                        background: primary, color: 'white', cursor: 'pointer',
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                      }}>
                        Configurer <ArrowForwardIcon style={{ fontSize: 13 }} />
                      </span>
                    </NavLink>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </Card>
);
