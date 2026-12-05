import React from "react";
import FolderCopyOutlinedIcon from "@mui/icons-material/FolderCopyOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import WizardEnTete from "./wizard/WizardEnTete";
import WizardEtapes from "./wizard/WizardEtapes";
import WizardActions from "./wizard/WizardActions";

/**
 * Wizard multi-step form layout (enregistrement d'une réclamation, d'une dénonciation, d'une suggestion).
 * Responsive selon la maquette maquettes/enregistrement-reclamation-responsive.html :
 * colonne des étapes 280 px, 240 px sous 1200 px, barre d'étapes au-dessus du formulaire sous 900 px,
 * une colonne et boutons pleine largeur sous 600 px.
 *
 * Props:
 *   title, subtitle        - page header text
 *   onBack                 - back button handler
 *   hasDraft               - boolean - shows "Brouillon en cours" badge
 *   draftCount             - number of saved drafts
 *   activeTab              - "new" | "drafts"
 *   onTabChange            - (tab) => void
 *   steps                  - [{ key, label, sublabel, icon: ReactNode }]
 *   currentStep            - 0-based index
 *   completionPercent      - 0-100, drives the progress bar
 *   apercu                 - { [label]: value } object for live preview
 *   onSaveDraft            - () => void
 *   onNext                 - () => void
 *   onPrev                 - () => void
 *   isLastStep             - boolean
 *   onSubmit               - () => void
 *   loadingSave            - boolean
 *   loadingSubmit          - boolean
 *   children               - current step content
 *   draftsContent          - JSX shown in "Brouillons" tab
 */

// Styles du formulaire de l'étape ; sous 600 px, les lignes du récapitulatif (classe wz-recap-ligne)
// mettent le libellé au-dessus de la valeur.
const STYLE_CONTENU = `
  .wz-content label { font-weight: 600; color: #374151; }
  .wz-content .react-select__placeholder { color: #9ca3af; font-weight: 400; }
  .wz-content .react-select__single-value { font-weight: 600; }
  .wz-content textarea, .wz-content input[type="text"],
  .wz-content input[type="email"] { font-weight: 500; }
  @media (max-width: 600px) {
    .wz-content .wz-recap-ligne { flex-direction: column; gap: 2px; }
    .wz-content .wz-recap-ligne > span:first-child { width: auto !important; font-size: 11.5px !important; }
  }
`;

const CarteEtape = ({ step, currentStep, total }) => (
  <div className="max-[1200px]:px-5 max-[1200px]:pt-5 max-[600px]:px-3 max-[600px]:pt-3" style={{ padding: "24px 28px 0" }}>
    <div
      className="max-[600px]:px-3.5 max-[600px]:py-3 max-[600px]:mb-3 max-[600px]:gap-2.5"
      style={{
        background: "white", borderRadius: 16, padding: "16px 22px",
        border: "1px solid #e5e7eb", marginBottom: 20,
        display: "flex", alignItems: "center", gap: 14,
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{
        width: 42, height: 42, borderRadius: 12, flexShrink: 0,
        background: "linear-gradient(135deg, #e8f4fc, #c5e4f3)",
        border: "1.5px solid #99cde8",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {step.icon
          ? React.cloneElement(step.icon, { style: { fontSize: 22, color: "var(--gpr-primary, #005081)" } })
          : <AssignmentOutlinedIcon style={{ fontSize: 22, color: "var(--gpr-primary, #005081)" }} />
        }
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{step.label}</div>
        {step.sublabel && <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{step.sublabel}</div>}
      </div>
      <div style={{ fontSize: 11, color: "#64748b", background: "#f1f5f9", borderRadius: 20, padding: "3px 10px", fontWeight: 600, whiteSpace: "nowrap" }}>
        {currentStep + 1} / {total}
      </div>
    </div>
  </div>
);

const OngletBrouillons = ({ draftsContent, draftCount }) => (
  <div className="max-[600px]:p-3" style={{ flex: 1, padding: 24, display: "flex", flexDirection: "column" }}>
    {draftsContent ?? (
      <div style={{ textAlign: "center", padding: 60, color: "#94a3b8" }}>
        <FolderCopyOutlinedIcon style={{ fontSize: 48, marginBottom: 12, opacity: 0.4 }} />
        <div style={{ fontSize: 14, fontWeight: 600 }}>Aucun brouillon</div>
      </div>
    )}
    {/* Aide toujours en bas de l'onglet, quel que soit le nombre de brouillons */}
    {draftCount > 0 && (
      <p style={{ margin: "auto 0 0", paddingTop: 16, fontSize: 12, color: "#94a3b8", textAlign: "center" }}>
        Cliquez sur un brouillon pour le reprendre dans « Nouveau dossier ».
      </p>
    )}
  </div>
);

const WizardLayout = ({
  title = "Dossier",
  subtitle = "",
  onBack,
  hasDraft = false,
  draftCount = 0,
  activeTab = "new",
  onTabChange,
  steps = [],
  currentStep = 0,
  completionPercent,
  apercu = {},
  onSaveDraft,
  onNext,
  onPrev,
  isLastStep = false,
  onSubmit,
  loadingSave = false,
  loadingSubmit = false,
  children,
  draftsContent,
}) => {
  const step = steps[currentStep] ?? {};
  const pct  = completionPercent ?? Math.round((currentStep / Math.max(steps.length - 1, 1)) * 100);

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", flexDirection: "column" }}>
      <WizardEnTete
        title={title} subtitle={subtitle} onBack={onBack}
        hasDraft={hasDraft} draftCount={draftCount}
        activeTab={activeTab} onTabChange={onTabChange}
      />

      {activeTab === "drafts" ? (
        <OngletBrouillons draftsContent={draftsContent} draftCount={draftCount} />
      ) : (
        <div className="grid grid-cols-[280px_1fr] max-[1200px]:grid-cols-[240px_1fr] max-[900px]:grid-cols-1" style={{ flex: 1, overflow: "hidden" }}>
          <WizardEtapes steps={steps} currentStep={currentStep} pct={pct} apercu={apercu} />

          <div style={{ display: "flex", flexDirection: "column", overflowY: "auto", minWidth: 0 }}>
            <CarteEtape step={step} currentStep={currentStep} total={steps.length} />

            <div className="max-[1200px]:px-5 max-[1200px]:pb-5 max-[600px]:px-3 max-[600px]:pb-3" style={{ flex: 1, padding: "0 28px 24px" }}>
              <style>{STYLE_CONTENU}</style>
              <div className="wz-content max-[600px]:px-3.5 max-[600px]:py-4 max-[600px]:rounded-xl" style={{
                background: "white", borderRadius: 16, padding: "24px",
                border: "1px solid #e5e7eb",
                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                minHeight: 300,
              }}>
                {children}
              </div>
            </div>

            <WizardActions
              currentStep={currentStep} isLastStep={isLastStep}
              onSaveDraft={onSaveDraft} onPrev={onPrev} onNext={onNext} onSubmit={onSubmit}
              loadingSave={loadingSave} loadingSubmit={loadingSubmit}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default WizardLayout;
