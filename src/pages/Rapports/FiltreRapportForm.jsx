import React, { useState } from "react";
import Select from "react-select";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { loadItemFromSessionStorage, selectableYears } from "../../Utils/utils";
import SelecteurPointsService from "../../components/shared/SelecteurPointsService";

const styles = {
  control: (base) => ({ ...base, height: 35, minHeight: 35 }),
  menu: (provided) => ({ ...provided, zIndex: 9999 }),
};

const optionsPlainteType = [
  { label: "Réclamations", value: "claim" },
  { label: "Dénonciations", value: "denunciation" },
  { label: "Suggestions", value: "suggestion" },
];

// Remonte toute la chaîne de rattachement sous une agence donnée (fils, petits-fils, ...)
const getAllDescendantServicePointIds = (rootId, allServicePoints) => {
  const ids = [];
  const visited = new Set([rootId]);
  const toVisit = [rootId];
  while (toVisit.length > 0) {
    const currentId = toVisit.pop();
    allServicePoints
      .filter((sp) => sp.direction_id === currentId)
      .forEach((sp) => {
        if (!visited.has(sp.id)) {
          visited.add(sp.id);
          ids.push(sp.id);
          toVisit.push(sp.id);
        }
      });
  }
  return ids;
};

// Formulaire de filtre du Rapport Global, factorisé pour être utilisé à la
// fois dans le panneau "Filtrer" de Global.js et dans le formulaire de
// création/édition de template (ReportTemplate.jsx) — même comportement,
// une seule implémentation.
//
// value : { year, plainteType, objet, etatState, product, recoredBy, unit, startDate, endDate }
// onChange(nextValue) : appelé avec la valeur complète à chaque modification
const FiltreRapportForm = ({ value, onChange }) => {
  const [showMore, setShowMore] = useState(false);
  const [optionsState, setOptionsState] = useState([
    { label: "A traiter", value: "SAVED" },
    { label: "Affectée", value: "AFFECTED" },
    { label: "Désapprouvée", value: "DESAPPROUVED" },
    { label: "Traitée", value: "TREAT" },
    { label: "Non satisfait", value: "UNSATISFIED" },
    { label: "Partiellement satisfait", value: "PARTIAL_SATISFIED" },
    { label: "Satisfait", value: "SATISFIED" },
    { label: "Contentieux", value: "LITIGATION" },
    { label: "Classée", value: "CLASSED" },
  ]);
  const [closeObjet, setCloseObjet] = useState(false);

  const yearOptions = selectableYears()
    .map((year) => ({ label: year, value: year }))
    .concat([{ label: "Toutes ", value: 0 }]);

  // Les listes sont désormais enregistrées sérialisées une seule fois : loadItemFromSessionStorage renvoie
  // directement le tableau. Une ancienne valeur sérialisée deux fois (chaîne JSON) reste acceptée.
  const loadList = (key) => {
    let list = loadItemFromSessionStorage(key);
    if (typeof list === "string") {
      try { list = JSON.parse(list); } catch (e) { list = []; }
    }
    return Array.isArray(list) ? list : [];
  };

  const users = loadList("app-users");
  let optionsUsers = users.map((one) => ({
    label: one.firstAndLastName,
    value: one.id,
  }));

  const subjects = loadList("app-objets");
  const optionsObjet = subjects.map((subject) => ({
    label: subject.libelle,
    value: subject.id,
  }));

  const ps = loadList("app-ps");
  let optionsUnits = ps.map((unit) => ({
    label: unit.libelle,
    value: unit.id,
  }));

  const userAuth = loadItemFromSessionStorage("app-user");
  const userHbt = userAuth?.posteDto?.habilitations
    ? userAuth.posteDto.habilitations.split(",")
    : [];
  const userAddR = userAuth?.additionalRole;
  const isElevatedUser =
    userHbt.includes("H6") || userAddR === "PILOTE" || userAddR === "DE";

  let defaultRaServicePoints = [];
  if (!isElevatedUser && userAuth?.servicePointDto?.id && ps.length > 0) {
    const myServicePointId = userAuth.servicePointDto.id;
    defaultRaServicePoints = userAuth?.ra === true
      ? getAllDescendantServicePointIds(myServicePointId, ps)
      : [];
    defaultRaServicePoints.push(myServicePointId);
  }
  const isScopeRestricted = !isElevatedUser && defaultRaServicePoints.length > 0;
  if (isScopeRestricted) {
    optionsUsers = optionsUsers.filter((o) => {
      const u = users.find((one) => one.id === o.value);
      return defaultRaServicePoints.includes(u?.servicePointDto?.id);
    });
    optionsUnits = optionsUnits.filter((o) => defaultRaServicePoints.includes(o.value));
  }
  // Points de service du périmètre, avec leur rattachement, pour le filtre en arbre
  const pointsDuPerimetre = ps.filter((u) => optionsUnits.some((o) => o.value === u.id));

  const products = loadList("app-produits");
  const optionsProducts = products.map((product) => ({
    label: product.libelle,
    value: product.id,
  }));

  const update = (patch) => onChange({ ...value, ...patch });

  const handlePlainteTypeChange = (selected) => {
    const values = (selected ?? []).map((e) => e.value);
    let isSee = false;
    (selected ?? []).forEach((e) => {
      setCloseObjet(values.length === 1 && e.value === "suggestion");
      if (!isSee) {
        if (e.value === "suggestion") {
          setOptionsState([
            { label: "A traiter", value: "SAVED" },
            { label: "Traitée", value: "TREAT" },
          ]);
        } else if (e.value === "denunciation") {
          setOptionsState([
            { label: "A traiter", value: "SAVED" },
            { label: "Affectée", value: "AFFECTED" },
            { label: "Désapprouvée", value: "DESAPPROUVED" },
            { label: "Traitée", value: "TREAT" },
          ]);
        } else {
          isSee = true;
          setOptionsState([
            { label: "A traiter", value: "SAVED" },
            { label: "Affectée", value: "AFFECTED" },
            { label: "Désapprouvée", value: "DESAPPROUVED" },
            { label: "Traitée", value: "TREAT" },
            { label: "Non satisfait", value: "UNSATISFIED" },
            { label: "Partiellement satisfait", value: "PARTIAL_SATISFIED" },
            { label: "Satisfait", value: "SATISFIED" },
            { label: "Contentieux", value: "LITIGATION" },
            { label: "Classée", value: "CLASSED" },
          ]);
        }
      }
    });
    update({ plainteType: values });
  };

  return (
    <div className="row">
      <div className="col s12 m12 l12 input-field">
        <Select
          className="react-select-container mt-4"
          classNamePrefix="react-select"
          style={styles}
          placeholder="Sélectionner l'Année"
          options={yearOptions}
          value={yearOptions.find((o) => o.value === value.year) ?? null}
          onChange={(e) => update({ year: e.value })}
        />
        <label className="active">Année:</label>
      </div>

      <div className="col s12 l12 m12 input-field">
        <label className="active">Type de Plainte</label>
        <Select
          isMulti
          className="react-select-container mt-4"
          classNamePrefix="react-select"
          style={styles}
          placeholder="Tous"
          options={optionsPlainteType}
          value={optionsPlainteType.filter((o) => (value.plainteType ?? []).includes(o.value))}
          onChange={handlePlainteTypeChange}
        />
      </div>

      {!closeObjet && (
        <div className="col s12 l12 m12 input-field">
          <Select
            isMulti
            className="react-select-container mt-4"
            classNamePrefix="react-select"
            style={styles}
            placeholder="Tous"
            options={optionsObjet}
            value={optionsObjet.filter((o) => (value.objet ?? []).includes(o.value))}
            onChange={(e) => update({ objet: (e ?? []).map((o) => o.value) })}
          />
          <label className="active">Objets</label>
        </div>
      )}

      <div className="col s12 m12 l12 input-field">
        <Select
          isMulti
          className="react-select-container mt-4"
          classNamePrefix="react-select"
          style={styles}
          placeholder="Tous"
          options={optionsState}
          value={optionsState.filter((o) => (value.etatState ?? []).includes(o.value))}
          onChange={(e) => update({ etatState: (e ?? []).map((o) => o.value) })}
        />
        <label className="active">Etat de la plainte</label>
      </div>

      <span
        onClick={() => setShowMore(!showMore)}
        className="col l12 m12 s12"
        style={{ cursor: "pointer", color: showMore ? "red" : "blue", textAlign: "center" }}
      >
        {!showMore ? " + Plus" : " - Moins"} d'options
      </span>

      {showMore && (
        <>
          <div className="col s12 m12 l12 input-field">
            <Select
              isMulti
              className="react-select-container mt-4"
              classNamePrefix="react-select"
              style={styles}
              placeholder="Tous"
              options={optionsProducts}
              value={optionsProducts.filter((o) => (value.product ?? []).includes(o.value))}
              onChange={(e) => update({ product: (e ?? []).map((o) => o.value) })}
            />
            <label className="active">Produits</label>
          </div>

          <div className="col s12 m12 l12 input-field">
            <Select
              isMulti
              className="react-select-container mt-4"
              classNamePrefix="react-select"
              style={styles}
              placeholder="Tous"
              options={optionsUsers}
              value={optionsUsers.filter((o) => (value.recoredBy ?? []).includes(o.value))}
              onChange={(e) => update({ recoredBy: (e ?? []).map((o) => o.value) })}
            />
            <label className="active">Enregistrer par</label>
          </div>

          <div className="row">
            <div className="col l12 s12 m12 text-center">Reçu entre:</div>
            <div className="col s12 m12 l6 input-field">
              <DatePicker
                className="mt-4"
                selected={value.startDate ? new Date(value.startDate) : null}
                onChange={(date) => update({ startDate: date })}
                dateFormat="dd/MM/yyyy"
                locale="fr"
              />
              <label className="active">Date de debut</label>
            </div>
            <div className="col s12 m12 l6 input-field">
              <DatePicker
                className="mt-4"
                selected={value.endDate ? new Date(value.endDate) : null}
                onChange={(date) => update({ endDate: date })}
                dateFormat="dd/MM/yyyy"
                locale="fr"
              />
              <label className="active">Date de fin</label>
            </div>
          </div>

          <div className="col s12 m12 l12 input-field">
            <div className="mt-4">
              <SelecteurPointsService points={pointsDuPerimetre} value={value.unit ?? []} onChange={(ids) => update({ unit: ids })} />
            </div>
            <label className="active">Points de service:</label>
          </div>
        </>
      )}
    </div>
  );
};

export default FiltreRapportForm;
