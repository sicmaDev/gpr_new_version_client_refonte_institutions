// Aide de l'IA pendant l'enregistrement d'un dossier (réclamation, dénonciation, suggestion) :
// analyse automatique du contenu, suggestion de catégorie et de motif, urgence, raisonnement.
// Rendu des captures de référence (Suggestion IA + Appliquer, « Analysé en Xs », blocs de raisonnement).
import React, { useCallback, useEffect, useRef, useState } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import RefreshIcon from "@mui/icons-material/Refresh";
import { analyserTexte, iaDisponible, nouveauNumeroAnalyse } from "../../apis/IA/IaApi";

const sansAccent = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Option d'une liste (react-select) qui correspond au libellé proposé par l'IA. */
export const optionPourSuggestion = (suggestion, options) => {
  if (!suggestion || !Array.isArray(options)) return null;
  const s = sansAccent(suggestion);
  return options.find((o) => sansAccent(o.label) === s)
    || options.find((o) => sansAccent(o.label).includes(s) || s.includes(sansAccent(o.label)))
    || null;
};

const memeLibelle = (a, b) => a && b && sansAccent(a) === sansAccent(b);

/** Niveau d'urgence lisible à partir de la valeur du Core IA. */
export const niveauUrgence = (u) => {
  const v = sansAccent(u);
  if (!v) return null;
  if (["grave", "high", "haute", "eleve", "elevee", "critique", "majeur", "urgent"].some((x) => v.includes(x)))
    return { libelle: "HAUTE", plein: "#ef4444", couleur: "#b91c1c", fond: "#fee2e2", bord: "#fca5a5" };
  if (["moyen", "medium", "moderee", "modere"].some((x) => v.includes(x)))
    return { libelle: "MOYENNE", plein: "#f59e0b", couleur: "#b45309", fond: "#fef3c7", bord: "#fcd34d" };
  return { libelle: "BASSE", plein: "#22c55e", couleur: "#15803d", fond: "#dcfce7", bord: "#86efac" };
};

/**
 * Analyse IA du contenu saisi : relancée 1 s après la dernière frappe, dès 15 caractères (comme l'ancienne version).
 * Renvoie l'état de l'analyse et de quoi la relancer.
 */
export const useAnalyseIa = ({ texte, nature = "RECLAMATION", actif = true }) => {
  const vide = {
    chargement: false, erreur: null, correlationId: null, secondes: 0,
    urgence: null, sentiment: null, resume: null, motsCles: [],
    raisonnementUrgence: "", raisonnementClassification: "", categorie: null, motif: null,
    dureeUrgence: null, dureeClassification: null, termine: false,
    historique: null,
  };
  const [etat, setEtat] = useState(vide);
  const [disponible, setDisponible] = useState(false);
  const dernierTexte = useRef("");
  const annulation = useRef(null);
  const debut = useRef(0);

  useEffect(() => {
    let actifLocal = true;
    iaDisponible().then((ok) => actifLocal && setDisponible(ok));
    return () => {
      actifLocal = false;
      annulation.current?.abort();
    };
  }, []);

  // Chronomètre pendant l'analyse.
  useEffect(() => {
    if (!etat.chargement) return undefined;
    const t = setInterval(() => setEtat((e) => ({ ...e, secondes: Math.round((Date.now() - debut.current) / 100) / 10 })), 300);
    return () => clearInterval(t);
  }, [etat.chargement]);

  const lancer = useCallback((contenu) => {
    annulation.current?.abort();
    const t = (contenu || "").trim();
    if (t.length < 15) {
      setEtat(vide);
      return;
    }
    const controle = new AbortController();
    annulation.current = controle;
    const correlationId = nouveauNumeroAnalyse();
    debut.current = Date.now();
    const ecoule = () => Math.round((Date.now() - debut.current) / 100) / 10;
    setEtat({ ...vide, chargement: true, correlationId });
    analyserTexte({ texte: t, nature, correlationId, signal: controle.signal }, {
      surBase: (b) => setEtat((e) => ({ ...e, sentiment: b.sentiment, motsCles: b.motsCles || [], resume: b.resume })),
      surUrgence: (u) => setEtat((e) => ({ ...e, urgence: u, dureeUrgence: e.dureeUrgence ?? ecoule() })),
      surRaisonnementUrgence: (m) => setEtat((e) => ({ ...e, raisonnementUrgence: e.raisonnementUrgence + m })),
      surRaisonnementClassification: (m) => setEtat((e) => ({ ...e, raisonnementClassification: e.raisonnementClassification + m })),
      surFin: (f) => setEtat((e) => ({
        ...e,
        chargement: false,
        termine: true,
        secondes: ecoule(),
        correlationId: f.correlationId || e.correlationId,
        categorie: f.categorie,
        motif: f.motif,
        urgence: f.urgence || e.urgence,
        sentiment: f.sentiment || e.sentiment,
        raisonnementClassification: f.raisonnement || e.raisonnementClassification,
        raisonnementUrgence: f.raisonnementUrgence || e.raisonnementUrgence,
        dureeClassification: Math.max(0, Math.round((ecoule() - (e.dureeUrgence || 0)) * 10) / 10),
        historique: f.historique || null,
      })),
      surErreur: (m) => setEtat((e) => ({ ...e, chargement: false, erreur: m })),
    });
  }, [nature]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!actif || !disponible) return undefined;
    const t = (texte || "").trim();
    if (t === dernierTexte.current) return undefined;
    const minuteur = setTimeout(() => {
      dernierTexte.current = t;
      lancer(t);
    }, 1000);
    return () => clearTimeout(minuteur);
  }, [texte, actif, disponible, lancer]);

  const relancer = () => {
    dernierTexte.current = (texte || "").trim();
    lancer(texte);
  };
  const reinitialiser = () => {
    annulation.current?.abort();
    dernierTexte.current = "";
    setEtat(vide);
  };
  // Le contenu va être remplacé par un texte venant de l'IA (le résumé) : on le note comme déjà analysé,
  // pour que ce changement ne relance pas une analyse (l'analyse affichée reste celle du texte d'origine).
  const adopterTexte = (nouveau) => {
    dernierTexte.current = (nouveau || "").trim();
  };

  return { ...etat, disponible, relancer, reinitialiser, adopterTexte };
};

/** Encadré sous un champ : « Suggestion IA : X » (bleu) ou « L'IA suggère plutôt : X » (orange) + Appliquer. */
export const SuggestionIa = ({ suggestion, valeurActuelle, onAppliquer }) => {
  if (!suggestion || memeLibelle(suggestion, valeurActuelle)) return null;
  const divergent = !!valeurActuelle;
  const c = divergent
    ? { fond: "#fff7ed", bord: "#fdba74", texte: "#c2410c" }
    : { fond: "#e8f4fc", bord: "#99cde8", texte: "var(--gpr-primary-dark, #003d62)" };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, padding: "8px 12px", background: c.fond,
      border: `1px solid ${c.bord}`, borderRadius: 8 }}>
      <span style={{ fontSize: 16 }} aria-hidden>💡</span>
      <span style={{ flex: 1, fontSize: 13, fontWeight: 700, color: c.texte }}>
        {divergent ? `L'IA suggère plutôt : ${suggestion}` : `Suggestion IA : ${suggestion}`}
      </span>
      <button type="button" onClick={onAppliquer}
        style={{ background: "#fff", border: `1px solid ${divergent ? "#f97316" : "var(--gpr-primary, #005081)"}`, color: divergent ? "#c2410c" : "var(--gpr-primary, #005081)",
          borderRadius: 6, padding: "3px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
        Appliquer
      </button>
    </div>
  );
};

/** Étiquette à côté du libellé « Contenu » : GRAVITÉ : BASSE / MOYENNE / HAUTE (pastille pleine, texte blanc). */
export const BadgeUrgenceIa = ({ urgence }) => {
  const n = niveauUrgence(urgence);
  if (!n) return null;
  return (
    <span style={{ marginLeft: 10, padding: "1px 8px", borderRadius: 10, fontSize: 10.5, fontWeight: 800, letterSpacing: 0.3,
      color: "#fff", background: n.plein, verticalAlign: "middle" }}>
      GRAVITÉ : {n.libelle}
    </span>
  );
};

// ── Panneau « Analysé en Xs » (présentation de la version 1.3.4) ─────────────────────────────────────
// Police à chasse fixe pour tout le panneau, comme la capture de référence.
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";
const BLEU = "var(--gpr-primary, #005081)";
const VERT = "#2e7d32";

/** Petite flèche d'ouverture : « v » ouvert, « > » fermé. */
const Fleche = ({ ouvert, couleur = "#64748b" }) => (
  <span style={{ marginLeft: 6, fontSize: 12, color: couleur, fontWeight: 400 }}>{ouvert ? "v" : ">"}</span>
);

/** Texte cité : trait gris à gauche, italique (résumé et réflexion). */
const Citation = ({ children, couleur = "#334155" }) => (
  <div style={{ margin: "10px 0 6px", padding: "2px 0 2px 16px", borderLeft: "3px solid #cbd5e1", fontFamily: MONO,
    fontStyle: "italic", fontSize: 13, lineHeight: 1.75, color: couleur, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
    {children}
  </div>
);

/** Ligne « Libellé : #VALEUR » en gras (catégorie, motif, urgence). */
const LigneResultat = ({ libelle, valeur }) => (
  <div style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: "#1e293b", marginTop: 8, overflowWrap: "anywhere" }}>
    {libelle} : #{valeur}
  </div>
);

/**
 * Détail de l'analyse historique (champ analyse_approfondie_satisfaction du Core IA) : chiffres puis précédents.
 * h : ce que renvoie lireHistorique (IaApi.js).
 */
const DetailHistorique = ({ h }) => {
  const lignes = [
    ["Cas analogues satisfaits", h.nbCasSatisfaits],
    ["Motif dominant confirmé", h.motifDominant],
    ["Délai moyen de résolution réussie", h.delaiMoyenHeures != null ? `${h.delaiMoyenHeures} h` : null],
    ["Cause racine probable", h.causeRacine],
  ].filter(([, v]) => v !== null && v !== undefined && v !== "");
  return (
    <div style={{ paddingLeft: 20, marginTop: 8 }}>
      {lignes.map(([libelle, valeur]) => (
        <div key={libelle} style={{ fontSize: 12.5, color: "#334155", marginTop: 4, overflowWrap: "anywhere" }}>
          <span style={{ color: "#64748b" }}>{libelle} :</span> <strong>{valeur}</strong>
        </div>
      ))}
      {h.precedents.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: VERT }}>Précédents clés</div>
          {h.precedents.map((p, k) => (
            <div key={p.code || k} style={{ marginTop: 8, paddingLeft: 12, borderLeft: `3px solid ${VERT}33` }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1e293b" }}>
                #{p.code}{p.statut ? ` · ${p.statut}` : ""}{p.satisfaction ? ` · ${p.satisfaction}` : ""}
              </div>
              {p.resume && <div style={{ fontSize: 12.5, fontStyle: "italic", color: "#475569", marginTop: 2, lineHeight: 1.6 }}>{p.resume}</div>}
              {p.resolution && (
                <div style={{ fontSize: 12.5, color: "#334155", marginTop: 2, lineHeight: 1.6 }}>
                  <span style={{ color: "#64748b" }}>Résolution :</span> {p.resolution}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/** Icône « tendance » de l'analyse historique (petit graphique dessiné, sans dépendance). */
const IconeTendance = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={VERT} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <polyline points="3 17 9 11 13 15 21 7" />
    <polyline points="15 7 21 7 21 13" />
  </svg>
);

/**
 * Panneau d'analyse IA au-dessus du Contenu :
 *   ● Analysé en Xs v                                    ⟳
 *     Résumé automatique          [Remplacer le contenu par le résumé IA]
 *       « résumé »
 *     Analyse de la classification v
 *       Réflexion : Xs v
 *         raisonnement
 *       Catégorie suggérée : #…   Motif suggéré : #…   Urgence analysée : #…
 *     - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
 *     ↗ Analyse historique & Taux de satisfaction >         Satisfaction : 95.0%
 *
 * analyse            : ce que renvoie useAnalyseIa
 * onRemplacerContenu : (texte) => void ; sans elle, le bouton « Remplacer… » n'est pas affiché
 */
export const PanneauAnalyseIa = ({ analyse, onRemplacerContenu }) => {
  const [ouvert, setOuvert] = useState(true);              // tout le panneau
  const [classification, setClassification] = useState(true); // bloc « Analyse de la classification »
  const [reflexion, setReflexion] = useState(true);          // raisonnement dans ce bloc
  const [historiqueOuvert, setHistoriqueOuvert] = useState(false);
  if (!analyse || (!analyse.chargement && !analyse.termine && !analyse.erreur)) return null;

  const n = niveauUrgence(analyse.urgence);
  const h = analyse.historique;
  const point = analyse.erreur ? "#ef4444" : analyse.chargement ? "#f59e0b" : "#22c55e";
  const raisonnement = [analyse.raisonnementClassification, analyse.raisonnementUrgence].filter((x) => x && x.trim()).join("\n\n");
  const remplacer = () => {
    analyse.adopterTexte?.(analyse.resume); // pas de nouvelle analyse pour ce changement
    onRemplacerContenu(analyse.resume);
  };

  return (
    <div style={{ marginBottom: 10, fontFamily: MONO }}>
      {/* En-tête : état de l'analyse et bouton pour la relancer */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ color: point, fontSize: 12 }}>●</span>
        <span onClick={() => !analyse.erreur && setOuvert(!ouvert)}
          style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", cursor: analyse.erreur ? "default" : "pointer" }}>
          {analyse.erreur ? analyse.erreur : analyse.chargement ? `Analyse en cours… ${analyse.secondes}s` : `Analysé en ${analyse.secondes}s`}
          {!analyse.erreur && <Fleche ouvert={ouvert} />}
        </span>
        {analyse.chargement && <CircularProgress size={12} style={{ color: "#f59e0b" }} />}
        <span style={{ flex: 1 }} />
        {!analyse.chargement && (
          <button type="button" title="Relancer l'analyse IA" onClick={analyse.relancer}
            style={{ background: "none", border: "none", cursor: "pointer", color: BLEU, padding: 4, display: "flex" }}>
            <RefreshIcon style={{ fontSize: 22 }} />
          </button>
        )}
      </div>

      {ouvert && !analyse.erreur && (
        <div style={{ paddingLeft: 22, marginTop: 6 }}>
          {/* Résumé automatique */}
          {analyse.resume && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: BLEU }}>Résumé automatique</span>
                <span style={{ flex: 1 }} />
                {onRemplacerContenu && !analyse.chargement && (
                  <button type="button" onClick={remplacer}
                    style={{ background: "#e3f2fd", color: "#1565c0", border: "none", borderRadius: 6, padding: "4px 10px",
                      fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                    Remplacer le contenu par le résumé IA
                  </button>
                )}
              </div>
              <Citation>"{analyse.resume}"</Citation>
            </div>
          )}

          {/* Analyse de la classification : réflexion puis résultats */}
          <div>
            <span onClick={() => setClassification(!classification)} style={{ fontSize: 13.5, fontWeight: 700, color: BLEU, cursor: "pointer" }}>
              Analyse de la classification<Fleche ouvert={classification} />
            </span>
            {classification && (
              <div style={{ paddingLeft: 20, marginTop: 8 }}>
                {(raisonnement || analyse.chargement) && (
                  <>
                    <span onClick={() => setReflexion(!reflexion)} style={{ fontSize: 12.5, color: "#64748b", cursor: "pointer" }}>
                      Réflexion : {analyse.secondes}s<Fleche ouvert={reflexion} />
                    </span>
                    {reflexion && raisonnement && <Citation couleur="#64748b">{raisonnement}</Citation>}
                  </>
                )}
                {analyse.categorie && <LigneResultat libelle="Catégorie suggérée" valeur={analyse.categorie} />}
                {analyse.motif && <LigneResultat libelle="Motif suggéré" valeur={analyse.motif} />}
                {analyse.urgence && <LigneResultat libelle="Urgence analysée" valeur={n ? n.libelle : String(analyse.urgence).toUpperCase()} />}
              </div>
            )}
          </div>

          {/* Analyse historique & taux de satisfaction (seulement si l'IA l'a envoyée) */}
          {h && (
            <>
              <div style={{ borderTop: "1px dashed #cbd5e1", margin: "16px 0 12px" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span onClick={() => setHistoriqueOuvert(!historiqueOuvert)}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 700, color: VERT, cursor: "pointer" }}>
                  <IconeTendance />
                  Analyse historique &amp; Taux de satisfaction
                  <Fleche ouvert={historiqueOuvert} couleur={VERT} />
                </span>
                <span style={{ flex: 1 }} />
                {h.taux !== null && (
                  <span style={{ background: "#e8f5e9", color: VERT, borderRadius: 14, padding: "3px 10px", fontSize: 12.5, fontWeight: 700 }}>
                    Satisfaction : {h.taux.toFixed(1)}%
                  </span>
                )}
              </div>
              {historiqueOuvert && <DetailHistorique h={h} />}
            </>
          )}
        </div>
      )}
    </div>
  );
};
