import React from "react";
import Select from "react-select";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

/**
 * Fenêtre « Ajouter d'autres champs à imprimer » des listes (boutons PDF et Excel) :
 * période « Reçu entre », champs à imprimer, aperçu des colonnes, bouton Imprimer ou Exporter.
 * Même contenu que l'ancienne fenêtre écrite dans chaque liste ; seule la mise en place change :
 * largeur fixe adaptée à l'écran (l'aperçu ne l'élargit plus, il défile), calendrier et liste des champs
 * affichés par-dessus la fenêtre (ils étaient coupés), dates l'une sous l'autre sur téléphone.
 *
 * Props :
 *   ouvert, onFermer
 *   dateDebut, onDateDebut, dateFin, onDateFin
 *   options          - champs proposés ({ value, label })
 *   champs           - champs choisis (valeurs) : la liste, l'aperçu et l'export montrent toujours les mêmes
 *   onChamps(valeurs)
 *   imprimer         - true : bouton « Imprimer » ; false : bouton « Exporter » (Excel)
 *   onValider()
 */
const FenetreExport = ({
  ouvert, onFermer, dateDebut, onDateDebut, dateFin, onDateFin,
  options, champs, onChamps, imprimer, onValider,
}) => (
  <Dialog
    open={ouvert}
    onClose={onFermer}
    fullWidth
    maxWidth="sm"
    PaperProps={{ sx: { borderRadius: "14px", "@media (max-width: 600px)": { m: 1.5, width: "calc(100% - 24px)" } } }}
  >
    <DialogContent sx={{ "@media (max-width: 600px)": { px: 2, py: 2 } }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 14 }}>
        <b>Ajouter d'autres champs à imprimer</b>
        <IconButton size="small" onClick={(e) => { e.stopPropagation(); onFermer(); }} aria-label="Fermer">
          <CloseIcon fontSize="small" />
        </IconButton>
      </div>

      <div style={{ textAlign: "center", marginBottom: 6 }}>Reçu entre:</div>
      <div className="grid grid-cols-2 gap-x-4 telephone:grid-cols-1">
        <div className="input-field" style={{ marginTop: 8 }}>
          <DatePicker
            id="idStartDate"
            name="startDate"
            className="mt-4"
            selected={dateDebut}
            onChange={onDateDebut}
            dateFormat="dd/MM/yyyy"
            locale="fr"
            popperProps={{ strategy: "fixed" }}
          />
          <label htmlFor="idStartDate" className="active">Date de debut</label>
        </div>
        <div className="input-field" style={{ marginTop: 8 }}>
          <DatePicker
            id="idEndDate"
            name="endDate"
            className="mt-4"
            selected={dateFin}
            onChange={onDateFin}
            dateFormat="dd/MM/yyyy"
            locale="fr"
            popperProps={{ strategy: "fixed" }}
          />
          <label htmlFor="idEndDate" className="active">Date de fin</label>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <Select
          value={champs.map((v) => options.find((o) => o.value === v)).filter(Boolean)}
          placeholder="Choisir les champs à imprimer…"
          noOptionsMessage={() => "Tous les champs sont choisis"}
          isMulti
          name="colors"
          options={options}
          className="basic-multi-select"
          classNamePrefix="select"
          menuPortalTarget={document.body}
          styles={{ menuPortal: (base) => ({ ...base, zIndex: 1400 }) }}
          onChange={(e) => onChamps(e.map((o) => o.value))}
        />
      </div>

      {/* Aperçu des colonnes : défile dans la fenêtre au lieu de l'élargir */}
      {champs.length === 0 ? (
        <div style={{ margin: "18px 0", padding: "12px", border: "1px dashed #CBD5E1", borderRadius: 8, color: "#64748B", textAlign: "center" }}>
          Choisissez au moins un champ à imprimer.
        </div>
      ) : (
      <div style={{ overflowX: "auto", margin: "18px 0" }}>
        <table style={{ margin: 0 }}>
          <tbody>
            <tr style={{ border: "solid 1px #ddd", borderCollapse: "collapse", padding: "2px 3px" }} id="122keysaa">
              {champs.map((champ) => (
                <th key={champ} style={{ padding: "10px", border: "solid 1px black", whiteSpace: "nowrap" }} id={champ}>
                  {champ}
                </th>
              ))}
            </tr>
            <tr style={{ border: "solid 1px #ddd", borderCollapse: "collapse", padding: "2px 3px" }} id="122key">
              <td style={{ padding: "10px", border: "solid 1px black", textAlign: "center" }} colSpan={champs.length} id="122keyss">
                <i>Vos données</i>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          type="button"
          onClick={onValider}
          disabled={champs.length === 0}
          className={`btn ${imprimer ? "indigo lighten-5 indigo-text" : "green lighten-5 green-text"} waves-effect waves-light telephone:w-full`}
        >
          <span className="text-nowrap">{imprimer ? "Imprimer" : "Exporter"}</span>
        </button>
      </div>
    </DialogContent>
  </Dialog>
);

export default FenetreExport;
