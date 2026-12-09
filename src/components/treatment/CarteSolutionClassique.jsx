import React from "react";
import EditNoteIcon from "@mui/icons-material/EditNote";
import SaveIcon from "@mui/icons-material/Save";
import { LoadingButton } from "@mui/lab";
import SolutionsSauvegardees from "./SolutionsSauvegardees";

// Sous 600 px : « Charger le brouillon », « Sauvegarder » et « Traiter » sur toute la largeur.
const pleineLargeurTelephone = { '@media (max-width: 600px)': { width: '100%', height: 40 } };

/**
 * Onglet Traitement › Classique : « Proposition de solution » (brouillon, sauvegarde, formulaire, bouton Traiter).
 */
const CarteSolutionClassique = ({
  treatForm, treatActionsVisible, draftSavedAt, onLoadDraft, onSaveDraft, loadingDraft,
  brouillons, onReprendreBrouillon, onSupprimerBrouillon, onTreat, loadingTreat,
}) => (
  <div className="bg-white rounded-xl" style={{ border: '1px solid #e5e7eb', overflow: 'hidden' }}>
    <div className="telephone:flex-wrap telephone:p-3" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: '1px solid #f1f5f9' }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <EditNoteIcon style={{ fontSize: 20, color: '#1d4ed8' }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>Proposition de solution</div>
        <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 1 }}>Solution proposée pour résoudre ce dossier</div>
      </div>
      <div className="telephone:basis-full telephone:items-stretch" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
        {treatActionsVisible && draftSavedAt && (
          <span style={{ fontSize: 11, color: '#64748b', fontStyle: 'italic' }}>
            Brouillon du {draftSavedAt}
          </span>
        )}
        <div className="telephone:flex-col" style={{ display: 'flex', gap: 8 }}>
          {treatActionsVisible && draftSavedAt && onLoadDraft && (
            <button
              onClick={onLoadDraft}
              className="telephone:w-full telephone:h-10"
              style={{
                padding: '7px 14px', borderRadius: 9,
                background: '#f0fdf4', border: '1.5px solid #22c55e',
                color: '#166534', fontWeight: 700, fontSize: 12,
                cursor: 'pointer', whiteSpace: 'nowrap',
              }}
            >
              ↩ Charger le brouillon
            </button>
          )}
          {treatActionsVisible && onSaveDraft && (
            <LoadingButton
              onClick={onSaveDraft}
              loading={loadingDraft}
              loadingPosition="end"
              endIcon={<SaveIcon />}
              variant="outlined"
              sx={{
                textTransform: 'initial',
                fontWeight: 700,
                fontSize: 13,
                borderRadius: 9,
                px: 2,
                borderColor: '#2563eb',
                color: '#2563eb',
                '&:hover': { borderColor: '#1d4ed8', background: '#eff6ff' },
                ...pleineLargeurTelephone,
              }}
            >
              Sauvegarder
            </LoadingButton>
          )}
        </div>
      </div>
    </div>
    {treatActionsVisible && brouillons.length > 0 && (
      <div style={{ paddingTop: 14 }}>
        <SolutionsSauvegardees versions={brouillons} onReprendre={onReprendreBrouillon} onSupprimer={onSupprimerBrouillon} />
      </div>
    )}
    <div className="treat-form-modern telephone:p-3" style={{ padding: '16px 18px' }}>
      {treatForm}
    </div>
    {treatActionsVisible && onTreat && (
      <div className="telephone:p-3" style={{ padding: '12px 18px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end' }}>
        <LoadingButton
          onClick={onTreat}
          loading={loadingTreat}
          loadingPosition="end"
          endIcon={<SaveIcon />}
          variant="contained"
          sx={{
            background: 'linear-gradient(135deg, #10b981, #059669)',
            textTransform: 'initial',
            fontWeight: 700,
            fontSize: 13,
            borderRadius: 9,
            px: 3,
            boxShadow: '0 2px 8px rgba(16,185,129,0.3)',
            '&:hover': { background: 'linear-gradient(135deg, #059669, #047857)' },
            '@media (max-width: 600px)': { width: '100%', height: 42 },
          }}
        >
          Traiter
        </LoadingButton>
      </div>
    )}
  </div>
);

export default CarteSolutionClassique;
