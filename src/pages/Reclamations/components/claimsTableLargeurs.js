// Affichage du tableau des dossiers selon la place réellement disponible pour lui
// (menu latéral compris) : on mesure le cadre du tableau (@container), pas la fenêtre.
//   plus de 1100 px : les 7 colonnes, comme avant
//   860 à 1100 px   : les 7 colonnes resserrées (ordinateur portable, menu ouvert)
//   560 à 860 px    : 5 colonnes, la gravité sous le statut et le délai sous la date (tablette)
//   moins de 560 px : 3 colonnes, « Dossier » (code, client, objet), statut, date (téléphone)
// Les informations recopiées (classes ct-plus-*) sont cachées tant que leur colonne est affichée.

export const cadreTableauSx = {
  containerType: "inline-size",
  overflowX: "auto", // filet de sécurité : jamais de colonne coupée sans pouvoir la faire défiler
  "& .ct-plus-tablette, & .ct-plus-telephone, & .ct-libelle-dossier": { display: "none" },

  "@container (max-width: 1100px)": {
    "& .MuiTableCell-root": { paddingLeft: "10px", paddingRight: "10px" },
    "& .MuiTableCell-head": { letterSpacing: "0.02em" },
    "& .ct-col-code, & .ct-col-status, & .ct-col-gravity, & .ct-col-date": { minWidth: 0 },
    "& .ct-col-objet": { minWidth: 130 },
    "& .ct-col-client": { minWidth: 110 },
    "& .ct-col-alert": { minWidth: 70 },
    "& .ct-objet-libelle": { maxWidth: 150 },
    // le code client figure déjà dans la 1re colonne
    "& .ct-client-code": { display: "none" },
  },

  "@container (max-width: 860px)": {
    "& .ct-col-gravity, & .ct-col-alert": { display: "none" },
    "& .ct-plus-tablette": { display: "block", marginTop: "5px" },
    "& .MuiTableCell-head .ct-plus-tablette": { display: "inline", marginTop: 0 },
    "& .MuiTableCell-head": { whiteSpace: "normal" },
  },

  "@container (max-width: 560px)": {
    "& .ct-col-objet, & .ct-col-client": { display: "none" },
    "& .ct-plus-telephone": { display: "block" },
    "& .ct-libelle-code": { display: "none" },
    "& .ct-libelle-dossier": { display: "inline" },
    "& .MuiTableCell-root": { paddingLeft: "8px", paddingRight: "8px", verticalAlign: "top" },
  },
};

// Sur téléphone : recherche sur toute la largeur, les deux listes se partagent la ligne suivante
export const rechercheSx = { "@media (max-width: 600px)": { minWidth: "100%" } };
export const listeFiltreSx = { "@media (max-width: 600px)": { flex: 1, minWidth: 0 } };

// Sur téléphone : « Lignes par page » masqué pour que la pagination tienne sur une ligne
export const paginationSx = {
  ".MuiTablePagination-toolbar": { fontSize: "0.8rem", color: "#64748B" },
  ".MuiTablePagination-select": { fontSize: "0.8rem" },
  ".MuiTablePagination-displayedRows": { fontSize: "0.8rem" },
  "@media (max-width: 600px)": {
    ".MuiTablePagination-selectLabel, .MuiTablePagination-input": { display: "none" },
    ".MuiTablePagination-toolbar": { paddingLeft: "4px", justifyContent: "space-between" },
    ".MuiTablePagination-spacer": { display: "none" },
  },
};
