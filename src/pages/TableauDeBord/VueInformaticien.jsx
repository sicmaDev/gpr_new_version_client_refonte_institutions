import React from 'react';
import SettingsIcon from '@mui/icons-material/Settings';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import { StatCard, EnTetePage } from './elementsVisuels';
import QuotaUtilisateurs from './QuotaUtilisateurs';
import { AnneauConfiguration, ConfigurationsACompleter } from './EtatConfiguration';
import PerformanceSysteme from './PerformanceSysteme';
import { ActiviteRecente, HistoriqueExportations } from './JournauxRecents';

// Tableau de bord informaticien (habilitation H12).
// Responsive selon la maquette gpr-administration-responsive.html : 4 cartes, 2 sous 1000 px, 1 sous 650 px.
const VueInformaticien = ({
  pageClass, page, primary, loading, dashboard,
  compte, allConfigItems, pendingConfigs, utilisateursActifs, recentLogs, exportHistory,
}) => (
  <div className={pageClass} style={page}>
    <EnTetePage titre="Administration" sousTitre="Gestion et suivi des configurations système" />

    {!loading && (dashboard?.userQuotaPct ?? 0) >= 80 && (
      <QuotaUtilisateurs utilises={dashboard.userQuotaUsed} total={dashboard.userQuotaTotal} pct={dashboard.userQuotaPct} />
    )}

    <div className="grid grid-cols-4 max-[1000px]:grid-cols-2 max-[650px]:grid-cols-1 gap-[14px] max-[650px]:gap-3 mb-5 max-[650px]:mb-4">
      <StatCard value={`${compte} / 7`} label="Modules configurés" sub="modules requis" IconComp={SettingsIcon} iconColor={primary} iconBg={primary + '22'} loading={false} />
      <StatCard value={Math.round((compte / 7) * 100) + '%'} label="Taux de config" sub="progression totale" IconComp={TrendingUpIcon} iconColor="#059669" iconBg="#d1fae5" loading={false} />
      <StatCard
        value={pendingConfigs.length}
        label="Manquants"
        sub={pendingConfigs.length === 0 ? 'Tout est configuré ✓' : 'à compléter'}
        IconComp={ReportProblemOutlinedIcon}
        iconColor={pendingConfigs.length > 0 ? '#dc2626' : '#059669'}
        iconBg={pendingConfigs.length > 0 ? '#fee2e2' : '#d1fae5'}
        loading={false}
      />
      <StatCard value={utilisateursActifs} label="Utilisateurs" sub="comptes actifs" IconComp={PersonOutlineOutlinedIcon} iconColor="#0891b2" iconBg="#ecfeff" loading={false} />
    </div>

    {/* Configuration et performance du système : côte à côte, l'une sous l'autre quand la place manque */}
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
      <div style={{ flex: '1 1 480px', display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
        <AnneauConfiguration compte={compte} />
        <ConfigurationsACompleter allConfigItems={allConfigItems} pendingConfigs={pendingConfigs} primary={primary} />
      </div>
      <div style={{ flex: '2 1 600px', minWidth: 0 }}>
        <PerformanceSysteme />
      </div>
    </div>

    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
      <div style={{ flex: '1 1 480px', display: 'flex', minWidth: 0 }}>
        <ActiviteRecente recentLogs={recentLogs} primary={primary} />
      </div>
      <div style={{ flex: '2 1 600px', display: 'flex', minWidth: 0 }}>
        <HistoriqueExportations exportHistory={exportHistory} primary={primary} />
      </div>
    </div>
  </div>
);

export default VueInformaticien;
