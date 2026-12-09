import React from "react";
import { Box, TableCell, TableRow, Tooltip } from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ForumIcon from "@mui/icons-material/Forum";
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail";
import ClaimStatusBadge from "./ClaimStatusBadge";
import ClaimGravityBadge from "./ClaimGravityBadge";
import SlaBadge from "../../../components/shared/SlaBadge";

const STATUTS_EN_RETARD_EXCLUS = ["SATISFIED", "UNSATISFIED", "PARTIAL_SATISFIED", "LITIGATION"];
const STATUTS_CLOS = ["SATISFIED", "UNSATISFIED", "PARTIAL_SATISFIED", "CLASSED"];
// Une session collaborative n'a de sens que pendant le traitement actif :
// une fois le dossier traité (TREAT) ou clos, elle ne doit plus s'afficher
// dans les listes "mesure de satisfaction" / "assurance" / "liste générale".
const STATUTS_APRES_TRAITEMENT = ["TREAT", "SATISFIED", "UNSATISFIED", "PARTIAL_SATISFIED", "LITIGATION", "CLASSED"];

export const getGravity = (claim, mode, objets) => {
  try {
    if (mode === 1) return claim.objet?.risqueLevel;
    if (claim.id && claim.collectionChannel) return claim.objet?.risqueLevel;
    const found = objets?.find((e) => e.id === claim.objetId);
    return found?.risqueLevel;
  } catch (_) { return null; }
};

export const getObjet = (claim, mode, objets) => {
  try {
    if (mode === 1) return { libelle: claim.objet?.libelle, categorie: claim.objet?.categorie?.libelle };
    if (claim.id && claim.collectionChannel) return { libelle: claim.objet?.libelle, categorie: claim.objet?.categorie?.libelle };
    const found = objets?.find((e) => e.id === claim.objetId);
    return { libelle: found?.libelle, categorie: found?.categorie?.libelle };
  } catch (_) { return { libelle: "-", categorie: "" }; }
};

const ligneSx = {
  cursor: "pointer",
  transition: "background 0.15s",
  "&:hover": { backgroundColor: "#dfeffd !important" },
  "& td": {
    borderBottom: "1px solid #F1F5F9",
    py: 1.4,
    px: 2,
    fontSize: "0.83rem",
    color: "#334155",
    transition: "color 0.15s",
  },
};

const formatDateCourte = (date) =>
  date ? new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(date)) : "-";

const Delai = ({ claim }) => {
  const isOverdue = claim.retardDay <= 0 && !STATUTS_EN_RETARD_EXCLUS.includes(claim.status);
  if (claim.sla) return <SlaBadge sla={claim.sla} />;
  if (STATUTS_CLOS.includes(claim.status)) return <span style={{ color: "#CBD5E1", fontSize: "0.78rem" }}>-</span>;
  if (isOverdue) return <WarningAmberIcon sx={{ fontSize: 18, color: "#EF4444" }} />;
  return <span style={{ fontSize: "0.78rem", color: "#475569" }}>{claim.declenchedDate || "-"}</span>;
};

const NomClient = ({ claim }) => claim.clientFirstAndLastName || <em>Anonyme</em>;

const ClaimsTableRow = ({ claim, mode, objets, onRowClick, currentUser, showTransmitted, showStatusIcons }) => {
  const gravity = getGravity(claim, mode, objets);
  const objet = getObjet(claim, mode, objets);
  const isAssignedToMe = claim.status === "AFFECTED" &&
    claim.treatmentAffectedTo &&
    (claim.treatmentAffectedTo.firstAndLastName === currentUser?.firstAndLastName || claim.treatmentAffectedTo.id === currentUser?.id);
  const hasSession = claim.session && claim.session !== "" && !STATUTS_APRES_TRAITEMENT.includes(claim.status);
  const badgeGravite = (
    <ClaimGravityBadge gravity={gravity} transmitted={showTransmitted && (claim.transmitted === "true" || claim.transmitted === true)} />
  );

  return (
    <TableRow hover onClick={() => onRowClick && onRowClick(claim)} sx={ligneSx}>
      {/* Code client ; sur téléphone, le client et l'objet s'affichent dessous */}
      <TableCell className="ct-col-code">
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <span style={{ fontWeight: 700, fontSize: "0.82rem", color: "var(--gpr-primary, #005081)", fontFamily: "monospace" }}>
            {claim.codeClient || "-"}
          </span>
          {showStatusIcons && isAssignedToMe && (
            <Tooltip title="Vous êtes assigné à cette réclamation">
              <AlternateEmailIcon sx={{ fontSize: 15, color: "#DC2626" }} />
            </Tooltip>
          )}
          {showStatusIcons && hasSession && (
            <Tooltip title="Session collaborative ouverte">
              <ForumIcon sx={{ fontSize: 15, color: "#DC2626" }} />
            </Tooltip>
          )}
        </Box>
        <span className="ct-plus-telephone" style={{ fontWeight: 600, color: "#0F172A", marginTop: 3 }}>
          <NomClient claim={claim} />
        </span>
        <span className="ct-plus-telephone" style={{ fontSize: "0.75rem", color: "#64748B", lineHeight: 1.35 }}>
          {objet.libelle || "-"}
        </span>
      </TableCell>

      {/* Objet */}
      <TableCell className="ct-col-objet">
        <Box
          component="span"
          className="ct-objet-libelle"
          sx={{ display: "block", fontWeight: 600, fontSize: "0.82rem", color: "#0F172A", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
        >
          {objet.libelle || "-"}
        </Box>
        {objet.categorie && <span style={{ fontSize: "0.72rem", color: "#94A3B8" }}>{objet.categorie}</span>}
      </TableCell>

      {/* Client */}
      <TableCell className="ct-col-client">
        <span style={{ fontWeight: 600, display: "block", fontSize: "0.82rem" }}><NomClient claim={claim} /></span>
        <span className="ct-client-code" style={{ fontSize: "0.72rem", color: "#94A3B8" }}>{claim.codeClient}</span>
      </TableCell>

      {/* Statut ; sur tablette et téléphone, la gravité s'affiche dessous */}
      <TableCell className="ct-col-status">
        <ClaimStatusBadge status={claim.status} />
        <span className="ct-plus-tablette">{badgeGravite}</span>
      </TableCell>

      <TableCell className="ct-col-gravity">{badgeGravite}</TableCell>

      {/* Date ; sur tablette et téléphone, le délai s'affiche dessous */}
      <TableCell className="ct-col-date">
        <span style={{ fontSize: "0.80rem", color: "#475569", whiteSpace: "nowrap" }}>{formatDateCourte(claim.createdAt)}</span>
        <span className="ct-plus-tablette"><Delai claim={claim} /></span>
      </TableCell>

      <TableCell className="ct-col-alert"><Delai claim={claim} /></TableCell>
    </TableRow>
  );
};

export default ClaimsTableRow;
