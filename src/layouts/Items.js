import * as React from 'react';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import List from '@mui/material/List';
import Collapse from '@mui/material/Collapse';
import ExpandMore from '@mui/icons-material/ExpandMore';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import RecyclingIcon from '@mui/icons-material/Recycling';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import DeviceThermostatIcon from '@mui/icons-material/DeviceThermostat';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import BarChartIcon from '@mui/icons-material/BarChart';
import PublicIcon from '@mui/icons-material/Public';
import StarBorder from '@mui/icons-material/StarBorder';
import PieChartIcon from '@mui/icons-material/PieChart';
import SyncIcon from '@mui/icons-material/Sync';
import { countPendingOrFailed } from '../offline/syncQueue';
import NotificationImportantIcon from '@mui/icons-material/NotificationImportant';
import { WhatsApp, Forum } from '@mui/icons-material';
import { getMessages } from '../whatgpr/api';
import SettingsIcon from '@mui/icons-material/Settings';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import WorkIcon from '@mui/icons-material/Work';
import CategoryIcon from '@mui/icons-material/Category';
import ClassIcon from '@mui/icons-material/Class';
import DataObjectIcon from '@mui/icons-material/DataObject';
import LanguageIcon from '@mui/icons-material/Language';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import SmsIcon from '@mui/icons-material/Sms';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { AddToDriveOutlined, KeyTwoTone } from '@mui/icons-material';
import GavelIcon from '@mui/icons-material/Gavel';
import NotificationAddIcon from '@mui/icons-material/NotificationAdd';
import Diversity3Icon from '@mui/icons-material/Diversity3';
import { RestoreFromTrash } from '@mui/icons-material';
import ArticleIcon from '@mui/icons-material/Article';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import QuizIcon from '@mui/icons-material/Quiz';
import LogoutIcon from '@mui/icons-material/Logout';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import ArchiveIcon from '@mui/icons-material/Archive';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import MultilineChartIcon from '@mui/icons-material/MultilineChart';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import UploadIcon from '@mui/icons-material/Upload';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import GroupIcon from '@mui/icons-material/Group';
import BusinessIcon from '@mui/icons-material/Business';
import PaletteIcon from '@mui/icons-material/Palette';
import StorefrontIcon from '@mui/icons-material/Storefront';
import TerminalIcon from '@mui/icons-material/Terminal';
import BackupIcon from '@mui/icons-material/Backup';
import SpeedIcon from '@mui/icons-material/Speed';
import HistoryIcon from '@mui/icons-material/History';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { NavLink, useLocation } from 'react-router-dom';
import { loadItemFromLocalStorage, loadItemFromSessionStorage } from '../Utils/utils';
import { slaStatus, slaCount } from '../apis/Sla/SlaApi';
import { connect } from 'react-redux';
import { authenticate } from '../redux/actions/LayoutActions';
import { useHistory } from 'react-router-dom';
import { useThemeColors, darkenColor } from '../context/ThemeColorsContext';
import { rechargerSur } from "../Utils/deconnexion";

// luminance helper - determines if the sidebar color is light or dark
const getSidebarLuminance = (hex) => {
  try {
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  } catch { return 50; }
};

// ── Purely visual sub-components ─────────────────────────────────────────────

const GroupLabel = ({ children, textColor, lineColor }) => (
  <div style={{
    padding: '10px 16px 3px',
    fontSize: '10px',
    fontWeight: 800,
    letterSpacing: '1.4px',
    color: textColor,
    textTransform: 'uppercase',
    userSelect: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  }}>
    <div style={{ flex: 1, height: 1, background: lineColor, borderRadius: 1 }} />
    <span className="menu-texte-groupe">{children}</span>
    <div style={{ flex: 1, height: 1, background: lineColor, borderRadius: 1 }} />
  </div>
);

// Rotating chevron (smooth open/close animation)
const Chevron = ({ open, color }) => (
  <ExpandMore className="menu-chevron" style={{
    color: color,
    fontSize: '16px',
    transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
    transition: 'transform 0.25s ease',
  }} />
);

// Coming-soon placeholder item (visually present but inactive)
const LockedItem = ({ icon, label, pl = 2 }) => (
  <ListItemButton
    disableRipple
    sx={{
      borderRadius: '8px', mx: 0.75, my: 0.1, pl, pr: 1.5,
      cursor: 'default', pointerEvents: 'none', opacity: 0.42,
      '& .MuiListItemText-primary': { fontSize: '13px', fontWeight: 400, color: 'white' },
      '& .MuiListItemIcon-root': { minWidth: 36 },
    }}
  >
    <ListItemIcon>{icon}</ListItemIcon>
    <ListItemText primary={label} />
    <span style={{
      fontSize: 8, padding: '2px 6px', borderRadius: 10,
      background: 'rgba(255,255,255,0.11)',
      color: 'rgba(255,255,255,0.55)',
      fontWeight: 700, letterSpacing: '0.6px',
      whiteSpace: 'nowrap', flexShrink: 0,
    }}>
      Bientôt
    </span>
  </ListItemButton>
);

// ── Main component ────────────────────────────────────────────────────────────

export const Items = (props) => {
  const { pathname } = useLocation();

  // ── Badge SLA ────────────────────────────────────────────────────────────
  const [slaOverdue, setSlaOverdue] = React.useState(
    () => Number(sessionStorage.getItem("sla-overdue") || 0)
  );
  React.useEffect(() => {
    const handler = (e) => setSlaOverdue(e.detail?.overdue ?? 0);
    window.addEventListener("sla-update", handler);
    return () => window.removeEventListener("sla-update", handler);
  }, []);

  // Le suivi des délais est-il actif ? Lu une fois par session, relu quand l'administrateur change le paramètre.
  const [slaEnabled, setSlaEnabled] = React.useState(() => sessionStorage.getItem("sla-enabled") === "1");
  React.useEffect(() => {
    let cancelled = false;
    const read = () => slaStatus()
      .then((s) => {
        if (cancelled) return;
        sessionStorage.setItem("sla-enabled", s?.enabled ? "1" : "0");
        setSlaEnabled(!!s?.enabled);
      })
      .catch(() => {});
    read();
    window.addEventListener("sla-status-changed", read);
    return () => { cancelled = true; window.removeEventListener("sla-status-changed", read); };
  }, []);

  // Badge du menu : nombre de plaintes en retard dans mon périmètre, lu sur le serveur au chargement puis
  // toutes les 5 minutes (plus seulement quand la page SLA est ouverte).
  React.useEffect(() => {
    if (!slaEnabled) return undefined;
    let cancelled = false;
    const refresh = () => slaCount("DEPASSE")
      .then((r) => {
        if (cancelled) return;
        const n = r?.count ?? 0;
        sessionStorage.setItem("sla-overdue", n);
        setSlaOverdue(n);
      })
      .catch(() => {});
    refresh();
    const id = setInterval(refresh, 5 * 60 * 1000);
    return () => { cancelled = true; clearInterval(id); };
  }, [slaEnabled]);

  // ── Badge Synchronisation (éléments offline en attente/échec) ───────────
  const [pendingSyncCount, setPendingSyncCount] = React.useState(0);
  React.useEffect(() => {
    let cancelled = false;
    const refreshCount = () => {
      countPendingOrFailed().then((count) => {
        if (!cancelled) setPendingSyncCount(count);
      });
    };
    refreshCount();
    const interval = setInterval(refreshCount, 5000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  // ── Collapse state ───────────────────────────────────────────────────────
  const backupPaths = ['/configurations/exportations', '/configurations/logs', '/configurations/sla'];
  const inBackup = (p) => backupPaths.some(bp => p.startsWith(bp));

  const [openDashboard, setOpenDashboard] = React.useState(true);
  const [open, setOpen] = React.useState(() => pathname.startsWith('/reclamations'));
  const [open1, setOpen1] = React.useState(() => pathname.startsWith('/denonciations'));
  const [open2, setOpen2] = React.useState(() => pathname.startsWith('/suggestions'));
  const [open3, setOpen3] = React.useState(() => pathname.startsWith('/rapports'));
  const [open4, setOpen4] = React.useState(() => pathname.startsWith('/configurations'));
  const [open5, setOpen5] = React.useState(() => pathname.startsWith('/alertes'));
  const [open6, setOpen6] = React.useState(() => pathname.startsWith('/ressources'));
  const [open7, setOpen7] = React.useState(() => inBackup(pathname));

  // Ouvre automatiquement la section de la page courante à chaque navigation
  React.useEffect(() => {
    if (pathname.startsWith('/reclamations')) setOpen(true);
    if (pathname.startsWith('/denonciations')) setOpen1(true);
    if (pathname.startsWith('/suggestions')) setOpen2(true);
    if (pathname.startsWith('/rapports')) setOpen3(true);
    if (pathname.startsWith('/configurations')) setOpen4(true);
    if (pathname.startsWith('/alertes')) setOpen5(true);
    if (pathname.startsWith('/ressources')) setOpen6(true);
    if (inBackup(pathname)) setOpen7(true);
  }, [pathname]);

  const handleClick = () => setOpen(v => !v);
  const handleClick1 = () => setOpen1(v => !v);
  const handleClick2 = () => setOpen2(v => !v);
  const handleClick3 = () => setOpen3(v => !v);
  const handleClick4 = () => setOpen4(v => !v);
  const handleClick5 = () => setOpen5(v => !v);
  const handleClick6 = () => setOpen6(v => !v);
  const handleClick7 = () => setOpen7(v => !v);

  // ── Auth / user (preserved exactly) ─────────────────────────────────────
  const history = useHistory();
  const logOut = (e) => {
    e.preventDefault();
    sessionStorage.clear();
    // Le jeton gardé dans le navigateur ne doit pas survivre à la déconnexion.
    localStorage.removeItem("token");
    // Rechargement complet sur la connexion : vide les données gardées en mémoire (sinon le compte suivant voyait
    // un instant celles du précédent), sans afficher le formulaire avant le rechargement (il se vidait pendant la saisie).
    rechargerSur("/login");
  };

  let mode = loadItemFromLocalStorage('app-mode') !== undefined
    ? loadItemFromLocalStorage('app-mode')
    : undefined;
  let user = loadItemFromSessionStorage('app-user') !== undefined
    ? loadItemFromSessionStorage('app-user')
    : undefined;
  let hbt = (user.posteDto.habilitations).split(',');
  let addR = user.additionalRole;

  // ── Styling helpers ──────────────────────────────────────────────────────
  const isActive = (path) =>
    pathname === path || pathname.startsWith(path + '/');

  // Dynamic colors - adapt to the sidebar color chosen by the user
  const { colors } = useThemeColors();
  const sidebarLum = getSidebarLuminance(colors.sidebarColor || '#005081');
  const isDark = sidebarLum < 128;

  const textMain = isDark ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.87)';
  const textSub = isDark ? 'rgba(255,255,255,0.90)' : 'rgba(0,0,0,0.80)';
  const textLabel = isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.45)';
  const lineColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)';
  const chevronColor = isDark ? 'rgba(255,255,255,0.60)' : 'rgba(0,0,0,0.40)';
  const iconInactive = isDark ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.60)';
  const hoverBg = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.07)';
  // Sous-menus inactifs : fond transparent, seul le hover est visible
  const subItemBg = 'transparent';
  const subHoverBg = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.07)';

  const link = { color: 'inherit', textDecoration: 'none' };

  // Couleur du texte actif sur la pill blanche - assombrie selon luminance du sidebar
  // sidebar sombre → légère darken suffit ; sidebar clair → darken plus fort pour contraste sur blanc
  const activeColor = darkenColor(colors.sidebarColor || '#005081', isDark ? 0.06 : 0.28);

  // Icon colors: active icons use activeColor (on white pill background)
  const col = (active) => ({
    color: active ? activeColor : iconInactive,
    fontSize: '18px',
    transition: 'color 0.2s',
  });

  // Top-level leaf item - active = floating white pill with soft shadow
  const iSx = (path, pl = 2, forceActive = false) => {
    const active = isActive(path) || forceActive;
    return {
      borderRadius: '12px',
      mx: 0.75,
      my: 0.25,
      pl: active ? pl + 0.75 : pl,
      pr: active ? 2.25 : 1.5,
      minHeight: 38,
      transition: 'all 0.2s ease',
      backgroundColor: active ? '#fff' : 'transparent',
      boxShadow: active ? '0 4px 14px rgba(0,0,0,0.18)' : 'none',
      transform: active ? 'translateX(2px)' : 'none',
      '&:hover': { backgroundColor: active ? '#fff' : hoverBg },
      '& .MuiListItemText-primary': {
        fontSize: '14.5px',
        fontWeight: active ? 800 : 400,
        color: active ? activeColor : textMain,
        letterSpacing: active ? '-0.01em' : 'normal',
      },
      '& .MuiListItemIcon-root': { minWidth: 34 },
    };
  };

  // Collapsible section header - same floating white pill as top-level leaves
  const hSx = (basePath, pl = 2, forceActive = false) => {
    const active = isActive(basePath) || forceActive;
    return {
      borderRadius: '12px',
      mx: 0.75,
      my: 0.25,
      pl: active ? pl + 0.75 : pl,
      pr: active ? 2.25 : 1.5,
      minHeight: 38,
      transition: 'all 0.2s ease',
      backgroundColor: active ? '#fff' : 'transparent',
      boxShadow: active ? '0 4px 14px rgba(0,0,0,0.18)' : 'none',
      transform: active ? 'translateX(2px)' : 'none',
      '&:hover': { backgroundColor: active ? '#fff' : hoverBg },
      '& .MuiListItemText-primary': {
        fontSize: '14.5px',
        fontWeight: active ? 800 : 400,
        color: active ? activeColor : textMain,
        letterSpacing: active ? '-0.01em' : 'normal',
      },
      '& .MuiListItemIcon-root': { minWidth: 34 },
    };
  };

  // Sub-item leaf - tinted background to distinguish from parent items
  const sSx = (path) => {
    const active = isActive(path);
    return {
      borderRadius: '10px',
      mx: 0.75,
      my: 0.1,
      ml: 2.25,
      pl: active ? 2.25 : 1.5,
      pr: active ? 2.25 : 1.5,
      minHeight: 36,
      py: 0.75,
      position: 'relative',
      alignItems: 'flex-start',
      transition: 'all 0.2s ease',
      backgroundColor: active ? (isDark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.13)') : subItemBg,
      boxShadow: active ? '0 2px 8px rgba(0,0,0,0.12)' : 'none',
      '&:hover': { backgroundColor: active ? (isDark ? 'rgba(255,255,255,0.26)' : 'rgba(0,0,0,0.17)') : subHoverBg },
      '&::before': {
        content: '""',
        position: 'absolute',
        left: -10,
        top: 0,
        bottom: 0,
        width: '3px',
        background: active ? activeColor : lineColor,
        borderRadius: '2px',
      },
      '& .MuiListItemText-primary': {
        fontSize: '13px',
        fontWeight: active ? 800 : 500,
        color: textSub,
        letterSpacing: active ? '-0.01em' : 'normal',
        whiteSpace: 'normal',
        lineHeight: 1.35,
      },
      '& .MuiListItemIcon-root': { minWidth: 30, alignSelf: 'flex-start', paddingTop: '2px' },
    };
  };

  const si = (Icon, active) => (
    <Icon sx={{ fontSize: 17, color: iconInactive }} />
  );

  // ── Visibility flags (same conditions as original) ───────────────────────
  const showDashboard = mode === 1;
  const showReclamations = hbt.some(i => ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8', 'H9', 'H10', 'H14'].includes(i));
  const showDenonciations = hbt.some(i => ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8', 'H9', 'H10', 'H14'].includes(i));
  // Synchronisation : seules les personnes qui enregistrent des plaintes créent des éléments hors connexion
  const showSync = hbt.includes('H1') && mode === 1;
  // Suivi des délais : ceux qui voient les plaintes, plus Pilote et DE (pas un administrateur sans droit sur les plaintes),
  // plus les profils Rapports (H11) qui y trouvent l'onglet Indicateurs
  const showSla = mode === 1 && slaEnabled && (showReclamations || addR === 'PILOTE' || addR === 'DE' || hbt.includes('H11'));
  const showSuggestions = hbt.some(i => ['H1', 'H7', 'H8', 'H9', 'H10', 'H14'].includes(i));
  const showRapports = hbt.includes('H11') && mode === 1;
  const showAlertes = (hbt.includes('H13') || addR === 'PILOTE' || addR === 'DE') && mode === 1;
  const showWhatsapp = (addR === 'PILOTE' || addR === 'DE') && mode === 1;
  const showConfigs = hbt.includes('H12') && mode === 1;

  const hasGestion = showReclamations || showDenonciations || showSuggestions;
  const hasAnalyse = showRapports || showAlertes;
  const hasAdmin = showWhatsapp || showConfigs;

  // Nombre de conversations WhatsApp avec au moins un message non lu - affiché en badge
  // sur "Plaintes WhatsApp" pour signaler qu'il y a des échanges à traiter sans avoir à
  // ouvrir la page. Seuls PILOTE/DE voient ce menu, donc on n'appelle l'API que pour eux.
  const [waUnreadCount, setWaUnreadCount] = React.useState(0);

  React.useEffect(() => {
    if (!showWhatsapp) return;
    let cancelled = false;
    const loadUnreadCount = async () => {
      try {
        const data = await getMessages("all");
        const list = Array.isArray(data) ? data : (data?.content ?? []);
        const byPhone = {};
        list.forEach((m) => {
          if (!byPhone[m.from_number]) byPhone[m.from_number] = 0;
          if (!m.read && !m.converted && m.status !== "converted") byPhone[m.from_number] += 1;
        });
        const unreadConversations = Object.values(byPhone).filter((n) => n > 0).length;
        if (!cancelled) setWaUnreadCount(unreadConversations);
      } catch (err) {
        // Silencieux : un badge qui ne se met pas à jour n'est pas critique.
      }
    };
    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 30000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [showWhatsapp]);

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <React.Fragment>

      {/* ── Dashboard ── */}
      {showDashboard && (addR === 'PILOTE' && hbt.includes('H12') ? (
        <>
          <ListItemButton onClick={() => setOpenDashboard(!openDashboard)} sx={hSx('/dashboard')}>
            <ListItemIcon><DashboardIcon style={col(isActive('/dashboard'))} /></ListItemIcon>
            <ListItemText primary="Dashboard" />
            <Chevron open={openDashboard} color={chevronColor} />
          </ListItemButton>
          <Collapse in={openDashboard} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              <NavLink to="/dashboard" style={link}>
                <ListItemButton sx={sSx(isActive('/dashboard/informaticien') ? '/aucun' : '/dashboard')} className="lib">
                  <ListItemIcon>{si(DashboardIcon, !isActive('/dashboard/informaticien') && isActive('/dashboard'))}</ListItemIcon>
                  <ListItemText primary="Opérationnel" />
                </ListItemButton>
              </NavLink>
              <NavLink to="/dashboard/informaticien" style={link}>
                <ListItemButton sx={sSx('/dashboard/informaticien')} className="lib">
                  <ListItemIcon>{si(DashboardIcon, isActive('/dashboard/informaticien'))}</ListItemIcon>
                  <ListItemText primary="Informaticien" />
                </ListItemButton>
              </NavLink>
            </List>
          </Collapse>
        </>
      ) : (
        <NavLink to="/dashboard" style={link}>
          <ListItemButton sx={iSx('/dashboard')} className="lib">
            <ListItemIcon><DashboardIcon style={col(isActive('/dashboard'))} /></ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>
        </NavLink>
      ))}

      {/* ── Suivi des délais (SLA) : ceux qui voient les plaintes, dans leur périmètre ── */}
      {showSla && (
        <NavLink to="/sla" style={link}>
          <ListItemButton sx={iSx('/sla')} className="lib">
            <ListItemIcon><SpeedIcon style={col(isActive('/sla'))} /></ListItemIcon>
            <ListItemText primary="Suivi des délais" />
            {slaOverdue > 0 && (
              <span style={{
                fontSize: 10, fontWeight: 800, color: '#fff',
                background: '#DC2626', padding: '1px 7px',
                borderRadius: 99, minWidth: 18, textAlign: 'center',
                flexShrink: 0, lineHeight: 1.6,
              }}>
                {slaOverdue > 99 ? "99+" : slaOverdue}
              </span>
            )}
          </ListItemButton>
        </NavLink>
      )}

      {/* ══ GESTION ══════════════════════════════════════════════════════════ */}
      {hasGestion && <GroupLabel textColor={textLabel} lineColor={lineColor}>Gestion</GroupLabel>}

      {/* Réclamations */}
      {showReclamations && (
        <>
          <ListItemButton onClick={handleClick} sx={hSx('/reclamations', 2, open)}>
            <ListItemIcon><InboxIcon style={col(isActive('/reclamations'))} /></ListItemIcon>
            <ListItemText primary="Réclamations" />
            <Chevron open={open} color={chevronColor} />
          </ListItemButton>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>

              {hbt.includes('H1') && (
                <NavLink to="/reclamations/enregistrement" activeClassName="hero" style={link}>
                  <ListItemButton sx={sSx('/reclamations/enregistrement')} className="lib">
                    <ListItemIcon>{si(NoteAddIcon, isActive('/reclamations/enregistrement'))}</ListItemIcon>
                    <ListItemText primary="Enregistrement" />
                  </ListItemButton>
                </NavLink>
              )}

              {(hbt.some(i => ['H2', 'H3', 'H4', 'H6'].includes(i)) || addR === 'PILOTE' || addR === 'DE') && mode === 1 && (
                <NavLink to="/reclamations/traitement/all" activeClassName="hero" style={link}>
                  <ListItemButton sx={sSx('/reclamations/traitement')} className="lib">
                    <ListItemIcon>{si(BuildCircleIcon, isActive('/reclamations/traitement'))}</ListItemIcon>
                    <ListItemText primary="Traitement" />
                  </ListItemButton>
                </NavLink>
              )}

              {(hbt.includes('H5') || addR === 'PILOTE' || addR === 'DE' || user?.ra === true) && mode === 1 && (
                <NavLink to="/reclamations/mesure/all" activeClassName="hero" style={link}>
                  <ListItemButton sx={sSx('/reclamations/mesure')} className="lib">
                    <ListItemIcon>{si(SentimentSatisfiedAltIcon, isActive('/reclamations/mesure'))}</ListItemIcon>
                    <ListItemText primary="Mesure de satisfaction" />
                  </ListItemButton>
                </NavLink>
              )}

              {(hbt.includes('H5') || addR === 'PILOTE' || addR === 'DE') && mode === 1 && (
                <NavLink to="/reclamations/assurance/all" activeClassName="hero" style={link}>
                  <ListItemButton sx={sSx('/reclamations/assurance')} className="lib">
                    <ListItemIcon>{si(TaskAltIcon, isActive('/reclamations/assurance'))}</ListItemIcon>
                    <ListItemText primary="Assurance Satisfaction" />
                  </ListItemButton>
                </NavLink>
              )}

              <NavLink to="/reclamations/liste/all" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/reclamations/liste')} className="lib">
                  <ListItemIcon>{si(FormatListBulletedIcon, isActive('/reclamations/liste'))}</ListItemIcon>
                  <ListItemText primary="Liste des réclamations" />
                </ListItemButton>
              </NavLink>

              {(hbt.includes('H5') || addR === 'PILOTE' || addR === 'DE') && mode === 1 && (
                <NavLink to="/reclamations/classees/all" activeClassName="hero" style={link}>
                  <ListItemButton sx={sSx('/reclamations/classees')} className="lib">
                    <ListItemIcon>{si(ArchiveIcon, isActive('/reclamations/classees'))}</ListItemIcon>
                    <ListItemText primary="Classées" />
                  </ListItemButton>
                </NavLink>
              )}

            </List>
          </Collapse>
        </>
      )}

      {/* Dénonciations */}
      {showDenonciations && (
        <>
          <ListItemButton onClick={handleClick1} sx={hSx('/denonciations')}>
            <ListItemIcon><ReportProblemIcon style={col(isActive('/denonciations'))} /></ListItemIcon>
            <ListItemText primary="Dénonciations" />
            <Chevron open={open1} color={chevronColor} />
          </ListItemButton>
          <Collapse in={open1} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>

              {hbt.includes('H1') && (
                <NavLink to="/denonciations/enregistrement" activeClassName="hero" style={link}>
                  <ListItemButton sx={sSx('/denonciations/enregistrement')} className="lib">
                    <ListItemIcon>{si(NoteAddIcon, isActive('/denonciations/enregistrement'))}</ListItemIcon>
                    <ListItemText primary="Enregistrement" />
                  </ListItemButton>
                </NavLink>
              )}

              {(hbt.some(i => ['H2', 'H3', 'H4', 'H6'].includes(i)) || addR === 'PILOTE' || addR === 'DE') && mode === 1 && (
                <NavLink to="/denonciations/traitement/all" activeClassName="hero" style={link}>
                  <ListItemButton sx={sSx('/denonciations/traitement')} className="lib">
                    <ListItemIcon>{si(BuildCircleIcon, isActive('/denonciations/traitement'))}</ListItemIcon>
                    <ListItemText primary="Traitement" />
                  </ListItemButton>
                </NavLink>
              )}

              <NavLink to="/denonciations/liste/all" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/denonciations/liste')} className="lib">
                  <ListItemIcon>{si(FormatListBulletedIcon, isActive('/denonciations/liste'))}</ListItemIcon>
                  <ListItemText primary="Liste des dénonciations" />
                </ListItemButton>
              </NavLink>

            </List>
          </Collapse>
        </>
      )}

      {/* Suggestions */}
      {showSuggestions && (
        <>
          <ListItemButton onClick={handleClick2} sx={hSx('/suggestions')}>
            <ListItemIcon><TipsAndUpdatesIcon style={col(isActive('/suggestions'))} /></ListItemIcon>
            <ListItemText primary="Suggestions" />
            <Chevron open={open2} color={chevronColor} />
          </ListItemButton>
          <Collapse in={open2} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>

              {hbt.includes('H1') && (
                <NavLink to="/suggestions/enregistrement" activeClassName="hero" style={link}>
                  <ListItemButton sx={sSx('/suggestions/enregistrement')} className="lib">
                    <ListItemIcon>{si(NoteAddIcon, isActive('/suggestions/enregistrement'))}</ListItemIcon>
                    <ListItemText primary="Enregistrement" />
                  </ListItemButton>
                </NavLink>
              )}

              {(addR === 'PILOTE' || addR === 'DE') && mode === 1 && (
                <NavLink to="/suggestions/traitement/all" activeClassName="hero" style={link}>
                  <ListItemButton sx={sSx('/suggestions/traitement')} className="lib">
                    <ListItemIcon>{si(BuildCircleIcon, isActive('/suggestions/traitement'))}</ListItemIcon>
                    <ListItemText primary="Traitement" />
                  </ListItemButton>
                </NavLink>
              )}

              <NavLink to="/suggestions/liste/all" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/suggestions/liste')} className="lib">
                  <ListItemIcon>{si(FormatListBulletedIcon, isActive('/suggestions/liste'))}</ListItemIcon>
                  <ListItemText primary="Liste des suggestions" />
                </ListItemButton>
              </NavLink>

            </List>
          </Collapse>
        </>
      )}

      {/* ══ ANALYSE ══════════════════════════════════════════════════════════ */}
      {hasAnalyse && <GroupLabel textColor={textLabel} lineColor={lineColor}>Analyse</GroupLabel>}

      {/* Rapports */}
      {showRapports && (
        <>
          <ListItemButton onClick={handleClick3} sx={hSx('/rapports')}>
            <ListItemIcon><BarChartIcon style={col(isActive('/rapports'))} /></ListItemIcon>
            <ListItemText primary="Rapports" />
            <Chevron open={open3} color={chevronColor} />
          </ListItemButton>
          <Collapse in={open3} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>

              <NavLink to="/rapports/global" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/rapports/global')} className="lib">
                  <ListItemIcon>{si(PieChartIcon, isActive('/rapports/global'))}</ListItemIcon>
                  <ListItemText primary="Global" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/rapports/bceao" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/rapports/bceao')} className="lib">
                  <ListItemIcon>{si(AccountBalanceIcon, isActive('/rapports/bceao'))}</ListItemIcon>
                  <ListItemText primary="Commission Bancaire" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/rapports/ia" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/rapports/ia')} className="lib">
                  <ListItemIcon>{si(AutoAwesomeIcon, isActive('/rapports/ia'))}</ListItemIcon>
                  <ListItemText primary="Reporting IA" />
                </ListItemButton>
              </NavLink>

              {/* <NavLink to="/rapports/superset" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/rapports/superset')} className="lib">
                  <ListItemIcon>{si(MultilineChartIcon, isActive('/rapports/superset'))}</ListItemIcon>
                  <ListItemText primary="Superset" />
                </ListItemButton>
              </NavLink> */}

            </List>
          </Collapse>
        </>
      )}

      {/* Alertes */}
      {showAlertes && (
        <>
          <ListItemButton onClick={handleClick5} sx={hSx('/alertes')}>
            <ListItemIcon><NotificationImportantIcon style={col(isActive('/alertes'))} /></ListItemIcon>
            <ListItemText primary="Alertes" />
            <Chevron open={open5} color={chevronColor} />
          </ListItemButton>
          <Collapse in={open5} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>

              <NavLink to="/alertes/reclamations" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/alertes/reclamations')} className="lib">
                  <ListItemIcon>{si(NotificationImportantIcon, isActive('/alertes/reclamations'))}</ListItemIcon>
                  <ListItemText primary="Réclamations" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/alertes/denonciations" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/alertes/denonciations')} className="lib">
                  <ListItemIcon>{si(NotificationAddIcon, isActive('/alertes/denonciations'))}</ListItemIcon>
                  <ListItemText primary="Dénonciations" />
                </ListItemButton>
              </NavLink>

            </List>
          </Collapse>
        </>
      )}

      {/* ══ ADMINISTRATION ═══════════════════════════════════════════════════ */}
      {hasAdmin && <GroupLabel textColor={textLabel} lineColor={lineColor}>Administration</GroupLabel>}

      {/* WhatGPR */}
      {showWhatsapp && (
        <NavLink exact to="/whatgpr" style={link}>
          <ListItemButton sx={{ ...iSx('/whatgpr'), display: 'flex', alignItems: 'center' }} className="lib">
            <ListItemIcon><Forum style={col(isActive('/whatgpr'))} /></ListItemIcon>
            <ListItemText primary="Plaintes WhatsApp" />
            {waUnreadCount > 0 && (
              <span
                style={{
                  background: '#fff',
                  color: '#1e2188',
                  borderRadius: 9,
                  padding: '2px 8px',
                  fontSize: 12,
                  lineHeight: '16px',
                  fontWeight: 700,
                  marginLeft: 8,
                  flexShrink: 0,
                  alignSelf: 'center',
                  display: 'inline-block',
                  height: 'fit-content',
                }}
              >
                {waUnreadCount > 99 ? '99+' : waUnreadCount}
              </span>
            )}
          </ListItemButton>
        </NavLink>
      )}

      {/* Configurations */}
      {showConfigs && (
        <>
          <ListItemButton onClick={handleClick4} sx={hSx('/configurations')}>
            <ListItemIcon><SettingsIcon style={col(isActive('/configurations'))} /></ListItemIcon>
            <ListItemText primary="Configurations" />
            <Chevron open={open4} color={chevronColor} />
          </ListItemButton>
          <Collapse in={open4} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>

              <NavLink to="/configurations/institution" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/institution')} className="lib">
                  <ListItemIcon>{si(BusinessIcon, isActive('/configurations/institution'))}</ListItemIcon>
                  <ListItemText primary="Institution" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/apparence" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/apparence')} className="lib">
                  <ListItemIcon>{si(PaletteIcon, isActive('/configurations/apparence'))}</ListItemIcon>
                  <ListItemText primary="Apparence" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/pointsServices" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/pointsServices')} className="lib">
                  <ListItemIcon>{si(StorefrontIcon, isActive('/configurations/pointsServices'))}</ListItemIcon>
                  <ListItemText primary="Points de services" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/postes" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/postes')} className="lib">
                  <ListItemIcon>{si(WorkIcon, isActive('/configurations/postes'))}</ListItemIcon>
                  <ListItemText primary="Postes" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/produits" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/produits')} className="lib">
                  <ListItemIcon>{si(CategoryIcon, isActive('/configurations/produits'))}</ListItemIcon>
                  <ListItemText primary="Produits / Services" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/categories" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/categories')} className="lib">
                  <ListItemIcon>{si(ClassIcon, isActive('/configurations/categories'))}</ListItemIcon>
                  <ListItemText primary="Catégories" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/objets" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/objets')} className="lib">
                  <ListItemIcon>{si(DataObjectIcon, isActive('/configurations/objets'))}</ListItemIcon>
                  <ListItemText primary="Objets" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/solutions" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/solutions')} className="lib">
                  <ListItemIcon>{si(LightbulbIcon, isActive('/configurations/solutions'))}</ListItemIcon>
                  <ListItemText primary="Solutions" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/langues" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/langues')} className="lib">
                  <ListItemIcon>{si(LanguageIcon, isActive('/configurations/langues'))}</ListItemIcon>
                  <ListItemText primary="Langues" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/supportsCollectes" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/supportsCollectes')} className="lib">
                  <ListItemIcon>{si(UploadIcon, isActive('/configurations/supportsCollectes'))}</ListItemIcon>
                  <ListItemText primary="Modalités de dépôt" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/utilisateurs" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/utilisateurs')} className="lib">
                  <ListItemIcon>{si(GroupIcon, isActive('/configurations/utilisateurs'))}</ListItemIcon>
                  <ListItemText primary="Compte Utilisateurs" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/email" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/email')} className="lib">
                  <ListItemIcon>{si(EmailIcon, isActive('/configurations/email'))}</ListItemIcon>
                  <ListItemText primary="Email" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/sms" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/sms')} className="lib">
                  <ListItemIcon>{si(SmsIcon, isActive('/configurations/sms'))}</ListItemIcon>
                  <ListItemText primary="SMS" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/sms-logs" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/sms-logs')} className="lib">
                  <ListItemIcon>{si(HistoryIcon, isActive('/configurations/sms-logs'))}</ListItemIcon>
                  <ListItemText primary="Archive des envois" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/scheduled-reports" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/scheduled-reports')} className="lib">
                  <ListItemIcon>{si(AccessTimeIcon, isActive('/configurations/scheduled-reports'))}</ListItemIcon>
                  <ListItemText primary="Fréquences alertes" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/apikey" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/apikey')} className="lib">
                  <ListItemIcon>{si(KeyTwoTone, isActive('/configurations/apikey'))}</ListItemIcon>
                  <ListItemText primary="API" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/recoursExternes" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/recoursExternes')} className="lib">
                  <ListItemIcon>{si(GavelIcon, isActive('/configurations/recoursExternes'))}</ListItemIcon>
                  <ListItemText primary="Recours Externes" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/notifications" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/notifications')} className="lib">
                  <ListItemIcon>{si(NotificationAddIcon, isActive('/configurations/notifications'))}</ListItemIcon>
                  <ListItemText primary="Notifications" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/corbeille" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/corbeille')} className="lib">
                  <ListItemIcon>{si(RestoreFromTrash, isActive('/configurations/corbeille'))}</ListItemIcon>
                  <ListItemText primary="RSD supprimées" />
                </ListItemButton>
              </NavLink>

            </List>
          </Collapse>
        </>
      )}

      {/* Ressources */}
      {showConfigs && (
        <>
          <ListItemButton onClick={handleClick6} sx={hSx('/ressources', 2, open6)}>
            <ListItemIcon><ArticleIcon style={col(isActive('/ressources'))} /></ListItemIcon>
            <ListItemText primary="Ressources" />
            <Chevron open={open6} color={chevronColor} />
          </ListItemButton>
          <Collapse in={open6} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              <NavLink to="/ressources/documents" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/ressources/documents')} className="lib">
                  <ListItemIcon>{si(MenuBookIcon, isActive('/ressources/documents'))}</ListItemIcon>
                  <ListItemText primary="Documents" />
                </ListItemButton>
              </NavLink>
              <NavLink to="/ressources/faq" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/ressources/faq')} className="lib">
                  <ListItemIcon>{si(QuizIcon, isActive('/ressources/faq'))}</ListItemIcon>
                  <ListItemText primary="FAQ" />
                </ListItemButton>
              </NavLink>
            </List>
          </Collapse>
        </>
      )}

      {/* Backup surveillance */}
      {showConfigs && (
        <>
          <ListItemButton onClick={handleClick7} sx={hSx('/sauvegarde')}>
            <ListItemIcon><BackupIcon style={col(isActive('/sauvegarde'))} /></ListItemIcon>
            <ListItemText primary="Backup et surveillance" />
            <Chevron open={open7} color={chevronColor} />
          </ListItemButton>
          <Collapse in={open7} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>

              <NavLink to="/configurations/exportations" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/exportations')} className="lib">
                  <ListItemIcon>{si(FileDownloadIcon, isActive('/configurations/exportations'))}</ListItemIcon>
                  <ListItemText primary="Exportation" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/logs" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/logs')} className="lib">
                  <ListItemIcon>{si(TerminalIcon, isActive('/configurations/logs'))}</ListItemIcon>
                  <ListItemText primary="Log Système" />
                </ListItemButton>
              </NavLink>

              <NavLink to="/configurations/sla" activeClassName="hero" style={link}>
                <ListItemButton sx={sSx('/configurations/sla')} className="lib">
                  <ListItemIcon>{si(SpeedIcon, isActive('/configurations/sla'))}</ListItemIcon>
                  <ListItemText primary="Délais (SLA)" />
                  {slaOverdue > 0 && (
                    <span style={{
                      fontSize: 10, fontWeight: 800, color: '#fff',
                      background: '#DC2626', padding: '1px 7px',
                      borderRadius: 99, minWidth: 18, textAlign: 'center',
                      flexShrink: 0, lineHeight: 1.6,
                    }}>
                      {slaOverdue > 99 ? "99+" : slaOverdue}
                    </span>
                  )}
                </ListItemButton>
              </NavLink>

            </List>
          </Collapse>
        </>
      )}

      {/* Synchronisation — visible en mode Online pour ceux qui enregistrent (on ne peut de
          toute façon rien synchroniser sans serveur joignable ; masqué en
          Offline comme le reste des menus qui n'y ont pas leur place). */}
      {showSync && (
      <NavLink to="/synchronisation" style={link}>
        <ListItemButton sx={iSx('/synchronisation')} className="lib">
          <ListItemIcon>{si(SyncIcon, isActive('/synchronisation'))}</ListItemIcon>
          <ListItemText primary="Synchronisation" />
          {pendingSyncCount > 0 && (
            <span style={{
              fontSize: 10, fontWeight: 800, color: '#fff',
              background: '#DC2626', padding: '1px 7px',
              borderRadius: 99, minWidth: 18, textAlign: 'center',
              flexShrink: 0, lineHeight: 1.6,
            }}>
              {pendingSyncCount > 99 ? "99+" : pendingSyncCount}
            </span>
          )}
        </ListItemButton>
      </NavLink>
      )}

      {/* ══ AIDE ═════════════════════════════════════════════════════════════ */}
      <GroupLabel textColor={textLabel} lineColor={lineColor}>Aide</GroupLabel>

      <NavLink to="/help" style={link}>
        <ListItemButton sx={iSx('/help')} className="lib">
          <ListItemIcon><QuizIcon style={col(isActive('/help'))} /></ListItemIcon>
          <ListItemText primary="Ressources" />
        </ListItemButton>
      </NavLink>

    </React.Fragment>
  );
};

const mapStateToProps = (state) => ({
  isAuthenticated: state.layout.isAuthenticated,
  isLoading: state.layout.isLoading,
});

const mapDispatchToProps = (dispatch) => ({
  authenticate: () => dispatch(authenticate()),
});

export default connect(mapStateToProps, mapDispatchToProps)(Items);
