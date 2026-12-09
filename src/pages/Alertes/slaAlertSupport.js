import React from "react";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AssignmentIcon from "@mui/icons-material/Assignment";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import SpeedIcon from "@mui/icons-material/Speed";
import { slaStatus, slaItems, OWNER_LEVELS, formatDateTime } from "../../apis/Sla/SlaApi";
import SlaBadge from "../../components/shared/SlaBadge";

// Quand le suivi des délais (SLA) est actif, les pages Alertes lisent les mêmes données que l'écran « Suivi » :
// plaintes en retard et à risque, avec échéance, responsable et niveau de remontée, calculés par le serveur.
// Sans SLA, les pages gardent leur fonctionnement d'avant (ces fonctions ne sont pas utilisées).

// Renvoie null si le SLA n'est pas actif (la page garde alors son ancien chargement).
export const loadSlaAlertRows = async (type) => {
  const status = await slaStatus().catch(() => null);
  if (!status?.enabled) return null;
  const [late, risk] = await Promise.all([
    slaItems({ type, state: "DEPASSE", page: 0, size: 200 }),
    slaItems({ type, state: "A_RISQUE", page: 0, size: 200 }),
  ]);
  const toRow = (item) => ({
    claimId: item.claimId,
    claimCode: item.code,
    claimCodeClient: item.codeClient || item.code,
    claimClient: null, // le suivi n'expose jamais l'identité du client
    objetLibelle: item.objetLibelle,
    servicePointLibelle: item.servicePointLibelle,
    status: item.status,
    receiptDateTime: item.receiptDateTime,
    declenchedDate: item.sla?.dueAt,
    sla: item.sla,
    slaState: item.sla?.state,
  });
  return [...(late?.items || []), ...(risk?.items || [])].map(toRow);
};

export const SLA_ALERT_KPI = (withMeasure) => [
  { key: "total", label: "En retard ou à risque", icon: SpeedIcon, iconBg: "#FEE2E2", iconColor: "#B91C1C", borderColor: "#EF4444", filter: () => true },
  { key: "late", label: "En retard", icon: WarningAmberIcon, iconBg: "#FEE2E2", iconColor: "#B91C1C", borderColor: "#EF4444", filter: (c) => c.slaState === "DEPASSE" },
  { key: "risk", label: "À risque", icon: AssignmentIcon, iconBg: "#FEF3C7", iconColor: "#92400E", borderColor: "#F59E0B", filter: (c) => c.slaState === "A_RISQUE" },
  ...(withMeasure
    ? [{ key: "toMeasure", label: "En attente mesure satisfaction", icon: HourglassEmptyIcon, iconBg: "#EFF6FF", iconColor: "#1D4ED8", borderColor: "#3B82F6", filter: (c) => c.status === "TREAT" }]
    : []),
];

export const SLA_ALERT_CHIPS = (withMeasure) => [
  { value: "ALL", label: "Tous", filter: () => true },
  { value: "LATE", label: "En retard", filter: (c) => c.slaState === "DEPASSE" },
  { value: "RISK", label: "À risque", filter: (c) => c.slaState === "A_RISQUE" },
  ...(withMeasure ? [{ value: "TO_MEASURE", label: "En attente de mesure", filter: (c) => c.status === "TREAT" }] : []),
];

// Petits écrans : des colonnes sont masquées (masquerSous) et leur contenu est recopié dans une autre colonne
// (classes « hidden tablette:block » ou « hidden telephone:block » : invisible sur ordinateur). Classes écrites en entier pour Tailwind.
const EN_PLUS = { fontSize: "0.75rem", color: "#64748B", marginTop: 3, lineHeight: 1.35 };
const SOUS_900 = "hidden tablette:block";
const SOUS_600 = "hidden telephone:block";

const codeDossier = (item) => (
  <span style={{ fontWeight: 700, fontSize: "0.82rem", color: "var(--gpr-primary, #005081)", fontFamily: "monospace" }}>{item.claimCodeClient || "-"}</span>
);

const lienAction = (item, openUrl, actionLabel) => (
  <span onClick={(e) => { e.stopPropagation(); openUrl(item); }}
    style={{ fontSize: "0.80rem", color: "var(--gpr-primary, #005081)", fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}>
    {actionLabel(item)}
  </span>
);

const remontee = <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 700, color: "#7C3AED", background: "#F5F3FF", padding: "1px 7px", borderRadius: 10 }}>Remontée</span>;
const nonAffectee = <em style={{ color: "#94A3B8" }}>Non affectée</em>;

// « Responsable · niveau » : recopié sous l'objet (≤ 900 px) puis sous le délai (≤ 600 px)
const responsableEtNiveau = (item) => (
  <>
    {item.sla?.ownerName || nonAffectee} · {OWNER_LEVELS[item.sla?.ownerLevel] || "-"}
    {item.sla?.autoEscalated && remontee}
  </>
);

// Colonnes du tableau en mode SLA : échéance, état, responsable, niveau d'escalade.
// ≤ 900 px : 5 colonnes (Reçu le sous le code ; responsable et niveau sous l'objet).
// ≤ 600 px : 3 colonnes, Dossier (code, objet, reçu le) · Délai (pastille, échéance, responsable) · Action.
export const slaTableColumns = (openUrl, actionLabel) => [
  {
    id: "claimCodeClient", label: "Code", libelleTelephone: "Dossier", largeurTelephone: "44%", sortable: true, minWidth: 110,
    render: (item) => (
      <>
        {codeDossier(item)}
        <div className={SOUS_600} style={{ ...EN_PLUS, fontSize: "0.8rem", fontWeight: 600, color: "#0F172A" }}>{item.objetLibelle || "-"}</div>
        <div className={SOUS_900} style={EN_PLUS}>Reçu le {formatDateTime(item.receiptDateTime)}</div>
      </>
    ),
  },
  {
    id: "objetLibelle", label: "Objet", sortable: true, minWidth: 150, masquerSous: 600,
    render: (item) => (
      <>
        <span style={{ fontSize: "0.82rem", fontWeight: 600 }}>{item.objetLibelle || "-"}</span>
        <div className={SOUS_900} style={EN_PLUS}>{responsableEtNiveau(item)}</div>
      </>
    ),
    sortValue: (item) => item.objetLibelle || "",
  },
  {
    id: "receiptDateTime", label: "Reçu le", sortable: true, minWidth: 130, masquerSous: 900,
    render: (item) => <span style={{ fontSize: "0.80rem", color: "#475569", whiteSpace: "nowrap" }}>{formatDateTime(item.receiptDateTime)}</span>,
    sortValue: (item) => item.receiptDateTime || "",
  },
  {
    id: "declenchedDate", label: "Échéance", sortable: true, minWidth: 130, masquerSous: 600,
    render: (item) => <span style={{ fontSize: "0.80rem", color: item.slaState === "DEPASSE" ? "#DC2626" : "#475569", fontWeight: item.slaState === "DEPASSE" ? 700 : 400, whiteSpace: "nowrap" }}>{formatDateTime(item.declenchedDate)}</span>,
    sortValue: (item) => item.declenchedDate || "",
  },
  {
    id: "sla", label: "Délai", sortable: false, minWidth: 190,
    render: (item) => (
      <>
        {/* téléphone : la pastille prend la largeur de la colonne et le temps passe à la ligne */}
        <div className="telephone:[&>div]:flex telephone:[&_span+span]:whitespace-normal">
          <SlaBadge sla={item.sla} bar />
        </div>
        <div className={SOUS_600} style={EN_PLUS}>
          Échéance :{" "}
          <span style={{ color: item.slaState === "DEPASSE" ? "#DC2626" : "#475569", fontWeight: item.slaState === "DEPASSE" ? 700 : 400 }}>
            {formatDateTime(item.declenchedDate)}
          </span>
        </div>
        <div className={SOUS_600} style={EN_PLUS}>{responsableEtNiveau(item)}</div>
      </>
    ),
  },
  {
    id: "owner", label: "Responsable", sortable: true, minWidth: 140, masquerSous: 900,
    render: (item) => <span style={{ fontSize: "0.80rem" }}>{item.sla?.ownerName || nonAffectee}</span>,
    sortValue: (item) => item.sla?.ownerName || "",
  },
  {
    id: "level", label: "Niveau d'escalade", sortable: false, minWidth: 140, masquerSous: 900,
    render: (item) => (
      <span style={{ fontSize: "0.80rem", whiteSpace: "nowrap" }}>
        {OWNER_LEVELS[item.sla?.ownerLevel] || "-"}
        {item.sla?.autoEscalated && remontee}
      </span>
    ),
  },
  {
    id: "action", label: "Action", largeurTelephone: 72, sortable: false, minWidth: 90,
    render: (item) => lienAction(item, openUrl, actionLabel),
  },
];

// Colonnes du tableau sans SLA (ancien fonctionnement des pages Alertes, identique sur ordinateur).
// ≤ 900 px : 4 colonnes (client sous le code ; « Déclenché le » sous « Reçu le »).
// ≤ 600 px : 3 colonnes, Dossier (code, client, dates) · En retard de · Action.
const dateHeure = (iso) => {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    }).format(new Date(iso));
  } catch (_) { return "-"; }
};

export const retardTableColumns = (openUrl, actionLabel) => [
  {
    id: "claimCodeClient", label: "Code client", libelleTelephone: "Dossier", largeurTelephone: "44%", sortable: true, minWidth: 110,
    render: (item) => (
      <>
        {codeDossier(item)}
        <div className={SOUS_900} style={{ ...EN_PLUS, fontSize: "0.8rem", fontWeight: 600, color: "#0F172A" }}>{item.claimClient || <em>Anonyme</em>}</div>
        <div className={SOUS_600} style={EN_PLUS}>Reçu le {dateHeure(item.receiptDateTime)}<br />Déclenché le {dateHeure(item.declenchedDate)}</div>
      </>
    ),
  },
  {
    id: "claimClient", label: "Client", sortable: true, minWidth: 140, masquerSous: 900,
    render: (item) => <span style={{ fontWeight: 600, fontSize: "0.82rem" }}>{item.claimClient || <em>Anonyme</em>}</span>,
    sortValue: (item) => item.claimClient || "",
  },
  {
    id: "receiptDateTime", label: "Reçu le", sortable: true, minWidth: 130, masquerSous: 600,
    render: (item) => (
      <>
        <span style={{ fontSize: "0.80rem", color: "#475569", whiteSpace: "nowrap" }}>{dateHeure(item.receiptDateTime)}</span>
        <div className={SOUS_900} style={EN_PLUS}>Déclenché le {dateHeure(item.declenchedDate)}</div>
      </>
    ),
    sortValue: (item) => item.receiptDateTime || "",
  },
  {
    id: "declenchedDate", label: "Déclenché le", sortable: true, minWidth: 130, masquerSous: 900,
    render: (item) => <span style={{ fontSize: "0.80rem", color: "#475569", whiteSpace: "nowrap" }}>{dateHeure(item.declenchedDate)}</span>,
    sortValue: (item) => item.declenchedDate || "",
  },
  {
    id: "retardDay", label: "En retard de", sortable: true, minWidth: 110,
    render: (item) => (
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <WarningAmberIcon style={{ fontSize: 14, color: "#EF4444" }} />
        <span style={{ fontSize: "0.80rem", color: "#EF4444", fontWeight: 700, whiteSpace: "nowrap" }}>{item.retardDay} j</span>
      </div>
    ),
    sortValue: (item) => String(item.retardDay ?? ""),
  },
  {
    id: "action", label: "Action", largeurTelephone: 72, sortable: false, minWidth: 90,
    render: (item) => lienAction(item, openUrl, actionLabel),
  },
];
