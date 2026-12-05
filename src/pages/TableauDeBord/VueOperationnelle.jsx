import React from 'react';
import SlaDashboardCards from '../Sla/SlaDashboardCards';
import { EnTetePage } from './elementsVisuels';
import { BandeauDirection, BandeauDossiersAgent } from './BandeauxPerimetre';
import IndicateursOperationnels from './IndicateursOperationnels';
import GraphiquesOperationnels from './GraphiquesOperationnels';
import RepartitionAgences from './RepartitionAgences';
import DossiersEnRetard from './DossiersEnRetard';

// Tableau de bord opérationnel (pilote, DE, RA, agent) : données déjà filtrées côté serveur.
// Responsive selon la maquette gpr-dashboard-responsive.html : ruptures à 1200, 900 et 600 px.
const VueOperationnelle = ({
  pageClass, page, primary, loading, isRA, isPilote, dashboard,
  chiffres, donutSegments, parGravite, agencesStats, overdueItems,
}) => {
  const vueDirection = isRA && dashboard?.scopeType === 'DIRECTION';
  const repartitionAgent = dashboard?.repartitionAgent || [];

  return (
    <div className={pageClass} style={page}>
      <EnTetePage titre="Tableau de bord" sousTitre="Vue d'ensemble des dossiers et indicateurs clés" />

      {vueDirection && !loading && (
        <BandeauDirection scopeLabel={dashboard?.scopeLabel} agencesStats={agencesStats} />
      )}

      {!isRA && !isPilote && !loading && repartitionAgent.length > 0 && (
        <BandeauDossiersAgent repartition={repartitionAgent} />
      )}

      <IndicateursOperationnels chiffres={chiffres} tauxSatisfaction={dashboard?.tauxSatisfaction} loading={loading} />

      {/* Suivi des délais (SLA) : affiché seulement quand il est actif */}
      <SlaDashboardCards />

      {vueDirection && agencesStats.length > 0 && <RepartitionAgences agencesStats={agencesStats} />}

      <GraphiquesOperationnels
        donutSegments={donutSegments}
        parCategorie={chiffres}
        parGravite={parGravite}
        loading={loading}
      />

      <DossiersEnRetard overdueItems={overdueItems} loading={loading} primary={primary} />

      <div className="content-overlay" />
    </div>
  );
};

export default VueOperationnelle;
