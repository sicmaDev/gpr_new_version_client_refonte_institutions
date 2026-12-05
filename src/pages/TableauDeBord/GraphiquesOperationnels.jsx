import React from 'react';
import { Card, CardHeader, AnneauAvecLegende, VerticalBars, HorizontalBars } from './elementsVisuels';

// Les trois graphiques : 3 colonnes, 2 sous 900 px, 1 sous 600 px
const GraphiquesOperationnels = ({ donutSegments, parCategorie, parGravite, loading }) => (
  <div className="grid grid-cols-3 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1 gap-4 max-[600px]:gap-3 mb-4 items-stretch">
    <Card>
      <CardHeader title="Par statut" subtitle="Répartition des dossiers" />
      <AnneauAvecLegende
        segments={donutSegments}
        loading={loading}
        total={donutSegments.reduce((s, i) => s + (i.value || 0), 0)}
        showCount
      />
    </Card>

    <Card>
      <CardHeader title="Par catégorie" subtitle="Types de dossiers" />
      <VerticalBars loading={loading} data={[
        { label: 'Réclamations',  value: parCategorie.claimsCount,  color: '#f97316' },
        { label: 'Dénonciations', value: parCategorie.denUnsCount,  color: '#ef4444' },
        { label: 'Suggestions',   value: parCategorie.suggestCount, color: '#3b82f6' },
      ]} />
    </Card>

    <Card>
      <CardHeader title="Par gravité" subtitle="Niveaux de criticité" />
      <HorizontalBars loading={loading} data={[
        { label: 'Grave',  value: parGravite.grave,  color: '#dc2626' },
        { label: 'Moyen',  value: parGravite.moyen,  color: '#f59e0b' },
        { label: 'Mineur', value: parGravite.mineur, color: '#10b981' },
      ]} />
    </Card>
  </div>
);

export default GraphiquesOperationnels;
