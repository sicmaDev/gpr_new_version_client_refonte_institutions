import React from "react";
import { Box, ButtonBase, Typography } from "@mui/material";

// Filtres rapides au-dessus d'une liste de dossiers.
// Ordinateur : pastilles (inchangées). Sous 900 px : une seule liste déroulante de même forme
// (bords arrondis, couleurs de la pastille choisie), pour ne pas occuper plusieurs lignes avant la liste.
//
// Props :
//   pastilles - [{ value, label, filter: (dossier) => bool }] ; value « ALL » = « Tous », toujours affiché
//   items     - dossiers à compter
//   actif     - value de la pastille choisie
//   onChange  - (value) => void
//   masquerVides - true (défaut) : pastilles à 0 masquées ; false : toutes affichées (page Assurance, comme avant)

const pastilleSx = (estActive) => ({
  borderRadius: "20px", px: 1.5, py: 0.5,
  border: estActive ? "1.5px solid #93C5FD" : "1.5px solid #E2E8F0",
  backgroundColor: estActive ? "#EFF6FF" : "#FAFAFA",
  color: estActive ? "#1D4ED8" : "#64748B",
  fontWeight: estActive ? 700 : 500,
  fontSize: "0.78rem",
  transition: "all 0.18s",
  display: "flex", alignItems: "center", gap: 0.8,
  "&:hover": { backgroundColor: "#EFF6FF", color: "#1D4ED8", borderColor: "#93C5FD" },
  "@media (max-width: 900px)": { display: "none" },
});

const bulleSx = (estActive) => ({
  minWidth: 20, height: 20, borderRadius: "10px",
  backgroundColor: estActive ? "#1D4ED8" : "#E2E8F0",
  color: estActive ? "#fff" : "#64748B",
  fontSize: "0.65rem", fontWeight: 700,
  display: "flex", alignItems: "center", justifyContent: "center", px: 0.6,
});

// « && » double la classe : Materialize affiche select.browser-default avec une règle plus forte qu'une classe seule
const listeSx = {
  "&&": { display: "none" },
  "@media (max-width: 900px)": {
    "&&": {
      display: "block", width: "100%", height: 36, padding: "0 14px",
      border: "1.5px solid #93C5FD", borderRadius: "20px",
      backgroundColor: "#EFF6FF", color: "#1D4ED8",
      fontWeight: 700, fontSize: "0.8rem", cursor: "pointer",
    },
  },
};

const PastillesFiltre = ({ pastilles, items = [], actif, onChange, masquerVides = true }) => {
  const visibles = pastilles
    .map((pastille) => ({ ...pastille, nombre: items.filter(pastille.filter).length }))
    .filter((pastille) => !masquerVides || pastille.value === "ALL" || pastille.nombre > 0);

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2, pb: 2, borderBottom: "1px solid #F1F5F9" }}>
      {visibles.map((pastille) => {
        const estActive = actif === pastille.value;
        return (
          <ButtonBase key={pastille.value} onClick={() => onChange(pastille.value)} sx={pastilleSx(estActive)}>
            <Typography component="span" sx={{ fontSize: "inherit", fontWeight: "inherit", lineHeight: 1.4 }}>{pastille.label}</Typography>
            <Box sx={bulleSx(estActive)}>{pastille.nombre}</Box>
          </ButtonBase>
        );
      })}
      {/* « browser-default » : sinon Materialize masque les listes déroulantes natives */}
      <Box
        component="select"
        className="browser-default"
        aria-label="Filtrer la liste"
        value={actif}
        onChange={(e) => onChange(e.target.value)}
        sx={listeSx}
      >
        {visibles.map((pastille) => (
          <option key={pastille.value} value={pastille.value}>{`${pastille.label} (${pastille.nombre})`}</option>
        ))}
      </Box>
    </Box>
  );
};

export default PastillesFiltre;
