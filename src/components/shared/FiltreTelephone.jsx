import React, { useState } from "react";
import { Box, ButtonBase, Menu, MenuItem } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

/**
 * FiltreTelephone - sur téléphone (≤ 600 px), les pastilles de filtre d'une page de configuration deviennent un
 * bouton-pastille « Titre : choix [nombre] ▾ » qui ouvre un menu (choix, coche, nombre à droite). Masqué au-dessus
 * de 600 px : la page garde ses pastilles et les masque elle-même sous 600 px.
 *
 * Props :
 *   titre    : texte avant le choix (ex. « Statut »)
 *   options  : [{ value, label, nombre?, detail? }] - detail : 2e ligne dans le menu (ex. sens d'une habilitation)
 *   value    : valeur choisie
 *   onChange : (value) => void
 */
// Nombres écrits avec une espace : 23 186
const FORMAT_NOMBRE = new Intl.NumberFormat("fr-FR");

// Même allure que les pastilles d'ordinateur : bord gris, coins 8 px, texte 13 px. Ce n'est pas un champ de
// formulaire : l'iPhone ne grossit pas la page, le petit texte peut rester.
const boutonSx = {
  display: "none",
  "@media (max-width: 600px)": {
    display: "flex", flex: 1, minWidth: 0, height: 32, gap: 0.5, px: 1.25, justifyContent: "flex-start",
    border: "1px solid #bdbdbd", borderRadius: "8px", backgroundColor: "#fff",
    fontSize: 13, color: "#334155", whiteSpace: "nowrap", overflow: "hidden",
  },
  "&[aria-expanded='true']": { borderColor: "#1976d2" },
};

const FiltreTelephone = ({ titre, options = [], value, onChange }) => {
  const [ancre, setAncre] = useState(null);
  const choisi = options.find((o) => o.value === value) || options[0] || {};

  return (
    <>
      <ButtonBase sx={boutonSx} onClick={(e) => setAncre(e.currentTarget)}
        aria-haspopup="menu" aria-expanded={Boolean(ancre)} aria-label={titre ? `Filtrer : ${titre}` : "Filtrer la liste"}>
        {/* si la place manque, le libellé se raccourcit avec « … », jamais le nombre */}
        <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", textAlign: "left" }}>
          {titre && `${titre} : `}<Box component="b" sx={{ color: "#1976d2" }}>{choisi.label}</Box>
        </Box>
        {choisi.nombre !== undefined && (
          <Box component="span" sx={{ flexShrink: 0, fontSize: 11, fontWeight: 600, color: "#475569", background: "#f1f5f9", borderRadius: "10px", px: "7px", py: "1px" }}>
            {FORMAT_NOMBRE.format(choisi.nombre)}
          </Box>
        )}
        <ArrowDropDownIcon sx={{ flexShrink: 0, fontSize: 20, color: "#64748b", mr: -0.5 }} />
      </ButtonBase>
      <Menu anchorEl={ancre} open={Boolean(ancre)} onClose={() => setAncre(null)}
        PaperProps={{ sx: { borderRadius: "10px", boxShadow: "0 6px 24px rgba(15,23,42,.18)", minWidth: ancre ? ancre.offsetWidth : undefined, maxWidth: "calc(100vw - 32px)" } }}>
        {options.map((option) => {
          const actif = option.value === choisi.value;
          return (
            <MenuItem key={option.value} selected={actif} onClick={() => { onChange(option.value); setAncre(null); }}
              sx={{ gap: 1.25, fontSize: 14, color: actif ? "#1976d2" : "#334155", fontWeight: actif ? 700 : 400, minHeight: 40, alignItems: "flex-start", py: 1,
                "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: "#eff6ff" } }}>
              <CheckIcon sx={{ fontSize: 16, mt: "2px", visibility: actif ? "visible" : "hidden" }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                {option.label}
                {option.detail && <Box sx={{ fontSize: 12, fontWeight: 400, color: "#64748b", whiteSpace: "normal" }}>{option.detail}</Box>}
              </Box>
              {option.nombre !== undefined && (
                <Box component="small" sx={{ ml: 2, color: "#94a3b8", fontSize: 12, fontWeight: 400, mt: "1px" }}>{FORMAT_NOMBRE.format(option.nombre)}</Box>
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
};

export default FiltreTelephone;
