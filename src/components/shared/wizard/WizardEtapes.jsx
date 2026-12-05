import React, { useState } from "react";
import LinearProgress from "@mui/material/LinearProgress";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";

// Colonne de gauche de l'assistant : progression, étapes, aperçu.
// Sous 900 px elle passe au-dessus du formulaire : étapes en ligne, aperçu résumé en une ligne (« Voir » pour le détail).

const libelle = { fontSize: 10, fontWeight: 700, letterSpacing: "1.2px", color: "#94a3b8", textTransform: "uppercase" };

const Etape = ({ s, i, currentStep }) => {
  const done   = i < currentStep;
  const active = i === currentStep;
  const locked = i > currentStep;
  return (
    <div
      className="flex items-center gap-2.5 max-[900px]:flex-1 max-[900px]:flex-col max-[900px]:gap-1.5 max-[900px]:text-center max-[900px]:px-1 max-[900px]:py-2 max-[600px]:py-1.5 max-[600px]:px-0.5"
      style={{
        padding: "10px 12px", borderRadius: 12,
        background: active ? "#e8f4fc" : "transparent",
        border: active ? "1.5px solid #99cde8" : "1.5px solid transparent",
        transition: "all 0.15s",
      }}
    >
      <div style={{
        width: 32, height: 32, borderRadius: 10, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: done ? "#dcfce7" : active ? "var(--gpr-primary, #005081)" : "#f1f5f9",
      }}>
        {done
          ? <CheckCircleIcon style={{ fontSize: 18, color: "#16a34a" }} />
          : active
            ? React.cloneElement(s.icon ?? <AssignmentOutlinedIcon />, { style: { fontSize: 18, color: "white" } })
            : React.cloneElement(s.icon ?? <RadioButtonUncheckedIcon />, { style: { fontSize: 17, color: "#cbd5e1" } })
        }
      </div>
      <div className="min-w-0 flex-1 max-[900px]:w-full">
        <div
          className={`max-[900px]:text-[12px] max-[600px]:text-[10.5px] ${active ? "" : "max-[600px]:hidden"}`}
          style={{
            fontSize: 13, fontWeight: active ? 700 : done ? 600 : 500,
            color: active ? "#004068" : done ? "#166534" : locked ? "#94a3b8" : "#374151",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}
        >
          {s.label}
        </div>
        {s.sublabel && (
          <div className="max-[900px]:hidden" style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>{s.sublabel}</div>
        )}
      </div>
      {active && (
        <ChevronRightIcon className="max-[900px]:hidden" style={{ fontSize: 16, color: "var(--gpr-primary, #005081)", flexShrink: 0 }} />
      )}
    </div>
  );
};

const Apercu = ({ apercu }) => {
  const [ouvert, setOuvert] = useState(false);
  const remplis = Object.entries(apercu).filter(([, v]) => v);
  if (Object.keys(apercu).length === 0) return null;
  const resume = remplis.slice(0, 2).map(([, v]) => v).join(" · ");

  return (
    <div>
      <div className="max-[900px]:hidden" style={{ ...libelle, marginBottom: 10 }}>Aperçu</div>
      {remplis.length > 0 && (
        <button
          type="button"
          onClick={() => setOuvert((o) => !o)}
          className="hidden max-[900px]:flex w-full items-center justify-between gap-2"
          style={{ padding: "8px 12px", border: "1px solid #e5e7eb", borderRadius: 10, background: "#f8fafc", fontSize: 12, color: "#374151", cursor: "pointer", textAlign: "left" }}
        >
          <span style={{ fontWeight: 600, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{resume}</span>
          <span style={{ color: "var(--gpr-primary, #005081)", fontWeight: 700, whiteSpace: "nowrap" }}>{ouvert ? "Masquer ▴" : "Voir ▾"}</span>
        </button>
      )}
      <div
        className={`flex flex-col gap-2 max-[900px]:mt-2.5 max-[900px]:px-1 ${ouvert ? "" : "max-[900px]:hidden"}`}
      >
        {remplis.map(([label, value]) => (
          <div key={label} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.8px", marginTop: 2, minWidth: 60 }}>
              {label}
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#374151", wordBreak: "break-word" }}>{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const WizardEtapes = ({ steps, currentStep, pct, apercu }) => (
  <div
    className="flex flex-col gap-5 max-[900px]:gap-2.5 max-[900px]:px-5 max-[900px]:py-3.5 max-[600px]:p-3 max-[900px]:border-0 max-[900px]:border-b max-[900px]:border-solid max-[900px]:border-gray-200"
    style={{ background: "white", borderRight: "1px solid #e5e7eb", padding: "24px 16px", overflowY: "auto" }}
  >
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={libelle}>Progression</div>
        <div style={{ fontSize: 11, fontWeight: 700, color: pct === 100 ? "#16a34a" : "var(--gpr-primary, #005081)" }}>{pct}%</div>
      </div>
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{
          borderRadius: 4, height: 6, marginBottom: "12px",
          backgroundColor: "#e5e7eb",
          "& .MuiLinearProgress-bar": {
            borderRadius: 4,
            background: pct >= 100
              ? "linear-gradient(90deg, #16a34a, #22c55e)"
              : "linear-gradient(90deg, var(--gpr-primary-dark, #003d62), var(--gpr-primary, #005081))",
            transition: "background 0.3s",
          },
        }}
      />
      <div className="flex flex-col gap-1 max-[900px]:flex-row max-[900px]:gap-1.5">
        {steps.map((s, i) => <Etape key={s.key} s={s} i={i} currentStep={currentStep} />)}
      </div>
    </div>
    <Apercu apercu={apercu} />
  </div>
);

export default WizardEtapes;
