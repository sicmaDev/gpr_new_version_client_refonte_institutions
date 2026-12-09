import React, { useMemo } from "react";
import { Box, Typography, Tooltip } from "@mui/material";
import { ValeurKpi } from "./ChargementRond";

/**
 * DossierKPIBar - barre de KPI générique
 *
 * Props:
 *   items    - tableau de données
 *   kpiCards - [{ key, label, icon: Component, iconBg, iconColor, borderColor, filter(item) }]
 *   chargement - (facultatif) indicateur qui tourne à la place des chiffres ; absent = suit le chargement de la page
 */
const DossierKPIBar = ({ items = [], kpiCards = [], chargement }) => {
  const counts = useMemo(() => {
    const result = {};
    kpiCards.forEach((card) => {
      result[card.key] = items.filter(card.filter).length;
    });
    return result;
  }, [items, kpiCards]);

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: `repeat(${kpiCards.length}, 1fr)`,
        gap: 2,
        mb: 3,
        "@media (max-width: 900px)": { gridTemplateColumns: "repeat(2, 1fr)" },
        // Téléphone : 2 par ligne, cartes resserrées ; en nombre impair, la première (le total) prend toute la largeur
        "@media (max-width: 600px)": {
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1, mb: 1.75,
          ...(kpiCards.length % 2 === 1 ? { "& > :first-of-type": { gridColumn: "1 / -1" } } : {}),
        },
      }}
    >
      {kpiCards.map((card) => {
        const Icon = card.icon;
        const count = counts[card.key] ?? 0;
        return (
          <Tooltip key={card.key} title={card.label} arrow placement="top">
            <Box
              sx={{
                display: "flex", alignItems: "center", gap: 2,
                background: "#fff", borderRadius: "14px",
                border: "1px solid #F1F5F9",
                borderLeft: `4px solid ${card.borderColor}`,
                px: 2.5, py: 2,
                "@media (max-width: 600px)": { minWidth: 0, px: 1.5, py: 1.25, gap: 1.25 },
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                transition: "box-shadow 0.2s, transform 0.2s",
                cursor: "default",
                "&:hover": { boxShadow: "0 4px 16px rgba(0,0,0,0.10)", transform: "translateY(-2px)" },
              }}
            >
              <Box sx={{ width: 44, height: 44, borderRadius: "12px", backgroundColor: card.iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, "@media (max-width: 600px)": { width: 34, height: 34 } }}>
                <Icon sx={{ fontSize: 22, color: card.iconColor, "@media (max-width: 600px)": { fontSize: 17 } }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontSize: "1.7rem", fontWeight: 800, lineHeight: 1.1, color: "#0F172A", letterSpacing: "-0.5px", "@media (max-width: 600px)": { fontSize: "1.3rem" } }}>
                  <ValeurKpi valeur={count} chargement={chargement} couleur={card.borderColor} />
                </Typography>
                <Typography sx={{ fontSize: "0.73rem", color: "#64748B", fontWeight: 500, mt: 0.2, lineHeight: 1.3 }}>
                  {card.label}
                </Typography>
              </Box>
            </Box>
          </Tooltip>
        );
      })}
    </Box>
  );
};

export default DossierKPIBar;
