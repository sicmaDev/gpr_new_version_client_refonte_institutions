import React from "react";

/**
 * TableauExportExcel - tableau caché lu par table2XLSX (Utils/tabletoexcel.js) pour le bouton Excel des listes.
 *
 * table2XLSX copie un <table> de la page. Le tableau affiché n'existe qu'en vue tableau et ne contient que la page
 * affichée : en vue cartes (ou arbre) l'export plantait, et en vue tableau il s'arrêtait à 15 lignes.
 * Celui-ci est toujours dans la page, quelle que soit la vue, avec toute la liste, en texte simple.
 *
 * Props :
 *   className : classe passée à table2XLSX (ex. "app-categories")
 *   colonnes  : [{ label, texte: (ligne) => string | number }] - texte de chaque cellule (vide → « - »)
 *   lignes    : éléments à exporter
 */
const texteCellule = (valeur) => (valeur === null || valeur === undefined || valeur === "" ? "-" : String(valeur));

const TableauExportExcel = ({ className, colonnes = [], lignes = [] }) => (
  <table id="as-react-datatable" className={className} style={{ display: "none" }} aria-hidden="true">
    <thead>
      <tr>
        {colonnes.map((colonne) => <th key={colonne.label}>{colonne.label}</th>)}
      </tr>
    </thead>
    <tbody>
      {lignes.map((ligne, index) => (
        <tr key={ligne.id ?? index}>
          {colonnes.map((colonne) => <td key={colonne.label}>{texteCellule(colonne.texte(ligne))}</td>)}
        </tr>
      ))}
    </tbody>
  </table>
);

export default TableauExportExcel;
