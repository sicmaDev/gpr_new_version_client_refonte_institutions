import React from "react";
import { LoadingButton } from "@mui/lab";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SendIcon from "@mui/icons-material/Send";

// Boutons du bas de l'assistant. Sous 600 px : Précédent et Suivant côte à côte,
// « Sauvegarder brouillon » dessous sur toute la largeur (même bouton qu'en grand écran).

const fondPrincipal = "linear-gradient(135deg, var(--gpr-primary, #005081), var(--gpr-primary-dark, #004068))";

const WizardActions = ({ currentStep, isLastStep, onSaveDraft, onPrev, onNext, onSubmit, loadingSave, loadingSubmit }) => (
  <div
    className="flex items-center gap-3 max-[1200px]:px-5 max-[1200px]:py-3.5 max-[600px]:px-3 max-[600px]:py-2.5 max-[600px]:gap-2 max-[600px]:flex-wrap"
    style={{ background: "white", borderTop: "1px solid #e5e7eb", padding: "20px 32px", flexShrink: 0 }}
  >
    <LoadingButton
      onClick={onSaveDraft}
      loading={loadingSave}
      loadingPosition="start"
      startIcon={<SaveOutlinedIcon />}
      variant="outlined"
      className="max-[600px]:order-3 max-[600px]:basis-full"
      sx={{
        textTransform: "initial", borderRadius: 2.5, fontSize: 13,
        borderColor: "#e5e7eb", color: "#374151",
        "&:hover": { borderColor: "#94a3b8", background: "#f8fafc" },
      }}
    >
      Sauvegarder brouillon
    </LoadingButton>

    <div className="max-[600px]:hidden" style={{ flex: 1 }} />

    {currentStep > 0 && (
      <button
        onClick={onPrev}
        className="max-[600px]:flex-1 max-[600px]:justify-center max-[600px]:h-[42px]"
        style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "9px 18px", borderRadius: 10,
          border: "1.5px solid #e5e7eb", background: "white",
          color: "#374151", fontSize: 13, fontWeight: 500, cursor: "pointer",
        }}
      >
        <ArrowBackIcon style={{ fontSize: 16 }} />
        Précédent
      </button>
    )}

    {isLastStep ? (
      <LoadingButton
        onClick={onSubmit}
        loading={loadingSubmit}
        loadingPosition="end"
        endIcon={<SendIcon />}
        variant="contained"
        className="max-[600px]:flex-1 max-[600px]:h-[42px]"
        sx={{
          textTransform: "initial", borderRadius: 2.5, fontSize: 13, fontWeight: 700,
          background: fondPrincipal,
          color: "white !important",
          "& .MuiLoadingButton-loadingIndicator": { color: "white" },
          boxShadow: "0 2px 8px rgba(0,80,129,0.3)", px: 3,
          "&:hover": { background: "linear-gradient(135deg, #004068, #003a5c)", color: "white" },
          "&.Mui-disabled": { background: fondPrincipal, opacity: 0.7, color: "white !important" },
        }}
      >
        Soumettre le dossier
      </LoadingButton>
    ) : (
      <button
        onClick={onNext}
        className="max-[600px]:flex-1 max-[600px]:justify-center max-[600px]:h-[42px]"
        style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "9px 22px", borderRadius: 10, border: "none",
          background: fondPrincipal,
          color: "white", fontSize: 13, fontWeight: 600, cursor: "pointer",
          boxShadow: "0 2px 8px rgba(0,80,129,0.25)",
        }}
      >
        Suivant
        <ArrowForwardIcon style={{ fontSize: 16 }} />
      </button>
    )}
  </div>
);

export default WizardActions;
