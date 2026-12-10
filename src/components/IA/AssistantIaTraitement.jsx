// Aide de l'IA au traitement d'un dossier : urgence, sentiment, résumé automatique, solutions proposées
// (à appliquer au formulaire officiel), régénération et cas similaires.
// Bloc « Solutions recommandées par l'IA (RAG) » et fenêtre « Plaintes historiques utilisées par l'IA » :
// repris à l'identique de l'ancienne version (AiAssistantWidget).
import React, { useEffect, useMemo, useRef, useState } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import Button from "@mui/material/Button";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import HistoryIcon from "@mui/icons-material/History";
import InfoIcon from "@mui/icons-material/Info";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import { iaDisponible, nouveauNumeroAnalyse, proposerSolutions } from "../../apis/IA/IaApi";
import { niveauUrgence, useAnalyseIa } from "./AnalyseIaSaisie";
import { noterPropositionsIa, noterSolutionAppliqueeIa } from "./memoireIaTraitement";
import CasSimilaires from "./CasSimilairesIa";


const versOptions = (fin) => {
  if (!fin || typeof fin !== "object" || !Array.isArray(fin.options)) return [];
  return fin.options.map((o) => ({
    solution: o.titre && o.description ? `${o.titre} : ${o.description}` : (o.solution || o.description || o.titre || ""),
    commentaire: o.commentaire || o.justification || o.comment || "",
  })).filter((o) => o.solution);
};

// Format de secours « 1. Solution | Commentaire » (texte libre), comme l'ancienne version.
const depuisTexte = (texte) => String(texte || "").split(/(?=\d\.)/)
  .filter((s) => /^\d\./.test(s.trim()))
  .map((s) => {
    const [solution, commentaire] = s.replace(/^\d\.\s*/, "").split("|");
    return { solution: (solution || "").trim(), commentaire: (commentaire || "").trim() };
  }).filter((o) => o.solution).slice(0, 3);


/**
 * Après « Appliquer » (comme l'ancienne version) : défilement doux (800 ms) jusqu'au champ Solution
 * du formulaire officiel, puis le curseur est placé dedans.
 */
const allerAuFormulaire = () => {
  setTimeout(() => {
    const champ = [...document.querySelectorAll("#solution, #newSolution, #new_solution")].find((c) => c.offsetParent !== null);
    if (!champ) return;
    let conteneur = champ.parentElement;
    while (conteneur && conteneur !== document.body) {
      const s = window.getComputedStyle(conteneur);
      if (/(auto|scroll)/.test(s.overflowY) && conteneur.scrollHeight > conteneur.clientHeight) break;
      conteneur = conteneur.parentElement;
    }
    if (!conteneur || conteneur === document.body) conteneur = document.scrollingElement || document.documentElement;
    const haut = conteneur === document.scrollingElement || conteneur === document.documentElement ? 0 : conteneur.getBoundingClientRect().top;
    const depart = conteneur.scrollTop;
    const distance = champ.getBoundingClientRect().top - haut - 80;
    let debut = null;
    const animer = (t) => {
      if (debut === null) debut = t;
      const avance = Math.min((t - debut) / 800, 1);
      conteneur.scrollTop = depart + distance * (1 - Math.pow(1 - avance, 4));
      if (avance < 1) requestAnimationFrame(animer);
      else champ.focus();
    };
    requestAnimationFrame(animer);
  }, 50);
};

// Étiquette compacte sur une seule ligne : « Urgence : ● #MINEUR » (titre en normal, valeur en gras).
const Badge = ({ titre, valeur, couleur, fond }) => (
  <span className="telephone:min-w-0" style={{ display: "inline-flex", alignItems: "center", gap: 4, maxWidth: "100%",
    padding: "2px 10px", borderRadius: 999, background: fond, border: `1px solid ${couleur}33`,
    fontSize: 11.5, lineHeight: "18px", color: couleur, whiteSpace: "nowrap" }}>
    <span style={{ fontWeight: 600 }}>{titre} :</span>
    <span className="truncate" style={{ fontWeight: 800 }}>● #{String(valeur).toUpperCase()}</span>
  </span>
);


/**
 * claimId, texte (contenu du dossier), nature (RECLAMATION / DENUNCIATION), categorie et motif choisis,
 * analyse : résultat de l'IA enregistré avec le dossier ({ resume, sentiment, urgence, correlationId }),
 * peutTraiter : l'agent peut traiter (sinon solutions non générées), onAppliquer(solution, commentaire).
 */
const AssistantIaTraitement = ({ claimId, texte, nature = "RECLAMATION", categorie, motif, analyse, peutTraiter, onAppliquer }) => {
  const [disponible, setDisponible] = useState(false);
  const enregistree = !!(analyse && (analyse.resume || analyse.urgence));
  const analyseDirecte = useAnalyseIa({ texte, nature, actif: !enregistree });
  const a = enregistree ? analyse : {
    resume: analyseDirecte.resume, sentiment: analyseDirecte.sentiment, urgence: analyseDirecte.urgence,
    correlationId: analyseDirecte.correlationId, secondes: analyseDirecte.termine ? analyseDirecte.secondes : null,
    chargement: analyseDirecte.chargement,
  };

  const [options, setOptions] = useState([]);
  const [cas, setCas] = useState([]);
  // Raisonnement de l'IA : gardé avec la solution appliquée (pas affiché, comme sur les captures).
  const [, setRaisonnement] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [casOuvert, setCasOuvert] = useState(false);
  const annulation = useRef(null);
  const lance = useRef(false);

  useEffect(() => {
    let actif = true;
    iaDisponible().then((ok) => actif && setDisponible(ok));
    return () => { actif = false; annulation.current?.abort(); };
  }, []);

  const generer = () => {
    if (!texte || texte.trim().length < 5) return;
    annulation.current?.abort();
    const controle = new AbortController();
    annulation.current = controle;
    setEnCours(true); setErreur(null); setOptions([]); setRaisonnement("");
    let texteBrut = "";
    const terminer = () => setEnCours(false);
    proposerSolutions({
      correlation_id: a.correlationId || nouveauNumeroAnalyse(),
      texte,
      nature_dossier: nature,
      categorie: categorie || null,
      motif: motif || null,
      gravite: a.urgence || "MOYEN",
      urgence: a.urgence || "MOYEN",
      sentiment: a.sentiment || "neutre",
      top_k: 3,
      mode_controle_habilitation: "DESACTIVE",
    }, {
      surSources: (l) => setCas(Array.isArray(l) ? l : []),
      surRaisonnement: (m) => setRaisonnement((r) => r + m),
      surMorceau: (m) => { texteBrut += m; const o = depuisTexte(texteBrut); if (o.length) setOptions(o); },
      surFin: (fin) => {
        terminer();
        if (!fin) {
          setErreur("Le service d'assistance IA est temporairement inaccessible. Veuillez réessayer.");
          return;
        }
        if (typeof fin === "string") { setOptions(depuisTexte(fin)); return; }
        if (fin.raisonnement) setRaisonnement(fin.raisonnement);
        if (Array.isArray(fin.similar_claims) && fin.similar_claims.length) setCas(fin.similar_claims);
        const o = versOptions(fin);
        const l = o.length ? o : depuisTexte(fin.message || fin.solution);
        setOptions(l);
        noterPropositionsIa(claimId, { options: l, raisonnement: fin.raisonnement, categorie, motif, urgence: a.urgence });
      },
      surErreur: () => { terminer(); setErreur("Le service d'assistance IA est temporairement inaccessible. Veuillez réessayer."); },
    }, controle.signal);
  };

  // Solutions générées une fois, automatiquement, quand l'agent peut traiter le dossier.
  useEffect(() => {
    if (disponible && peutTraiter && !lance.current && texte && texte.trim().length >= 5) {
      lance.current = true;
      generer();
    }
  }, [disponible, peutTraiter, texte]); // eslint-disable-line react-hooks/exhaustive-deps

  const modifierCommentaire = (i, valeur) => setOptions((l) => l.map((o, j) => (j === i ? { ...o, commentaire: valeur } : o)));

  const appliquer = (o) => {
    noterSolutionAppliqueeIa(claimId, o);
    onAppliquer?.(o.solution, o.commentaire);
    allerAuFormulaire();
  };

  const n = niveauUrgence(a.urgence);
  const sentimentCouleur = useMemo(() => {
    const s = String(a.sentiment || "").toLowerCase();
    if (s.includes("neg")) return { c: "#b91c1c", f: "#fef2f2" };
    if (s.includes("pos")) return { c: "#15803d", f: "#f0fdf4" };
    return { c: "#334155", f: "#f1f5f9" };
  }, [a.sentiment]);

  if (!disponible) return null;

  // Sous 600 px : marges réduites, titre au-dessus des badges, boutons sur toute la largeur.

  return (
    <div className="bg-white rounded-xl telephone:p-3" style={{ border: "1px solid #e5e7eb", padding: "16px 20px", marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", paddingBottom: 12, borderBottom: "1px solid #f1f5f9" }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <AutoAwesomeIcon style={{ color: "var(--gpr-primary, #005081)", fontSize: 20 }} />
        </div>
        <div className="telephone:min-w-0" style={{ flex: 1, minWidth: 220 }}>
          <div className="telephone:text-[14.5px]" style={{ fontSize: 16, fontWeight: 600, color: "#1e293b" }}>Analyse de sentiment et solutions proposées</div>
          <div style={{ fontSize: 12.5, color: "#64748b" }}>Proposées par l'IA à partir des dossiers déjà traités de l'institution</div>
        </div>
        {a.urgence && <Badge titre="Urgence" valeur={a.urgence} couleur={n?.couleur || "#334155"} fond={n?.fond || "#f1f5f9"} />}
        {a.sentiment && <Badge titre="Sentiment" valeur={a.sentiment} couleur={sentimentCouleur.c} fond={sentimentCouleur.f} />}
        {a.chargement && <span style={{ fontSize: 12.5, color: "#64748b" }}><CircularProgress size={11} /> Analyse…</span>}
        {a.secondes != null && !a.chargement && <span style={{ fontSize: 12.5, color: "#64748b" }}>• Analysé en {a.secondes}s</span>}
      </div>

      {a.resume && (
        <div className="telephone:px-3" style={{ margin: "14px 0", padding: "10px 16px", borderLeft: "4px solid #0284c7", background: "#f8fafc", borderRadius: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#0369a1", letterSpacing: 0.4, marginBottom: 4 }}>RÉSUMÉ AUTOMATIQUE</div>
          <div style={{ fontStyle: "italic", fontSize: 14, color: "#334155" }}>« {a.resume} »</div>
        </div>
      )}

      {/* Solutions RAG recommandées (rendu de l'ancienne version) */}
      <div style={{ marginTop: 15 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 15, flexWrap: "wrap", gap: 8 }}>
          <div style={{ fontWeight: "bold", fontSize: 14, color: "var(--gpr-primary, #005081)", display: "flex", alignItems: "center" }}>
            <LightbulbIcon style={{ marginRight: 8, fontSize: 18 }} />
            Solutions recommandées par l'IA (RAG)
          </div>
          {cas.length > 0 && (
            <Button variant="outlined" size="small" startIcon={<HistoryIcon style={{ fontSize: 16 }} />}
              onClick={(e) => { e.preventDefault(); setCasOuvert(true); }}
              className="telephone:w-full"
              style={{ textTransform: "none", borderRadius: 8, borderColor: "var(--gpr-primary, #005081)", color: "var(--gpr-primary, #005081)", fontWeight: 600 }}>
              Voir les cas similaires ({cas.length})
            </Button>
          )}
        </div>

        {options.length > 0 && cas.length === 0 && !enCours && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 4, backgroundColor: "#f5f5f5",
            border: "1px solid #e0e0e0", color: "#616161", fontSize: 12, marginBottom: 15 }}>
            <InfoIcon style={{ fontSize: 16, color: "#757575" }} />
            <span>Aucun précédent historique direct trouvé dans la base pour ce litige. Solutions issues de l'assistance décisionnelle générale de l'IA.</span>
          </div>
        )}

        {erreur && !enCours && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 4, backgroundColor: "#ffebee",
            border: "1px solid #ef5350", color: "#c62828", fontSize: 12, marginBottom: 12 }}>
            <ErrorOutlineIcon style={{ fontSize: 16, color: "#c62828" }} />
            <span>{erreur}</span>
          </div>
        )}

        {!peutTraiter && options.length === 0 && !enCours ? (
          <div style={{ fontSize: 13, color: "#757575" }}>Les solutions sont proposées à l'agent qui traite le dossier.</div>
        ) : enCours && options.length === 0 ? (
          <div style={{ display: "flex", alignItems: "center", color: "#757575", fontSize: 13, padding: 15 }}>
            <CircularProgress size={16} style={{ marginRight: 10, color: "var(--gpr-primary, #005081)" }} />
            <span>Recherche sémantique et génération des solutions en cours...</span>
          </div>
        ) : options.length === 0 ? (
          <button type="button" onClick={generer}
            style={{ textTransform: "none", backgroundColor: "var(--gpr-primary, #005081)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600,
              fontSize: 13, padding: "7px 16px", cursor: "pointer" }}>
            {erreur ? "Réessayer la génération" : "Générer les solutions"}
          </button>
        ) : null}

        {options.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 15, marginTop: 15 }}>
            {options.map((o, i) => (
              <div key={i} className="telephone:p-3" style={{ padding: 15, borderRadius: 12, backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div style={{ fontWeight: "bold", color: "var(--gpr-primary, #005081)", fontSize: 11, letterSpacing: 1, textTransform: "uppercase" }}>
                    Option {i + 1}
                  </div>
                </div>

                <div style={{ fontSize: 13, color: "#212121", marginBottom: 12, lineHeight: 1.5 }}>
                  <strong style={{ color: "#424242" }}>Solution :</strong> {o.solution}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, fontWeight: 600, color: "#757575", display: "block", marginBottom: 4 }}>
                    Commentaires / Observations de clôture
                  </label>
                  <textarea className="browser-default" value={o.commentaire} onChange={(e) => modifierCommentaire(i, e.target.value)}
                    style={{ width: "100%", minHeight: 50, border: "1px solid #cbd5e1", borderRadius: 8, padding: "8px 10px", fontSize: 13,
                      fontFamily: "inherit", resize: "vertical", boxSizing: "border-box", background: "#fff" }} />
                </div>

                {peutTraiter && (
                  <div className="telephone:flex-wrap telephone:gap-2" style={{ color: "var(--gpr-primary-dark, #003d62)", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: "#e8f4fc",
                    padding: "8px 12px", borderRadius: 10, border: "1px solid #99cde8", boxSizing: "border-box", marginTop: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", minWidth: 0 }}>
                      <CheckCircleOutlineIcon style={{ fontSize: 16, marginRight: 8, flexShrink: 0 }} />
                      <span style={{ fontWeight: 500 }}>Appliquer cette solution au formulaire officiel</span>
                    </div>
                    <button type="button" disabled={!o.commentaire.trim()} onClick={() => appliquer(o)}
                      className="telephone:w-full telephone:justify-center telephone:h-9"
                      style={{ textTransform: "none", backgroundColor: o.commentaire.trim() ? "var(--gpr-primary, #005081)" : "#94a3b8", color: "#fff", border: "none",
                        borderRadius: 8, fontSize: 11.5, fontWeight: 600, padding: "0 14px", height: 28, lineHeight: "28px", display: "flex",
                        alignItems: "center", cursor: o.commentaire.trim() ? "pointer" : "not-allowed", boxShadow: "0 2px 2px rgba(0,0,0,0.14)" }}>
                      Appliquer
                    </button>
                  </div>
                )}
              </div>
            ))}

            {peutTraiter && !enCours && (
              <div style={{ display: "flex", justifyContent: "flex-start", marginTop: 5 }}>
                <button type="button" onClick={generer}
                  style={{ textTransform: "none", fontSize: 12, color: "var(--gpr-primary, #005081)", padding: 0, fontWeight: 600, display: "inline-flex",
                    alignItems: "center", cursor: "pointer", background: "none", border: "none" }}>
                  <AutorenewIcon style={{ fontSize: 16, marginRight: 5 }} />
                  Régénérer d'autres solutions
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <CasSimilaires ouvert={casOuvert} onFermer={() => setCasOuvert(false)} cas={cas} nature={nature} />
    </div>
  );
};

export default AssistantIaTraitement;
