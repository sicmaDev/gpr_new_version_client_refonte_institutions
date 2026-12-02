import React, { useEffect, useMemo, useRef, useState } from "react";

// Sélecteur de points de service en arbre (Direction > Agence > Guichet) pour les filtres de rapport.
// Cocher un point de service coche aussi tous ceux qui lui sont rattachés ; on peut ensuite en décocher.
// Seuls les points de service reçus dans « points » sont affichés : le périmètre de l'utilisateur est respecté.

const normaliser = (t) => (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Construit l'arbre à partir des points autorisés ; un point dont le parent n'est pas autorisé devient une racine.
// Les rattachements en boucle sont placés en racine pour que l'arbre ne tourne jamais sans fin.
const construireArbre = (points) => {
  const ids = new Set(points.map((p) => p.id));
  const enfants = new Map();
  const racines = [];
  points.forEach((p) => {
    const parent = p.direction_id;
    if (parent != null && parent !== "" && parent !== p.id && ids.has(parent)) {
      if (!enfants.has(parent)) enfants.set(parent, []);
      enfants.get(parent).push(p);
    } else {
      racines.push(p);
    }
  });
  const atteints = new Set();
  const pile = [...racines];
  while (pile.length) {
    const p = pile.pop();
    if (atteints.has(p.id)) continue;
    atteints.add(p.id);
    (enfants.get(p.id) || []).forEach((e) => pile.push(e));
  }
  points.forEach((p) => { if (!atteints.has(p.id)) racines.push(p); });
  const tri = (a, b) => (a.libelle || "").localeCompare(b.libelle || "", "fr");
  racines.sort(tri);
  enfants.forEach((l) => l.sort(tri));
  return { racines, enfants };
};

// Tous les rattachés d'un point (tous niveaux), sans boucle
const descendants = (id, enfants) => {
  const out = [];
  const vus = new Set([id]);
  const pile = [...(enfants.get(id) || [])];
  while (pile.length) {
    const p = pile.pop();
    if (vus.has(p.id)) continue;
    vus.add(p.id);
    out.push(p.id);
    (enfants.get(p.id) || []).forEach((e) => pile.push(e));
  }
  return out;
};

// Résumé lisible d'une sélection, par ex. « Direction Ouest (et ses 6 rattachés), Agence A »
export const resumePointsService = (ids, points) => {
  const choisis = new Set(ids || []);
  if (!choisis.size) return "";
  const parId = new Map((points || []).map((p) => [p.id, p]));
  const { enfants } = construireArbre(points || []);
  const morceaux = [];
  (ids || []).forEach((id) => {
    const p = parId.get(id);
    if (!p) return;
    const tous = descendants(id, enfants);
    // déjà résumé par son parent (sauf rattachement en boucle, où chacun est affiché)
    if (p.direction_id != null && choisis.has(p.direction_id) && p.direction_id !== p.id && !tous.includes(p.direction_id)) return;
    const pris = tous.filter((d) => choisis.has(d)).length;
    if (tous.length === 0) morceaux.push(p.libelle);
    else if (pris === tous.length) morceaux.push(tous.length === 1 ? `${p.libelle} (et son rattaché)` : `${p.libelle} (et ses ${tous.length} rattachés)`);
    else if (pris > 0) morceaux.push(`${p.libelle} (et ${pris} de ses ${tous.length} rattachés)`);
    else morceaux.push(p.libelle);
  });
  // Points choisis dont le parent n'est pas connu ici (hors liste) : affichés tels quels
  (ids || []).forEach((id) => { if (!parId.has(id)) morceaux.push(String(id)); });
  return morceaux.join(", ");
};

const CaseACocher = ({ coche, partiel, onChange, libelle }) => {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = partiel && !coche; }, [partiel, coche]);
  return (
    <input ref={ref} type="checkbox" checked={coche} onChange={onChange} aria-label={libelle}
      style={{ width: 16, height: 16, margin: 0, cursor: "pointer", accentColor: "var(--gpr-primary, #005081)", position: "static", opacity: 1, pointerEvents: "auto" }} />
  );
};

const TYPES = { DIRECTION: "Direction", AGENCE: "Agence", GUICHET: "Guichet" };

const SelecteurPointsService = ({ points = [], value = [], onChange, placeholder = "Tous" }) => {
  const [ouvert, setOuvert] = useState(false);
  const [deplies, setDeplies] = useState(() => new Set());
  const [recherche, setRecherche] = useState("");

  const { racines, enfants } = useMemo(() => construireArbre(points), [points]);
  const choisis = useMemo(() => new Set(value || []), [value]);
  const resume = useMemo(() => resumePointsService(value, points), [value, points]);

  const visibles = useMemo(() => {
    const q = normaliser(recherche.trim());
    if (!q) return null;
    const garde = new Set();
    const parcourir = (p, chemin) => {
      if (chemin.has(p.id)) return false;
      const suite = new Set(chemin).add(p.id);
      let ok = normaliser(p.libelle).includes(q);
      (enfants.get(p.id) || []).forEach((e) => { if (parcourir(e, suite)) ok = true; });
      if (ok) garde.add(p.id);
      return ok;
    };
    racines.forEach((r) => parcourir(r, new Set()));
    return garde;
  }, [recherche, racines, enfants]);

  const basculer = (p) => {
    const lot = [p.id, ...descendants(p.id, enfants)];
    const suivant = new Set(choisis);
    if (choisis.has(p.id)) lot.forEach((id) => suivant.delete(id));
    else lot.forEach((id) => suivant.add(id));
    // garde l'ordre des points de service pour un résultat stable
    onChange(points.map((x) => x.id).filter((id) => suivant.has(id)));
  };

  const deplier = (id) => setDeplies((prev) => {
    const n = new Set(prev);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });

  const ligne = (p, niveau, chemin) => {
    if (visibles && !visibles.has(p.id)) return null;
    if (chemin.has(p.id)) return null;
    const suite = new Set(chemin).add(p.id);
    const sous = enfants.get(p.id) || [];
    const montre = visibles ? true : deplies.has(p.id);
    const tous = descendants(p.id, enfants);
    const partiel = tous.some((d) => choisis.has(d));
    return (
      <React.Fragment key={p.id}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 8px", paddingLeft: 8 + niveau * 22, borderRadius: 6 }}>
          <button type="button" onClick={() => deplier(p.id)} disabled={!sous.length} aria-label={montre ? "Replier" : "Déplier"}
            style={{ width: 18, border: "none", background: "none", padding: 0, cursor: sous.length ? "pointer" : "default", color: "#64748b", fontSize: 12, visibility: sous.length ? "visible" : "hidden" }}>
            {montre ? "▾" : "▸"}
          </button>
          <CaseACocher coche={choisis.has(p.id)} partiel={partiel} onChange={() => basculer(p)} libelle={p.libelle} />
          <span onClick={() => basculer(p)} style={{ fontSize: 13, color: "#1e293b", cursor: "pointer", opacity: p.deleted ? 0.55 : 1 }}>{p.libelle}</span>
          <span style={{ fontSize: 11, color: "#94a3b8" }}>{TYPES[p.type] || ""}{sous.length ? ` · ${tous.length} rattaché${tous.length > 1 ? "s" : ""}` : ""}</span>
        </div>
        {montre && sous.map((e) => ligne(e, niveau + 1, suite))}
      </React.Fragment>
    );
  };

  return (
    <div style={{ width: "100%" }}>
      <button type="button" onClick={() => setOuvert((o) => !o)}
        style={{ width: "100%", minHeight: 38, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, textAlign: "left",
          padding: "6px 10px", background: "#fff", border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer", fontFamily: "inherit" }}>
        <span style={{ fontSize: 13, color: resume ? "#1e293b" : "#94a3b8", overflow: "hidden", textOverflow: "ellipsis" }}>{resume || placeholder}</span>
        <span style={{ fontSize: 12, color: "#64748b", flexShrink: 0 }}>{ouvert ? "▴" : "▾"}</span>
      </button>
      {ouvert && (
        <div style={{ marginTop: 6, border: "1px solid #e2e8f0", borderRadius: 8, background: "#fff", boxShadow: "0 4px 14px rgba(15,23,42,0.08)" }}>
          <div style={{ display: "flex", gap: 8, padding: 8, borderBottom: "1px solid #f1f5f9", flexWrap: "wrap" }}>
            <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher un point de service"
              style={{ flex: "1 1 160px", height: 32, border: "1px solid #e2e8f0", borderRadius: 6, padding: "0 8px", fontSize: 13, fontFamily: "inherit", margin: 0, boxSizing: "border-box" }} />
            <button type="button" onClick={() => setDeplies(new Set(points.map((p) => p.id)))}
              style={{ height: 32, border: "1px solid #e2e8f0", background: "#fff", borderRadius: 6, padding: "0 10px", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>Tout déplier</button>
            <button type="button" onClick={() => onChange([])} disabled={!choisis.size}
              style={{ height: 32, border: "1px solid #e2e8f0", background: "#fff", borderRadius: 6, padding: "0 10px", fontSize: 12, cursor: choisis.size ? "pointer" : "default", color: choisis.size ? "#b91c1c" : "#94a3b8", fontFamily: "inherit" }}>Tout décocher</button>
          </div>
          <div style={{ maxHeight: 280, overflowY: "auto", padding: "4px 0" }}>
            {points.length === 0 && <div style={{ padding: 12, fontSize: 13, color: "#94a3b8", textAlign: "center" }}>Aucun point de service</div>}
            {racines.map((r) => ligne(r, 0, new Set()))}
            {visibles && visibles.size === 0 && <div style={{ padding: 12, fontSize: 13, color: "#94a3b8", textAlign: "center" }}>Aucun résultat</div>}
          </div>
          <div style={{ padding: "6px 10px", borderTop: "1px solid #f1f5f9", fontSize: 11.5, color: "#64748b" }}>
            Cocher un point de service coche aussi tous ceux qui lui sont rattachés.
          </div>
        </div>
      )}
    </div>
  );
};

export default SelecteurPointsService;
