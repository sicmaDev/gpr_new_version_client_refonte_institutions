import React, { useMemo, useState } from "react";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import BusinessIcon from "@mui/icons-material/Business";
import StoreIcon from "@mui/icons-material/Store";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import EditIcon from "@mui/icons-material/Edit";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SearchIcon from "@mui/icons-material/Search";

// Vue en arbre des points de service (lecture seule) : Direction > Agence > Guichet, avec le RA et le nombre
// d'utilisateurs de chacun, et les rattachements incohérents (parent introuvable, boucle) mis à part.

const TYPES = {
  DIRECTION: { libelle: "Direction", couleur: "#6D28D9", fond: "#EDE9FE", Icone: BusinessIcon },
  AGENCE: { libelle: "Agence", couleur: "#065F46", fond: "#D1FAE5", Icone: StoreIcon },
  GUICHET: { libelle: "Guichet", couleur: "#B45309", fond: "#FEF3C7", Icone: PointOfSaleIcon },
};

const normaliser = (t) => (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const pastille = (texte, couleur, fond) => (
  <span style={{ fontSize: 11, fontWeight: 700, color: couleur, background: fond, borderRadius: 6, padding: "2px 7px", whiteSpace: "nowrap" }}>
    {texte}
  </span>
);

const ArbrePointsService = ({ items = [], users = [], onEdit }) => {
  const [ouverts, setOuverts] = useState(() => new Set());
  const [recherche, setRecherche] = useState("");

  const donnees = useMemo(() => {
    const parId = new Map(items.map((sp) => [sp.id, sp]));
    const enfants = new Map();
    const racines = [];
    const parentIntrouvable = new Set();
    items.forEach((sp) => {
      const p = sp.direction_id;
      if (p === null || p === undefined || p === "") {
        racines.push(sp);
      } else if (p === sp.id) {
        parentIntrouvable.add(sp.id); // rattaché à lui-même : traité comme un rattachement incohérent
        racines.push(sp);
      } else if (!parId.has(p)) {
        parentIntrouvable.add(sp.id);
        racines.push(sp);
      } else {
        if (!enfants.has(p)) enfants.set(p, []);
        enfants.get(p).push(sp);
      }
    });
    // Points de service inaccessibles depuis une racine : ils forment une boucle (A sous B, B sous A)
    const atteints = new Set();
    const pile = [...racines];
    while (pile.length) {
      const sp = pile.pop();
      if (atteints.has(sp.id)) continue;
      atteints.add(sp.id);
      (enfants.get(sp.id) || []).forEach((e) => pile.push(e));
    }
    const enBoucle = items.filter((sp) => !atteints.has(sp.id));

    const utilisateurs = new Map();
    users.filter((u) => !u.deleted && u.servicePointDto?.id != null).forEach((u) => {
      const id = u.servicePointDto.id;
      if (!utilisateurs.has(id)) utilisateurs.set(id, { nombre: 0, ra: [] });
      const e = utilisateurs.get(id);
      e.nombre += 1;
      if (u.ra === true) e.ra.push(u.firstAndLastName);
    });

    const tri = (a, b) => (a.libelle || "").localeCompare(b.libelle || "", "fr");
    racines.sort(tri);
    enfants.forEach((l) => l.sort(tri));
    return { parId, enfants, racines, parentIntrouvable, enBoucle: enBoucle.sort(tri), utilisateurs };
  }, [items, users]);

  // Recherche : on garde un point de service s'il correspond ou si un de ses descendants correspond
  const visibles = useMemo(() => {
    const q = normaliser(recherche.trim());
    if (!q) return null;
    const garde = new Set();
    const parcourir = (sp, chemin) => {
      if (chemin.has(sp.id)) return false;
      const suite = new Set(chemin).add(sp.id);
      let ok = normaliser(sp.libelle).includes(q) || normaliser(sp.description).includes(q);
      (donnees.enfants.get(sp.id) || []).forEach((e) => { if (parcourir(e, suite)) ok = true; });
      if (ok) garde.add(sp.id);
      return ok;
    };
    donnees.racines.forEach((r) => parcourir(r, new Set()));
    donnees.enBoucle.forEach((sp) => { if (normaliser(sp.libelle).includes(q)) garde.add(sp.id); });
    return garde;
  }, [recherche, donnees]);

  const basculer = (id) => setOuverts((prev) => {
    const n = new Set(prev);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });
  const toutDeplier = () => setOuverts(new Set(items.map((sp) => sp.id)));
  const toutReplier = () => setOuverts(new Set());

  const ligne = (sp, niveau, chemin, dansBoucle) => {
    if (visibles && !visibles.has(sp.id)) return null;
    const enfants = dansBoucle ? [] : (donnees.enfants.get(sp.id) || []);
    const ouvert = visibles ? true : ouverts.has(sp.id);
    const type = TYPES[sp.type] || { libelle: sp.type || "-", couleur: "#475569", fond: "#F1F5F9", Icone: StoreIcon };
    const { Icone } = type;
    const u = donnees.utilisateurs.get(sp.id) || { nombre: 0, ra: [] };
    const parent = donnees.parId.get(sp.direction_id);
    const alertes = [];
    if (sp.direction_id === sp.id) alertes.push("Rattaché à lui-même");
    else if (donnees.parentIntrouvable.has(sp.id)) alertes.push("Point de service de rattachement introuvable");
    if (dansBoucle) alertes.push("Rattachement en boucle");
    if (!sp.deleted && parent?.deleted) alertes.push("Rattaché à un point de service désactivé");
    const suite = new Set(chemin).add(sp.id);

    return (
      <React.Fragment key={sp.id}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.9, pr: 1, pl: `${8 + niveau * 26}px`, borderBottom: "1px solid #f1f5f9",
          opacity: sp.deleted ? 0.55 : 1, "&:hover": { background: "#f8fafc" },
          "@media (max-width: 600px)": { pl: `${4 + niveau * 14}px`, flexWrap: "wrap", rowGap: 0.25 } }}>
          <Box sx={{ width: 28, flexShrink: 0 }}>
            {enfants.length > 0 && (
              <IconButton size="small" onClick={() => basculer(sp.id)} aria-label={ouvert ? "Replier" : "Déplier"}>
                {ouvert ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
              </IconButton>
            )}
          </Box>
          <Box sx={{ width: 28, height: 28, borderRadius: 1.5, background: type.fond, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icone sx={{ fontSize: 16, color: type.couleur }} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, flexWrap: "wrap" }}>
              <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#0f172a", fontStyle: sp.deleted ? "italic" : "normal" }}>{sp.libelle}</Typography>
              {pastille(type.libelle, type.couleur, type.fond)}
              {sp.deleted && pastille("Désactivé", "#64748B", "#F1F5F9")}
              {enfants.length > 0 && <Typography component="span" sx={{ fontSize: 11.5, color: "#94a3b8" }}>{enfants.length} rattaché(s)</Typography>}
            </Box>
            {alertes.length > 0 && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.3 }}>
                <WarningAmberIcon sx={{ fontSize: 14, color: "#DC2626" }} />
                <Typography sx={{ fontSize: 12, color: "#DC2626", fontWeight: 600 }}>{alertes.join(" · ")}</Typography>
              </Box>
            )}
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0, flexWrap: "wrap", justifyContent: "flex-end",
            "@media (max-width: 600px)": { flexBasis: "100%", justifyContent: "flex-start", pl: "72px" } }}>
            {u.ra.length > 0
              ? pastille(`RA : ${u.ra.join(", ")}`, "#B45309", "#FEF3C7")
              : pastille("Sans RA", "#64748B", "#F1F5F9")}
            <Typography sx={{ fontSize: 12, color: "#64748b", minWidth: 86, textAlign: "right", "@media (max-width: 600px)": { minWidth: 0, textAlign: "left" } }}>
              {u.nombre} utilisateur{u.nombre > 1 ? "s" : ""}
            </Typography>
            {onEdit && (
              <Tooltip title="Modifier">
                <IconButton size="small" color="primary" onClick={() => onEdit(sp)} sx={{ "@media (max-width: 600px)": { ml: "auto" } }}><EditIcon fontSize="small" /></IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>
        {ouvert && !chemin.has(sp.id) && enfants.map((e) => ligne(e, niveau + 1, suite, false))}
      </React.Fragment>
    );
  };

  const nbAlertes = donnees.parentIntrouvable.size + donnees.enBoucle.length;

  return (
    <Box sx={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 3, overflow: "hidden" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1.5, borderBottom: "1px solid #e2e8f0", flexWrap: "wrap" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: "1 1 220px", border: "1px solid #e2e8f0", borderRadius: 2, px: 1.2, height: 36 }}>
          <SearchIcon sx={{ fontSize: 18, color: "#94a3b8" }} />
          <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher un point de service"
            style={{ border: "none", outline: "none", flex: 1, fontSize: 13, fontFamily: "inherit", background: "transparent" }} />
        </Box>
        <Box component="button" type="button" onClick={toutDeplier}
          sx={{ border: "1px solid #e2e8f0", background: "#fff", borderRadius: 2, px: 1.5, height: 36, fontSize: 12.5, fontWeight: 600, color: "#334155", cursor: "pointer", fontFamily: "inherit" }}>
          Tout déplier
        </Box>
        <Box component="button" type="button" onClick={toutReplier}
          sx={{ border: "1px solid #e2e8f0", background: "#fff", borderRadius: 2, px: 1.5, height: 36, fontSize: 12.5, fontWeight: 600, color: "#334155", cursor: "pointer", fontFamily: "inherit" }}>
          Tout replier
        </Box>
      </Box>

      {nbAlertes > 0 && (
        <Box sx={{ m: 1.5, mb: 0, p: 1.2, borderRadius: 2, background: "#FEF2F2", border: "1px solid #FECACA", display: "flex", gap: 1, alignItems: "flex-start" }}>
          <WarningAmberIcon sx={{ fontSize: 18, color: "#DC2626", mt: 0.1 }} />
          <Typography sx={{ fontSize: 12.5, color: "#991B1B" }}>
            {nbAlertes} point{nbAlertes > 1 ? "s" : ""} de service {nbAlertes > 1 ? "ont" : "a"} un rattachement incohérent (signalé en rouge).
            Corrigez le rattachement avec le bouton Modifier.
          </Typography>
        </Box>
      )}

      <Box sx={{ py: 0.5 }}>
        {items.length === 0 && (
          <Typography sx={{ p: 3, textAlign: "center", fontSize: 13, color: "#94a3b8" }}>Aucun point de service</Typography>
        )}
        {donnees.racines.map((r) => ligne(r, 0, new Set(), false))}
        {donnees.enBoucle.length > 0 && (!visibles || donnees.enBoucle.some((sp) => visibles.has(sp.id))) && (
          <>
            <Typography sx={{ px: 2, pt: 1.5, pb: 0.5, fontSize: 11.5, fontWeight: 800, color: "#DC2626", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Rattachements en boucle
            </Typography>
            {donnees.enBoucle.map((sp) => ligne(sp, 0, new Set(), true))}
          </>
        )}
        {visibles && visibles.size === 0 && (
          <Typography sx={{ p: 3, textAlign: "center", fontSize: 13, color: "#94a3b8" }}>Aucun résultat</Typography>
        )}
      </Box>
    </Box>
  );
};

export default ArbrePointsService;
