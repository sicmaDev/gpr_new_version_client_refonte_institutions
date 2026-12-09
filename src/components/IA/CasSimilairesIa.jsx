import React, { useEffect, useMemo, useState } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import HistoryIcon from "@mui/icons-material/History";
import FilterListIcon from "@mui/icons-material/FilterList";
import CloseIcon from "@mui/icons-material/Close";
import AudiotrackIcon from "@mui/icons-material/Audiotrack";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { downloadAudioApi, downloadFillesApi } from "../../apis/Reclamations/ReclamationsApi";
import { loadItemFromLocalStorage, loadItemFromSessionStorage } from "../../Utils/utils";

// Fenêtre « Plaintes historiques utilisées par l'IA » (cas similaires), ouverte depuis l'assistant IA du traitement.

const NATURE_LIEN = { RECLAMATION: "reclamations", DENUNCIATION: "denonciations" };

// Listes de la configuration (modalités de dépôt, points de service) pour les filtres de la fenêtre.
const liste = (cle) => {
  try {
    let l = loadItemFromSessionStorage(cle) || loadItemFromLocalStorage(cle) || [];
    if (typeof l === "string") l = JSON.parse(l);
    return Array.isArray(l) ? l : [];
  } catch (e) {
    return [];
  }
};

const CasSimilaires = ({ ouvert, onFermer, cas, nature }) => {
  const [filtreModalite, setFiltreModalite] = useState("Tous");
  const [filtreDate, setFiltreDate] = useState("");
  const [filtrePoint, setFiltrePoint] = useState("Tous");
  const [audios, setAudios] = useState({});
  const modalites = useMemo(() => liste("app-supports"), []);
  const points = useMemo(() => liste("app-ps"), []);
  // Sur téléphone, la fenêtre occupe tout l'écran.
  const telephone = useMediaQuery("(max-width:600px)");

  // Audios des plaintes historiques : téléchargés pour pouvoir les écouter.
  useEffect(() => {
    if (!ouvert) return;
    cas.forEach((c) => (c.audios || []).forEach((audio) => {
      setAudios((avant) => {
        if (avant[audio.id]) return avant;
        downloadAudioApi(audio.id, audio.name).then((donnees) => {
          const url = window.URL.createObjectURL(new Blob([donnees], { type: "audio/ogg; codecs=opus" }));
          setAudios((courant) => ({ ...courant, [audio.id]: url }));
        }).catch(() => null);
        return { ...avant, [audio.id]: "chargement" };
      });
    }));
  }, [ouvert, cas]);

  const filtres = cas.filter((c) => {
    if (filtreModalite !== "Tous" && c.modalite_depot !== filtreModalite) return false;
    if (filtreDate && c.date_creation && new Date(c.date_creation) < new Date(filtreDate)) return false;
    if (filtrePoint !== "Tous" && c.point_service_indexe !== filtrePoint) return false;
    return true;
  });

  return (
    <Dialog open={ouvert} onClose={(e, raison) => { if (raison !== "backdropClick") onFermer(); }} maxWidth="md" fullWidth fullScreen={telephone}
      disableEnforceFocus disableScrollLock PaperProps={{ style: { borderRadius: telephone ? 0 : 16, overflow: "hidden" } }}>
      {/* En-tête au style des fenêtres de la refonte (dégradé du thème, icône dans un carré arrondi). */}
      <DialogTitle className="telephone:px-3 telephone:py-3" style={{ background: "linear-gradient(135deg, var(--gpr-primary-dark, #003d62) 0%, var(--gpr-primary, #005081) 100%)",
        color: "white", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <div style={{ flexShrink: 0, width: 36, height: 36, borderRadius: 9, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <HistoryIcon style={{ color: "#fff", fontSize: 20 }} />
          </div>
          <span className="telephone:text-[14px]" style={{ fontWeight: 700, fontSize: 15 }}>Plaintes historiques utilisées par l'IA</span>
        </div>
        <IconButton size="small" onClick={onFermer} style={{ background: "rgba(255,255,255,0.15)", color: "#fff", borderRadius: 8 }}>
          <CloseIcon style={{ fontSize: 16 }} />
        </IconButton>
      </DialogTitle>

      {cas.length > 0 && (
        <div className="telephone:px-3" style={{ width: "100%", backgroundColor: "white", padding: "12px 24px", borderBottom: "1px solid #e0e0e0", boxSizing: "border-box" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <Typography variant="subtitle2" style={{ color: "var(--gpr-primary, #005081)", display: "flex", alignItems: "center", fontSize: 12 }}>
              <FilterListIcon style={{ marginRight: 6, fontSize: 16 }} />
              Filtrer les historiques
            </Typography>
            {(filtreModalite !== "Tous" || filtreDate !== "" || filtrePoint !== "Tous") && (
              <Button size="small" onClick={() => { setFiltreModalite("Tous"); setFiltreDate(""); setFiltrePoint("Tous"); }}
                style={{ textTransform: "none", color: "#d32f2f", fontSize: 11, padding: "0 4px" }}>
                Réinitialiser
              </Button>
            )}
          </div>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel id="ia-lbl-modalite" style={{ fontSize: 13 }}>Modalité de dépôt</InputLabel>
                <Select native labelId="ia-lbl-modalite" label="Modalité de dépôt" value={filtreModalite}
                  onChange={(e) => setFiltreModalite(e.target.value)} style={{ fontSize: 13 }}>
                  <option value="Tous">Tous</option>
                  {modalites.map((m) => <option key={m.id} value={m.libelle}>{m.libelle}</option>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <div style={{ position: "relative", width: "100%" }}>
                <label style={{ position: "absolute", top: -7, left: 8, backgroundColor: "white", padding: "0 4px", fontSize: 11,
                  color: "rgba(0, 0, 0, 0.6)", zIndex: 1 }}>
                  Depuis le
                </label>
                <input type="date" value={filtreDate} onChange={(e) => setFiltreDate(e.target.value)} className="browser-default"
                  style={{ width: "100%", height: 38, padding: "0px 10px", fontSize: 13, border: "1px solid rgb(196, 196, 196)", borderRadius: 4,
                    boxSizing: "border-box", color: "rgb(33, 33, 33)", fontFamily: "inherit", outline: "none", margin: 0 }} />
              </div>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel id="ia-lbl-point" style={{ fontSize: 13 }}>Point de service indexé</InputLabel>
                <Select native labelId="ia-lbl-point" label="Point de service indexé" value={filtrePoint}
                  onChange={(e) => setFiltrePoint(e.target.value)} style={{ fontSize: 13 }}>
                  <option value="Tous">Tous</option>
                  {points.map((p) => <option key={p.id} value={p.libelle}>{p.libelle}</option>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </div>
      )}

      <DialogContent sx={{ backgroundColor: "#f8fafc", padding: "20px", "@media (max-width: 600px)": { padding: "12px" }, overflowY: "auto", scrollbarColor: "#999 transparent", scrollbarWidth: "thin" }}>
        {cas.length === 0 ? (
          <Typography variant="body1" color="textSecondary" style={{ textAlign: "center", padding: 30 }}>
            Aucun précédent historique trouvé pour cette catégorie de dossier.
          </Typography>
        ) : filtres.length === 0 ? (
          <Typography variant="body2" color="textSecondary" style={{ textAlign: "center", padding: 20 }}>
            Aucun cas ne correspond à vos filtres.
          </Typography>
        ) : filtres.map((c, index) => {
          const codeClient = c.code_client || c.client_code;
          const reference = c.code || c.reference_code || c.id_historique;
          const empreinte = typeof reference === "string" && /^[a-f0-9]{64}$/i.test(reference);
          const referenceAffichee = reference && !empreinte ? reference : null;
          return (
            <div key={index} className="telephone:p-3" style={{ backgroundColor: "white", padding: 16, borderRadius: 12, marginBottom: 15, border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <Typography variant="subtitle2" style={{ color: "var(--gpr-primary, #005081)", fontWeight: "bold" }}>
                    Plainte similaire #{index + 1} {codeClient ? `(Client : ${codeClient})` : ""}
                  </Typography>
                  <span style={{ fontSize: 12, color: "#757575" }}>
                    {c.date_creation ? new Date(c.date_creation).toLocaleDateString("fr-FR") : (c.date || "")}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  {c.score_similarite !== undefined && (
                    <span style={{ fontSize: 11, backgroundColor: "#e8f4fc", color: "var(--gpr-primary-dark, #003d62)", padding: "2px 8px", borderRadius: 12, fontWeight: 500 }}>
                      {/* Valeur telle que renvoyée par l'API (l'ancienne version affichait 1 - score, ce qui
                          classe aujourd'hui le cas le plus proche comme le moins pertinent). */}
                      Score : {Number(c.score_similarite).toFixed(2)}
                    </span>
                  )}
                  {c.statut && (
                    <span style={{ fontSize: 11, backgroundColor: "#e8f5e9", color: "#2e7d32", padding: "2px 8px", borderRadius: 12, fontWeight: "bold" }}>
                      {c.statut === "SATISFIED" ? "RÉSOLU (SATISFAIT)" : c.statut}
                    </span>
                  )}
                </div>
              </div>

              <div className="telephone:flex-col telephone:gap-1" style={{ display: "flex", flexWrap: "wrap", gap: 15, marginBottom: 12, padding: "8px 12px", backgroundColor: "#f8f9fa", borderRadius: 4, fontSize: 12, color: "#424242" }}>
                <span><strong>Client :</strong> {codeClient || "Non renseigné"}</span>
                {referenceAffichee && <span><strong>Réf. Dossier :</strong> {referenceAffichee}</span>}
                <span><strong>Produit :</strong> {c.produit_service || c.categorie || "Non renseigné"}</span>
                <span><strong>Canal :</strong> {c.modalite_depot || "Non renseigné"}</span>
                <span><strong>Point de service :</strong> {c.point_service_indexe || "Non renseigné"}</span>
              </div>

              <div style={{ marginBottom: 12 }}>
                <Typography variant="caption" style={{ color: "#757575", fontWeight: "bold", textTransform: "uppercase" }}>Objet du litige :</Typography>
                <Typography variant="body2" style={{ color: "#424242", marginTop: 4, fontStyle: "italic", backgroundColor: "#fafafa", padding: "8px 12px", borderRadius: 4, borderLeft: "3px solid #bdbdbd" }}>
                  "{c.texte_original || c.texte || "Texte indisponible"}"
                </Typography>
              </div>

              <div style={{ marginBottom: 15 }}>
                <Typography variant="caption" style={{ color: "#757575", fontWeight: "bold", textTransform: "uppercase" }}>Pièces jointes &amp; Audios :</Typography>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
                  {(c.audios || []).map((audio, i) => (
                    <div key={`audio-${i}`} className="telephone:flex-col telephone:items-stretch telephone:gap-2" style={{ display: "flex", alignItems: "center", gap: 15, backgroundColor: "#f8f9fa", padding: 10, borderRadius: 6, border: "1px solid #e0e0e0" }}>
                      <div className="telephone:min-w-0" style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 150 }}>
                        <AudiotrackIcon style={{ color: "#d32f2f" }} />
                        <span style={{ fontSize: 12, fontWeight: "bold", color: "#424242", wordBreak: "break-all" }}>{audio.name || `audio_${audio.id}`}</span>
                      </div>
                      <audio controls style={{ height: 35, width: "100%", outline: "none" }}
                        src={audios[audio.id] && audios[audio.id] !== "chargement" ? audios[audio.id] : undefined} />
                    </div>
                  ))}
                  {(c.medias || []).map((media, i) => (
                    <div key={`media-${i}`} className="telephone:flex-wrap telephone:gap-2 telephone:px-3" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: "#f8f9fa", padding: "10px 15px", borderRadius: 6, border: "1px solid #e0e0e0" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                        <div style={{ flexShrink: 0, backgroundColor: "#e8f4fc", padding: 8, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <InsertDriveFileIcon style={{ color: "var(--gpr-primary, #005081)", fontSize: 24 }} />
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: "bold", color: "#424242", wordBreak: "break-all" }}>{media.name || `document_${media.id}`}</div>
                          <div style={{ fontSize: 11, color: "#757575" }}>Document Joint</div>
                        </div>
                      </div>
                      <Button size="small" variant="text" startIcon={<FileDownloadIcon style={{ fontSize: 18 }} />}
                        onClick={() => downloadFillesApi(media.id, media.name)} style={{ textTransform: "none", fontWeight: 600, color: "var(--gpr-primary, #005081)" }}>
                        Télécharger
                      </Button>
                    </div>
                  ))}
                  {(!c.medias || c.medias.length === 0) && (!c.audios || c.audios.length === 0) && (
                    <Typography variant="body2" color="textSecondary" style={{ fontStyle: "italic", fontSize: 12 }}>Aucun fichier joint pour cette réclamation.</Typography>
                  )}
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <Typography variant="caption" style={{ color: "#2e7d32", fontWeight: "bold", textTransform: "uppercase" }}>Solution authentique appliquée ayant satisfait le client :</Typography>
                <Typography variant="body2" style={{ color: "#1b5e20", marginTop: 4, padding: "10px 12px", backgroundColor: "#f1f8e9", borderRadius: 4, borderLeft: "3px solid #81c784", fontWeight: 500 }}>
                  {c.solution_appliquee || c.solution_suggeree || "Non renseignée"}
                </Typography>
              </div>

              {referenceAffichee && typeof reference === "string" && reference.trim() && (
                <div style={{ marginTop: 12, textAlign: "right" }}>
                  <Button size="small" variant="outlined" color="primary" className="telephone:w-full" style={{ textTransform: "none", fontWeight: 600, borderRadius: 8, borderColor: "var(--gpr-primary, #005081)", color: "var(--gpr-primary, #005081)" }}
                    onClick={() => window.open(`#/${NATURE_LIEN[nature] || "reclamations"}/liste/${encodeURIComponent(reference)}`, "_blank")}>
                    Voir la plainte complète
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </DialogContent>
      <DialogActions style={{ padding: "12px 20px", backgroundColor: "white", borderTop: "1px solid #e0e0e0" }}>
        <Button onClick={onFermer} variant="contained" style={{ backgroundColor: "var(--gpr-primary, #005081)", color: "white", textTransform: "none", fontWeight: 600, borderRadius: 8, boxShadow: "none" }}>
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CasSimilaires;
