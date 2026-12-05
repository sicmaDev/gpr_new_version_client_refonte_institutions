import React from 'react';
import SummarizeIcon from '@mui/icons-material/Summarize';
import RedoIcon from '@mui/icons-material/Redo';
import AssignmentLateIcon from '@mui/icons-material/AssignmentLate';
import RecyclingIcon from '@mui/icons-material/Recycling';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import { StatCard } from './elementsVisuels';

// Les six cartes chiffrées : 3 colonnes, 2 sous 900 px, 1 sous 600 px
const IndicateursOperationnels = ({ chiffres, tauxSatisfaction, loading }) => {
  const taux = Number(tauxSatisfaction);
  const tauxConnu = !isNaN(taux) && taux > 0;

  return (
    <div className="grid grid-cols-3 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1 gap-[14px] max-[600px]:gap-3 mb-5 max-[600px]:mb-4">
      <StatCard value={chiffres.total}           label="RSD enregistrées" sub={`${chiffres.claimsCount} réc., ${chiffres.denUnsCount} dén., ${chiffres.suggestCount} sug.`} IconComp={SummarizeIcon} iconColor="var(--gpr-primary, #005081)" loading={loading} />
      <StatCard value={chiffres.affected}        label="Affectés"                 IconComp={RedoIcon}           iconColor="#8b5cf6" loading={loading} />
      <StatCard value={chiffres.overdue}         label="En retard de traitement"  IconComp={AssignmentLateIcon} iconColor="#f43f5e" loading={loading} />
      <StatCard value={chiffres.treated}         label="Traités"                  IconComp={RecyclingIcon}      iconColor="#10b981" loading={loading} />
      <StatCard value={chiffres.awaitingMeasure} label="En attente de mesure"     IconComp={AccessTimeIcon}     iconColor="#f59e0b" loading={loading} />
      <StatCard
        value={tauxConnu ? taux.toFixed(1) + ' %' : '0.0 %'}
        inlineSub={tauxConnu ? `(${(taux / 100 * 5).toFixed(1)}/5)` : '(0.0/5)'}
        progress={!isNaN(taux) ? taux : 0}
        label="Satisfaction réclamations"
        IconComp={SentimentSatisfiedAltIcon}
        iconColor="#0ea5e9"
        loading={loading}
      />
    </div>
  );
};

export default IndicateursOperationnels;
