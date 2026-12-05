import React from "react";
import IconButton from "@mui/material/IconButton";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import NoteAddOutlinedIcon from "@mui/icons-material/NoteAddOutlined";
import FolderCopyOutlinedIcon from "@mui/icons-material/FolderCopyOutlined";

// En-tête et onglets de l'assistant d'enregistrement.
// Sous 600 px : titre sur une ligne, sous-titre dessous, statut du brouillon écrit en orange à droite (sans cadre).

const TABS = [
  { key: "new",    label: "Nouveau dossier", Icon: NoteAddOutlinedIcon },
  { key: "drafts", label: "Brouillons",       Icon: FolderCopyOutlinedIcon },
];

const WizardEnTete = ({ title, subtitle, onBack, hasDraft, draftCount, activeTab, onTabChange }) => (
  <>
    <div
      className="flex items-center gap-3 max-[600px]:items-start max-[600px]:gap-2.5 max-[600px]:p-3"
      style={{ background: "white", borderBottom: "1px solid #e5e7eb", padding: "14px 24px", flexShrink: 0 }}
    >
      <IconButton size="small" onClick={onBack} sx={{ color: "#374151", mr: 0.5 }}>
        <ArrowBackIosNewIcon fontSize="small" />
      </IconButton>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="max-[600px]:text-[15px] max-[600px]:whitespace-nowrap max-[600px]:overflow-hidden max-[600px]:text-ellipsis max-[600px]:pt-1"
          style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>
          {title}
        </div>
        {subtitle && <div className="max-[600px]:text-[11.5px]" style={{ fontSize: 12, color: "#94a3b8", marginTop: 1 }}>{subtitle}</div>}
      </div>
      {hasDraft && (
        <span
          className="max-[600px]:bg-transparent max-[600px]:border-0 max-[600px]:p-0 max-[600px]:mt-2 max-[600px]:text-[11.5px]"
          style={{
            fontSize: 11, fontWeight: 600, color: "#d97706",
            background: "#fef3c7", border: "1px solid #fde68a",
            borderRadius: 20, padding: "4px 12px",
            display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap", flexShrink: 0,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#f59e0b", flexShrink: 0 }} />
          {/* « Brouillon » seul sous 420 px pour que le titre tienne sur une ligne */}
          Brouillon<span className="max-[420px]:hidden">&nbsp;en cours</span>
        </span>
      )}
    </div>

    <div className="max-[600px]:px-0" style={{ background: "white", borderBottom: "1px solid #e5e7eb", padding: "0 24px" }}>
      <div style={{ display: "flex" }}>
        {TABS.map(tab => {
          const active = activeTab === tab.key;
          const count = tab.key === "drafts" ? draftCount : 0;
          return (
            <button
              key={tab.key}
              onClick={() => onTabChange?.(tab.key)}
              className="max-[600px]:flex-1 max-[600px]:justify-center max-[600px]:px-1.5 max-[600px]:text-[12.5px]"
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "12px 18px", border: "none", background: "transparent",
                cursor: "pointer", fontSize: 13, fontWeight: active ? 600 : 400,
                color: active ? "var(--gpr-primary, #005081)" : "#64748b",
                borderBottom: active ? "2px solid var(--gpr-primary, #005081)" : "2px solid transparent",
                transition: "all 0.15s",
              }}
            >
              <tab.Icon style={{ fontSize: 17, opacity: active ? 1 : 0.6 }} />
              {tab.label}
              {count > 0 && (
                <span style={{
                  fontSize: 11, fontWeight: 700,
                  background: active ? "#c5e4f3" : "#f1f5f9",
                  color: active ? "#004068" : "#64748b",
                  borderRadius: 20, padding: "1px 7px",
                }}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  </>
);

export default WizardEnTete;
