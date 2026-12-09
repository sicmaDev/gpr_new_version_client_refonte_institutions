import React, { useEffect, useState } from "react";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import RecordVoiceOverIcon from "@mui/icons-material/RecordVoiceOver";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import SentimentSatisfiedAltIcon from "@mui/icons-material/SentimentSatisfiedAlt";
import SentimentDissatisfiedIcon from "@mui/icons-material/SentimentDissatisfied";
import SentimentNeutralIcon from "@mui/icons-material/SentimentNeutral";
import SendIcon from "@mui/icons-material/Send";
import GavelIcon from "@mui/icons-material/Gavel";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import GroupsIcon from "@mui/icons-material/Groups";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import AlarmIcon from "@mui/icons-material/Alarm";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import MoveUpIcon from "@mui/icons-material/MoveUp";
import HourglassBottomIcon from "@mui/icons-material/HourglassBottom";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import PhoneInTalkIcon from "@mui/icons-material/PhoneInTalk";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import NotesIcon from "@mui/icons-material/Notes";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import { getClaimEvents, getTransmissionHistoryApi } from "../../apis/Reclamations/ReclamationsApi";
import CommGroupLine, { parseMeta } from "./LigneCommunication";

// Types d'actions principales (ouvrent un bloc)
const MAIN_EVENTS = new Set([
  "SAVED", "AFFECTED", "SOLUTION_PROPOSED", "APPROVED", "REJECTED",
  "SATISFIED", "UNSATISFIED", "PARTIAL_SATISFIED", "CLASSED",
  "LITIGATION", "TRANSMITTED", "CONVERTED", "SESSION_STARTED", "EXTRA_ADDED", "DELETED", "RESTORED",
  // Suivi des délais (SLA)
  "SLA_REMINDER", "SLA_BREACH", "AUTO_TRANSMITTED", "SLA_STUCK", "SLA_REGULATORY_WARNING",
  "SLA_REGULATORY_BREACH", "WAITING_CUSTOMER", "SLA_RESUMED", "SLA_JUSTIFIED", "CONTACT_ATTEMPT",
  "CLOSED_UNREACHABLE",
]);

// Événements écrits par le suivi des délais : leur contenu (metadata) est mis en forme à part.
const SLA_EVENTS = new Set([
  "SLA_REMINDER", "SLA_BREACH", "AUTO_TRANSMITTED", "SLA_STUCK", "SLA_REGULATORY_WARNING",
  "SLA_REGULATORY_BREACH", "WAITING_CUSTOMER", "SLA_RESUMED", "SLA_JUSTIFIED", "CONTACT_ATTEMPT",
  "CLOSED_UNREACHABLE",
]);

const LEVELS = { AGENT: "Agent", RA: "Chef d'agence", DIRECTION: "Direction", PILOTE: "Pilote", DE: "Directeur exécutif" };

// Met en forme le contenu d'un événement SLA. Aucun nom de client n'y figure, jamais.
const slaMeta = (ev) => {
  const p = (ev.metadata || "").split("|");
  switch (ev.eventType) {
    case "SLA_REMINDER": return <span>{p[0]}{p[1] && <> · échéance {p[1]}</>}</span>;
    case "SLA_BREACH":
      return p[0] === "PRISE_EN_CHARGE"
        ? <span>Prise en charge non faite dans le délai · échéance {p[1]}</span>
        : <span>{p[0]}{p[1] && <> · échéance {p[1]}</>}</span>;
    case "AUTO_TRANSMITTED":
      return (
        <span>
          De <strong>{p[0]}</strong>{p[1] && <> ({LEVELS[p[1]] || p[1]})</>} vers <strong>{p[2]}</strong>{p[3] && <> ({LEVELS[p[3]] || p[3]})</>}
          {p[4] && <> · échéance dépassée le {p[4]}</>}
          {p[5] && <> · {p[5]} alerte(s) restée(s) sans action</>}
        </span>
      );
    case "SLA_STUCK": return <span>Dernier niveau atteint, plus de remontée possible · {p[0]}</span>;
    case "SLA_REGULATORY_WARNING": return <span>Limite réglementaire : {p[0]}</span>;
    case "SLA_REGULATORY_BREACH": return <span>Limite réglementaire dépassée le {p[0]}</span>;
    case "WAITING_CUSTOMER": return <span>{p[0] ? <>Motif : <em>{p[0]}</em></> : "Délai interne en pause"}</span>;
    case "SLA_RESUMED": return <span>Reprise du délai · pause de {p[0]}</span>;
    case "SLA_JUSTIFIED": return <span>Motif : <em>{p[0]}</em></span>;
    case "CONTACT_ATTEMPT": return <span>{p[0]}</span>;
    case "CLOSED_UNREACHABLE": return <span>Clôturée sans mesure : <em>{p[0]}</em></span>;
    default: return ev.metadata;
  }
};

// Types de communications (se rattachent au bloc précédent)
const COMM_EVENTS = new Set([
  "MAIL_SENT_AGENT", "SMS_SENT_AGENT", "MAIL_SENT_CLIENT", "SMS_SENT_CLIENT", "WHATSAPP_SENT_CLIENT",
]);

const ACTION_CONFIG = {
  SAVED:             { label: "Enregistrée",                    color: "#3b82f6", bg: "#eff6ff", border: "#bfdbfe", Icon: ArticleOutlinedIcon },
  AFFECTED:          { label: "Affectée",                       color: "#f59e0b", bg: "#fffbeb", border: "#fde68a", Icon: AssignmentIndIcon },
  SOLUTION_PROPOSED: { label: "Solution proposée",              color: "#10b981", bg: "#f0fdf4", border: "#bbf7d0", Icon: RecordVoiceOverIcon },
  APPROVED:          { label: "Solution approuvée",             color: "#16a34a", bg: "#dcfce7", border: "#86efac", Icon: CheckCircleOutlineIcon },
  REJECTED:          { label: "Solution désapprouvée",          color: "#dc2626", bg: "#fef2f2", border: "#fecaca", Icon: HighlightOffIcon },
  SATISFIED:         { label: "Client satisfait",               color: "#15803d", bg: "#f0fdf4", border: "#86efac", Icon: SentimentSatisfiedAltIcon },
  UNSATISFIED:       { label: "Client non satisfait",           color: "#dc2626", bg: "#fef2f2", border: "#fecaca", Icon: SentimentDissatisfiedIcon },
  PARTIAL_SATISFIED: { label: "Client partiellement satisfait", color: "#d97706", bg: "#fffbeb", border: "#fde68a", Icon: SentimentNeutralIcon },
  CLASSED:           { label: "Classée",                        color: "#475569", bg: "#f8fafc", border: "#e2e8f0", Icon: ArchiveOutlinedIcon },
  LITIGATION:        { label: "Contentieux",                    color: "#9f1239", bg: "#fff1f2", border: "#fecdd3", Icon: GavelIcon },
  TRANSMITTED:       { label: "Transmise",                      color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", Icon: SendIcon },
  CONVERTED:         { label: "Convertie",                      color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", Icon: SwapHorizIcon },
  SESSION_STARTED:   { label: "Session collaborative ouverte",  color: "#8b5cf6", bg: "#f5f3ff", border: "#ddd6fe", Icon: GroupsIcon },
  EXTRA_ADDED:       { label: "Pièce jointe ajoutée",            color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc", Icon: AttachFileIcon },
  DELETED:           { label: "Supprimée (corbeille)",          color: "#dc2626", bg: "#fef2f2", border: "#fecaca", Icon: HighlightOffIcon },
  RESTORED:          { label: "Restaurée",                      color: "#16a34a", bg: "#dcfce7", border: "#86efac", Icon: CheckCircleOutlineIcon },
  // Suivi des délais (SLA)
  SLA_REMINDER:           { label: "Rappel de délai",              color: "#d97706", bg: "#fffbeb", border: "#fde68a", Icon: AlarmIcon },
  SLA_BREACH:             { label: "Délai dépassé",                color: "#dc2626", bg: "#fef2f2", border: "#fecaca", Icon: ReportProblemOutlinedIcon },
  AUTO_TRANSMITTED:       { label: "Remontée automatique",         color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", Icon: MoveUpIcon },
  SLA_STUCK:              { label: "Bloquée au dernier niveau",    color: "#7f1d1d", bg: "#fee2e2", border: "#fecaca", Icon: ReportProblemOutlinedIcon },
  SLA_REGULATORY_WARNING: { label: "Limite réglementaire proche",  color: "#b45309", bg: "#fffbeb", border: "#fde68a", Icon: AlarmIcon },
  SLA_REGULATORY_BREACH:  { label: "Hors délai réglementaire",     color: "#7f1d1d", bg: "#fee2e2", border: "#fecaca", Icon: EventBusyIcon },
  WAITING_CUSTOMER:       { label: "Mise en attente du client",    color: "#64748b", bg: "#f1f5f9", border: "#e2e8f0", Icon: HourglassBottomIcon },
  SLA_RESUMED:            { label: "Reprise du traitement",        color: "#059669", bg: "#ecfdf5", border: "#a7f3d0", Icon: PlayCircleOutlineIcon },
  SLA_JUSTIFIED:          { label: "Retard justifié",              color: "#0369a1", bg: "#e0f2fe", border: "#bae6fd", Icon: NotesIcon },
  CONTACT_ATTEMPT:        { label: "Tentative de contact du client", color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc", Icon: PhoneInTalkIcon },
  CLOSED_UNREACHABLE:     { label: "Client injoignable",           color: "#475569", bg: "#f8fafc", border: "#e2e8f0", Icon: EventBusyIcon },
};

const formatDate = (dt) => {
  if (!dt) return "";
  try {
    return new Date(dt).toLocaleString("fr-FR", {
      day: "2-digit", month: "long", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch { return dt; }
};

// Date courte du téléphone : « 02 déc. 2026 · 11:13 »
const dateCourte = (dt) => {
  if (!dt) return "";
  const d = new Date(dt);
  if (isNaN(d)) return formatDate(dt);
  return `${d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })} · ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
};



const ROLE_LABELS = {
  RA: "Responsable d'agence",
  RR: "Responsable régional",
  DG: "Directeur général",
  PILOTE: "Pilote",
};
const cleanRole = (role) => ROLE_LABELS[role] || role;


// Regroupe les events en blocs : chaque bloc = 1 action principale + ses communications
const groupEvents = (events) => {
  const blocks = [];
  let current = null;
  for (const ev of events) {
    if (ev.eventType === "EXTRA_ADDED" && current && current.action.eventType === "EXTRA_ADDED"
        && current.action.actorEmail === ev.actorEmail) {
      // Pièces jointes ajoutées à la suite par la même personne : une seule étape
      current.extras.push(ev);
    } else if (MAIN_EVENTS.has(ev.eventType)) {
      current = { action: ev, comms: [], extras: [] };
      blocks.push(current);
    } else if (COMM_EVENTS.has(ev.eventType)) {
      if (current) {
        current.comms.push(ev);
      } else {
        current = { action: ev, comms: [], extras: [] };
        blocks.push(current);
      }
    }
  }
  return blocks;
};

// Regroupe les comms par canal en séparant pilote / agent
const groupComms = (comms) => {
  const ORDER = [
    "MAIL_SENT_CLIENT", "SMS_SENT_CLIENT", "WHATSAPP_SENT_CLIENT",
    "MAIL_PILOTE", "SMS_PILOTE",
    "MAIL_SENT_AGENT", "SMS_SENT_AGENT",
  ];
  const map = {};
  for (const ev of comms) {
    const isPilote = ev.metadata && ev.metadata.startsWith("Pilote Principal");
    let key = ev.eventType;
    if (isPilote && ev.eventType === "MAIL_SENT_AGENT") key = "MAIL_PILOTE";
    if (isPilote && ev.eventType === "SMS_SENT_AGENT")  key = "SMS_PILOTE";
    if (!map[key]) map[key] = [];
    map[key].push(ev);
  }
  return ORDER
    .filter(k => map[k])
    .map(k => ({
      key: k,
      eventType: k === "MAIL_PILOTE" ? "MAIL_SENT_AGENT" : k === "SMS_PILOTE" ? "SMS_SENT_AGENT" : k,
      isPilote: k === "MAIL_PILOTE" || k === "SMS_PILOTE",
      list: map[k],
    }));
};


// Transmissions (avec leur commentaire) rangées dans l'historique : chacune est rattachée à l'étape « Transmise »
// la plus proche dans le temps (5 min au plus) ; celles sans étape correspondante sont ajoutées à leur date.
const fusionnerTransmissions = (events, transmissions) => {
  const commentaires = {};
  if (!transmissions.length) return { liste: events, commentaires };
  const temps = (d) => (d ? new Date(d).getTime() : NaN);
  const utilises = new Set();
  const ajouts = [];
  for (const t of transmissions) {
    const tt = temps(t.dateTransmission);
    let meilleur = null;
    events.forEach((ev, i) => {
      if (ev.eventType !== "TRANSMITTED" || utilises.has(i)) return;
      const ecart = Math.abs(temps(ev.createdAt) - tt);
      if (Number.isFinite(ecart) && ecart <= 5 * 60 * 1000 && (!meilleur || ecart < meilleur.ecart)) meilleur = { i, ecart };
    });
    if (meilleur) {
      utilises.add(meilleur.i);
      commentaires[meilleur.i] = t.commentaire;
    } else {
      ajouts.push({ id: `transmission-${t.id}`, eventType: "TRANSMITTED", createdAt: t.dateTransmission, actorName: t.transmisParNom, metadata: t.transmisANom || "—", _commentaire: t.commentaire });
    }
  }
  if (!ajouts.length) return { liste: events, commentaires: Object.fromEntries(Object.entries(commentaires).map(([i, c]) => [events[i].id ?? `i${i}`, c])) };
  // même ordre que l'historique (du plus ancien au plus récent, ou l'inverse)
  const croissant = events.length < 2 || temps(events[0].createdAt) <= temps(events[events.length - 1].createdAt);
  const parCle = Object.fromEntries(Object.entries(commentaires).map(([i, c]) => [events[i].id ?? `i${i}`, c]));
  const liste = [...events, ...ajouts].sort((a, b) => (croissant ? 1 : -1) * ((temps(a.createdAt) || 0) - (temps(b.createdAt) || 0)));
  return { liste, commentaires: parCle };
};

const HistoriqueTimeline = ({ claimId, avecTransmissions = true }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [transmissions, setTransmissions] = useState([]);

  // Les suggestions n'ont pas de transmission : rien à charger pour elles.
  useEffect(() => {
    if (!claimId || !avecTransmissions) { setTransmissions([]); return; }
    getTransmissionHistoryApi(claimId).then((d) => setTransmissions(Array.isArray(d) ? d : [])).catch(() => setTransmissions([]));
  }, [claimId, avecTransmissions]);

  useEffect(() => {
    if (!claimId) return;
    setLoading(true);
    getClaimEvents(claimId)
      .then(({ data }) => {
        const items = Array.isArray(data?.content) ? data.content : [];
        setEvents(items);
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [claimId]);

  if (loading) return (
    <div style={{ padding: "24px", textAlign: "center", color: "#94a3b8", fontSize: 13 }}>
      Chargement du flux…
    </div>
  );

  if (events.length === 0) return (
    <div style={{ padding: "24px", textAlign: "center" }}>
      <div style={{ marginBottom: 12, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 88, height: 88, borderRadius: "50%", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>
      </div>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: "#374151", marginBottom: 4 }}>Aucun événement tracé</div>
      <div style={{ fontSize: 12, color: "#94a3b8" }}>Les actions effectuées sur ce dossier apparaîtront ici</div>
    </div>
  );

  const { liste: eventsFusionnes, commentaires } = fusionnerTransmissions(events, transmissions);
  const blocks = groupEvents(eventsFusionnes);

  return (
    <>
      {/* Header */}
      <div style={{ background: "#fff", borderRadius: 12, marginBottom: 12, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8, border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
        <CalendarMonthIcon style={{ fontSize: 17, color: "#64748b" }} />
        <span style={{ fontSize: 14, fontWeight: 700, color: "#1e293b" }}>Historique du dossier</span>
        <span style={{ marginLeft: 6, background: "#f1f5f9", borderRadius: 20, padding: "2px 9px", fontSize: 11, fontWeight: 600, color: "#64748b" }}>
          {blocks.length} étape{blocks.length > 1 ? "s" : ""}
        </span>
      </div>

      {/* Timeline */}
      <div className="telephone:pl-7" style={{ position: "relative", paddingLeft: 32 }}>
        <div style={{ position: "absolute", left: 15, top: 8, bottom: 8, width: 2, background: "#e2e8f0", borderRadius: 2 }} />

        {blocks.map((block, idx) => {
          const ev = block.action;
          const cfg = ACTION_CONFIG[ev.eventType] || { label: ev.eventType, color: "#64748b", bg: "#f8fafc", border: "#e2e8f0", Icon: ArticleOutlinedIcon };
          const { Icon } = cfg;
          const isLast = idx === blocks.length - 1;
          const commGroups = groupComms(block.comms);
          // Mesure faite par le client sur WhatsApp : le serveur marque le commentaire « [WhatsApp] » ou
          // « [WhatsApp-Audio] ». Comme l'ancienne version : « mesurée depuis WhatsApp » / « via audio WhatsApp 🎙 »,
          // sans le nom de l'agent ni le marqueur.
          const estMesure = ["SATISFIED", "UNSATISFIED", "PARTIAL_SATISFIED"].includes(ev.eventType);
          const waAudio = estMesure && (ev.metadata || "").startsWith("[WhatsApp-Audio]");
          const waTexte = estMesure && !waAudio && (ev.metadata || "").startsWith("[WhatsApp]");
          // Mesure faite par le client depuis le site web : le serveur note « Client », sans adresse e-mail.
          const viaSiteWeb = estMesure && !waAudio && !waTexte && ev.actorName === "Client" && !ev.actorEmail;
          const viaWhatsapp = waAudio || waTexte;
          const metadata = viaWhatsapp ? (ev.metadata || "").replace(/^\[WhatsApp(-Audio)?\]\s*/, "") : ev.metadata;

          // Compte total de destinataires pour l'affichage dans le header
          const totalDest = block.comms.length;

          return (
            <div key={ev.id ?? idx} style={{ position: "relative", marginBottom: isLast ? 0 : 14 }}>
              {/* Nœud */}
              <div className="telephone:left-[-21px]" style={{
                position: "absolute", left: -24, top: 14,
                width: 18, height: 18, borderRadius: "50%",
                background: cfg.color, border: "3px solid white",
                boxShadow: `0 0 0 2px ${cfg.color}`, zIndex: 1,
              }} />

              {/* Bloc */}
              <div style={{
                background: "white",
                border: isLast ? `1.5px solid ${cfg.border}` : "1px solid #e5e7eb",
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: isLast ? `0 2px 12px ${cfg.color}22` : "0 1px 3px rgba(0,0,0,0.04)",
              }}>
                {/* En-tête de l'action */}
                {/* Sous 600 px : la date passe sous le titre, l'e-mail sur sa propre ligne */}
                <div className="telephone:items-start telephone:px-3" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: isLast ? cfg.bg : "white" }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: cfg.bg, border: `1px solid ${cfg.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon style={{ fontSize: 15, color: cfg.color }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: cfg.color }}>{ev.eventType === "EXTRA_ADDED" && block.extras.length > 0 ? "Pièces jointes ajoutées" : cfg.label}</div>
                    {(ev.createdAt || totalDest > 0) && (
                      <div className="hidden telephone:block" style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>
                        {[ev.createdAt && dateCourte(ev.createdAt), totalDest > 0 && `${totalDest} notification${totalDest > 1 ? "s" : ""}`].filter(Boolean).join(" · ")}
                      </div>
                    )}
                    {(viaWhatsapp || viaSiteWeb) && (
                      <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 1 }}>
                        {viaSiteWeb ? "Mesurée depuis le site web" : waAudio ? "Mesurée via audio WhatsApp 🎙" : "Mesurée depuis WhatsApp"}
                      </div>
                    )}
                    {ev.actorName && !viaWhatsapp && !viaSiteWeb && (
                      <div className="telephone:truncate" style={{ fontSize: 11.5, color: "#64748b", marginTop: 1 }}>
                        {ev.actorName === "Système GPR"
                          ? <span><SmartToyOutlinedIcon style={{ fontSize: 14, verticalAlign: "middle", marginRight: 4 }} />Système GPR (automatique)</span>
                          : <>Par : {ev.actorName}</>}
                        {ev.actorEmail && <span className="telephone:block telephone:ml-0 telephone:truncate" style={{ marginLeft: 5, color: "#94a3b8" }}><span className="telephone:hidden">· </span>{ev.actorEmail}</span>}
                      </div>
                    )}
                    {metadata && MAIN_EVENTS.has(ev.eventType) && (
                      <div style={{ fontSize: 11.5, color: "#475569", marginTop: 2 }}>
                        {ev.eventType === "AFFECTED" && <>Assignée à <strong>{ev.metadata}</strong></>}
                        {ev.eventType === "TRANSMITTED" && (() => {
                          const t = parseMeta(ev.metadata);
                          return (
                            <span>
                              Transmise à <strong>{t.name}</strong>
                              {t.role   && <span style={{ color: "#94a3b8" }}> · {cleanRole(t.role)}</span>}
                              {t.agence && <span style={{ color: "#94a3b8" }}> · {t.agence}</span>}
                              {(() => {
                                const commentaire = ev._commentaire ?? commentaires[ev.id];
                                return commentaire ? (
                                  <span style={{ display: "block", marginTop: 4, padding: "6px 10px", background: "#f8fafc", borderLeft: `3px solid ${cfg.color}`, borderRadius: 6, color: "#334155", fontStyle: "italic", whiteSpace: "pre-wrap" }}>
                                    « {commentaire} »
                                  </span>
                                ) : null;
                              })()}
                            </span>
                          );
                        })()}
                        {(ev.eventType === "REJECTED" || ev.eventType === "DELETED") && <>Motif : <em>{ev.metadata}</em></>}
                        {SLA_EVENTS.has(ev.eventType) && slaMeta(ev)}
                        {!["AFFECTED","TRANSMITTED","REJECTED","DELETED","EXTRA_ADDED"].includes(ev.eventType) && !SLA_EVENTS.has(ev.eventType) && metadata}
                        {ev.eventType === "EXTRA_ADDED" && [ev, ...block.extras].map((x, k) => (
                          <div key={k}>{x.metadata}{block.extras.length > 0 && x.createdAt && <span style={{ color: "#94a3b8" }}> · {formatDate(x.createdAt)}</span>}</div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="telephone:hidden" style={{ textAlign: "right", flexShrink: 0 }}>
                    {ev.createdAt && (
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>{formatDate(ev.createdAt)}</div>
                    )}
                    {totalDest > 0 && (
                      <div style={{ fontSize: 10.5, color: "#94a3b8", marginTop: 3 }}>
                        {totalDest} notification{totalDest > 1 ? "s" : ""}
                      </div>
                    )}
                  </div>
                </div>

                {/* Lignes de communication groupées */}
                {commGroups.map(({ key, eventType, isPilote, list }) => (
                  <CommGroupLine key={key} eventType={eventType} isPilote={isPilote} list={list} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

    </>
  );
};

export default HistoriqueTimeline;
