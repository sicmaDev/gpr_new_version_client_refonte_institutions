import React, { useEffect, useState } from 'react';
import LanguageIcon from '@mui/icons-material/Language';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import WorkIcon from '@mui/icons-material/Work';
import CategoryIcon from '@mui/icons-material/Category';
import DataObjectIcon from '@mui/icons-material/DataObject';
import RecyclingIcon from '@mui/icons-material/Recycling';
import { loadItemFromLocalStorage, loadItemFromSessionStorage } from '../Utils/utils';
import { dashboardChanged, etat1Changed } from '../redux/actions/DashboardActions';
import { connect } from 'react-redux';
import { DashboardApi } from '../apis/DahboardApi';
import { logs, exportLogs } from '../apis/Configurations/LogApi';
import { useThemeColors, getPagePrimary } from '../context/ThemeColorsContext';
import VueOperationnelle from './TableauDeBord/VueOperationnelle';
import VueInformaticien from './TableauDeBord/VueInformaticien';

// Tableau de bord : prépare les données puis affiche la vue opérationnelle ou la vue informaticien.
// L'affichage est dans src/pages/TableauDeBord/.

const PAGE_STYLE = { background: '#ffffff', minHeight: '100vh' };
const PAGE_CLASS = 'px-3 pt-3 pb-8 sm:px-6 sm:pt-6 sm:pb-12';

const lireListe = (cle) => loadItemFromLocalStorage(cle);

const Dashboard = (props) => {
  const { colors } = useThemeColors();
  const primary = getPagePrimary(colors);

  useEffect(() => {
    props.etat1Changed(false);
    DashboardApi(props).then(() => {});
    // Chargement unique à l'ouverture de la page : le relancer à chaque rendu multiplierait les appels
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Utilisateur / habilitations ────────────────────────────────────────
  const user = loadItemFromSessionStorage('app-user') !== undefined
    ? loadItemFromSessionStorage('app-user') : undefined;
  const hbt     = (user.posteDto.habilitations).split(',');
  const addR    = user.additionalRole;
  const isRA    = user.ra === true;
  // Le directeur (DE) a la même vue d'ensemble que le pilote (même règle côté serveur).
  const isPilote = addR === 'PILOTE' || addR === 'DE';

  // ── Activité récente (logs système) - vue admin H12 ────────────────────
  const [recentLogs, setRecentLogs] = useState([]);
  const [exportHistory, setExportHistory] = useState([]);
  useEffect(() => {
    if (hbt.includes('H12')) {
      // Le serveur renvoie le journal du plus ancien au plus récent : on garde les 6 entrées les plus récentes.
      const plusRecents = (liste) => [...(liste || [])]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0) || (b.id || 0) - (a.id || 0))
        .slice(0, 6);
      logs().then(({ data }) => setRecentLogs(plusRecents(data.content)))
        .catch(() => setRecentLogs([]));
      exportLogs().then(({ data }) => setExportHistory(plusRecents(data.content)))
        .catch(() => setExportHistory([]));
    }
    // Chargement unique : les habilitations ne changent pas pendant la session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Listes de configuration mémorisées à la connexion ──────────────────
  let ps, postes, langues, objets, utilisateurs, supports, produits;
  try {
    postes       = lireListe('app-postes');
    ps           = lireListe('app-ps');
    langues      = lireListe('app-langues');
    objets       = lireListe('app-objets');
    utilisateurs = lireListe('app-users');
    supports     = lireListe('app-supports');
    produits     = lireListe('app-produits');
  } catch {
    postes = []; ps = []; langues = []; objets = [];
    utilisateurs = []; supports = []; produits = [];
  }
  // La liste mémorisée contient tous les comptes après un passage sur la page Utilisateurs, seulement les actifs après la connexion : on compte les actifs.
  const utilisateursActifs = (Array.isArray(utilisateurs) ? utilisateurs : []).filter((u) => !u.deleted);

  const allConfigItems = [
    { label: 'Langues',               route: '/configurations/langues',          data: langues,            IconComp: LanguageIcon,              color: '#FFC400' },
    { label: 'Points de services',    route: '/configurations/pointsServices',    data: ps,                 IconComp: AddBusinessIcon,           color: '#5243AA' },
    { label: 'Postes',                route: '/configurations/postes',            data: postes,             IconComp: WorkIcon,                  color: '#666666' },
    { label: 'Utilisateurs',          route: '/configurations/utilisateurs',      data: utilisateursActifs, IconComp: PersonOutlineOutlinedIcon, color: '#253858' },
    { label: 'Supports de collectes', route: '/configurations/supportsCollectes', data: supports,           IconComp: RecyclingIcon,             color: '#059db1' },
    { label: 'Objets de réclamations',route: '/configurations/objets',            data: objets,             IconComp: DataObjectIcon,            color: '#0052CC' },
    { label: 'Produits / Services',   route: '/configurations/produits',          data: produits,           IconComp: CategoryIcon,              color: '#00B8D9' },
  ];
  const pendingConfigs = allConfigItems.filter(c => c.data.length === 0);
  // Modules configurés sur 7 : on compte la liste complète des utilisateurs, comme avant
  const compte = [postes, ps, langues, objets, produits, utilisateurs, supports].filter((l) => l.length !== 0).length;

  // ── Valeurs affichées (uniquement depuis props.dashboard) ──────────────
  const dashboard = props.dashboard;
  const loading   = props.etat1 === false;
  const content   = dashboard?.claimDenunRetard ?? [];
  const agencesStats = dashboard?.agencesStats ?? [];

  const chiffres = {
    total:           dashboard?.plainteSuggest        ?? 0,
    treated:         dashboard?.totalTreat            ?? 0,
    affected:        dashboard?.totalAffected         ?? 0,
    overdue:         dashboard?.TotalclaimDenunRetard ?? 0,
    awaitingMeasure: dashboard?.claimsAwaitingMeasure ?? 0,
    claimsCount:     dashboard?.claims                ?? 0,
    denUnsCount:     dashboard?.denuns                ?? 0,
    suggestCount:    dashboard?.suggest               ?? 0,
  };

  // Un segment par statut, sur tous les dossiers du périmètre (le serveur compte réclamations, dénonciations et suggestions).
  const parStatut = dashboard?.dossiersParStatut ?? {};
  const nb = (...statuts) => statuts.reduce((s, k) => s + (parStatut[k] || 0), 0);
  const donutSegments = [
    { label: 'Traité',     value: nb('TREAT'),     color: '#3b82f6' },
    { label: 'Enregistré', value: nb('SAVED'),     color: '#8b5cf6' },
    { label: 'Affecté',    value: nb('AFFECTED'),  color: '#ef4444' },
    { label: 'Satisfait',  value: nb('SATISFIED'), color: '#10b981' },
    { label: 'Classé',     value: nb('CLASSED'),   color: '#f59e0b' },
    // Statuts affichés seulement s'il y a des dossiers, pour que la somme corresponde au total
    { label: 'Partiellement satisfait', value: nb('PARTIAL_SATISFIED'), color: '#84cc16', optionnel: true },
    { label: 'Insatisfait', value: nb('UNSATISFIED'),                  color: '#f43f5e', optionnel: true },
    { label: 'Litige',      value: nb('LITIGATION'),                   color: '#7c3aed', optionnel: true },
    { label: 'Autres',      value: Math.max(0, chiffres.total - nb('TREAT', 'AFFECTED', 'SATISFIED', 'CLASSED', 'SAVED', 'PARTIAL_SATISFIED', 'UNSATISFIED', 'LITIGATION')), color: '#94a3b8', optionnel: true },
  ].filter((s) => !s.optionnel || s.value > 0);

  // Gravité des dossiers en retard
  const parGravite = {
    mineur: content.filter(i => i.gravity === 'MINEUR').length,
    moyen:  content.filter(i => i.gravity === 'MOYEN').length,
    grave:  content.filter(i => i.gravity === 'GRAVE').length,
  };

  // Les 5 dossiers les plus en retard
  const overdueItems = [...content].sort((a, b) => (b.retardDay || 0) - (a.retardDay || 0)).slice(0, 5);

  // Un pilote qui a H12 a les deux tableaux de bord : l'opérationnel par défaut, l'informaticien dans son sous-menu.
  const vueInformaticien = hbt.includes('H12')
    && (addR !== 'PILOTE' || props.location?.pathname === '/dashboard/informaticien');

  if (vueInformaticien) {
    return (
      <VueInformaticien
        pageClass={PAGE_CLASS} page={PAGE_STYLE} primary={primary} loading={loading} dashboard={dashboard}
        compte={compte} allConfigItems={allConfigItems} pendingConfigs={pendingConfigs}
        utilisateursActifs={utilisateursActifs.length} recentLogs={recentLogs} exportHistory={exportHistory}
      />
    );
  }

  return (
    <VueOperationnelle
      pageClass={PAGE_CLASS} page={PAGE_STYLE} primary={primary} loading={loading}
      isRA={isRA} isPilote={isPilote} dashboard={dashboard}
      chiffres={chiffres} donutSegments={donutSegments} parGravite={parGravite}
      agencesStats={agencesStats} overdueItems={overdueItems}
    />
  );
};

const mapStateToProps = (state) => ({
  dashboard: state.dashboard.dashboard,
  etat1:     state.dashboard.etat1,
});

const mapDispatchToProps = (dispatch) => ({
  dashboardChanged: (d) => dispatch(dashboardChanged(d)),
  etat1Changed:     (e) => dispatch(etat1Changed(e)),
});

export default connect(mapStateToProps, mapDispatchToProps)(Dashboard);
