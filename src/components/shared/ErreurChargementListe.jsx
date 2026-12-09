import React from "react";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

// Affiché quand la liste n'a pas pu être chargée (serveur injoignable, délai dépassé…),
// pour ne pas laisser croire qu'il n'y a aucun dossier.
const ErreurChargementListe = ({ onReessayer }) => (
  <div
    role="alert"
    style={{
      display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
      padding: "12px 16px", marginBottom: 16, borderRadius: 10,
      background: "#FEF2F2", border: "1px solid #FECACA", borderLeft: "4px solid #EF4444",
      color: "#991B1B", fontSize: "0.85rem",
    }}
  >
    <ErrorOutlineIcon sx={{ fontSize: 20, color: "#EF4444" }} />
    <span style={{ flex: 1, minWidth: 200 }}>
      Impossible de charger la liste. Les chiffres et la liste ci-dessous ne sont pas à jour.
    </span>
    <button
      type="button"
      onClick={onReessayer}
      style={{
        padding: "6px 14px", borderRadius: 8, border: "1.5px solid #EF4444",
        background: "#fff", color: "#B91C1C", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer",
      }}
    >
      Réessayer
    </button>
  </div>
);

export default ErreurChargementListe;
