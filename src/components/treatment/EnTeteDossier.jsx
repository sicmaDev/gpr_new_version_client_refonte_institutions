import React, { useState } from "react";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import Tooltip from "@mui/material/Tooltip";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ForumIcon from "@mui/icons-material/Forum";
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail";
import MoveUpIcon from "@mui/icons-material/MoveUp";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SlaBadge from "../shared/SlaBadge";

const pastille = (bg, color) => ({ fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 600, background: bg, color, whiteSpace: 'nowrap' });

/**
 * En-tête d'un dossier : retour, code, repères (@, session, transmis), statut, gravité, délai, boutons de la page.
 * Grand écran : une seule ligne. À 900 px et moins (option E2) : ligne 1 retour + code + repères + ⋮ ;
 * ligne 2 statut, gravité, délai alignés sous le code. Le menu ⋮ contient les mêmes boutons que la page passe
 * (Imprimer, Historique…).
 */
const EnTeteDossier = ({ onBack, codeClient, isAssignedToMe, hasSession, isTransmitted, statut, gravite, sla, headerActions }) => {
  const [ancreMenu, setAncreMenu] = useState(null);
  return (
    <div className="bg-white border-b border-gray-200 px-5 py-2.5 flex items-center gap-2 flex-wrap flex-shrink-0 tablette:flex-col tablette:items-stretch tablette:gap-1.5 telephone:px-2.5 telephone:py-2">
      <div className="contents tablette:flex tablette:items-center tablette:gap-2 tablette:min-w-0">
        <IconButton size="small" onClick={onBack} sx={{ color: '#374151', mr: 0.5 }}>
          <ChevronLeftIcon fontSize="small" />
        </IconButton>
        <span className="font-bold text-[15px] text-slate-900 tracking-wide font-mono">
          {codeClient}
        </span>
        {isAssignedToMe && (
          <Tooltip title="Vous êtes assigné à ce dossier">
            <AlternateEmailIcon sx={{ fontSize: 16, color: "#DC2626" }} />
          </Tooltip>
        )}
        {hasSession && (
          <Tooltip title="Session collaborative ouverte">
            <ForumIcon sx={{ fontSize: 16, color: "#DC2626" }} />
          </Tooltip>
        )}
        {isTransmitted && (
          <Tooltip title="Transmis à une autorité supérieure">
            <MoveUpIcon sx={{ fontSize: 16, color: "#DC2626" }} />
          </Tooltip>
        )}
        {headerActions && (
          <span className="hidden tablette:inline-flex ml-auto">
            <Tooltip title="Autres actions">
              <IconButton size="small" onClick={(e) => setAncreMenu(e.currentTarget)} aria-label="Autres actions"
                sx={{ border: '1.5px solid #e5e7eb', borderRadius: '8px', color: '#374151' }}>
                <MoreVertIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </span>
        )}
      </div>
      <div className="contents tablette:flex tablette:flex-wrap tablette:items-center tablette:gap-1.5 tablette:pl-9">
        {statut?.libelle && <span style={pastille(statut.fond, statut.texte)}>{statut.libelle}</span>}
        {gravite?.libelle && <span style={pastille(gravite.fond, gravite.texte)}>{gravite.libelle}</span>}
        {sla && <SlaBadge sla={sla} />}
      </div>
      {headerActions && (
        <div className="tablette:hidden" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          {headerActions}
        </div>
      )}
      <Popover
        open={Boolean(ancreMenu)}
        anchorEl={ancreMenu}
        onClose={() => setAncreMenu(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { mt: 0.75, borderRadius: '10px', boxShadow: '0 8px 24px rgba(15,23,42,0.14)' } }}
      >
        {/* Mêmes boutons que sur grand écran, l'un sous l'autre ; le menu se ferme après un choix */}
        <div onClick={() => setAncreMenu(null)} className="flex flex-col items-stretch gap-1.5 p-2 min-w-[200px] [&>*]:justify-start">
          {headerActions}
        </div>
      </Popover>
    </div>
  );
};

export default EnTeteDossier;
