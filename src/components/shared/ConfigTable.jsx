import React, { useState, useMemo } from "react";
import {
  Box, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TableSortLabel, TablePagination,
  InputAdornment, TextField, Paper, Select, MenuItem, FormControl, Skeleton, useMediaQuery,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import ViewModeToggle from "./ViewModeToggle";

/**
 * ConfigTable - Tableau MUI générique pour les modules de configuration
 *
 * Props :
 *   items        : array  - données à afficher
 *   columns      : array  - définitions de colonnes :
 *     { id, label, sortable?, minWidth?, render: (row) => ReactNode }
 *   searchFields : array  - champs sur lesquels porter la recherche (ex: ["libelle","description"])
 *   filters      : array  - filtres select optionnels :
 *     { id, label, options: [{value, label}], filterFn: (row, value) => bool }
 *   defaultSort  : string - id de la colonne de tri par défaut
 *   rowsPerPageOptions : array - options de pagination (défaut: [10,15,25,50])
 *   exportClassName : string - classe à poser sur le <table> pour l'export Excel (table2XLSX)
 *   tenirDansLargeur : bool - true : le tableau ne défile plus de côté sur petit écran (≤ 900 px : sans largeurs
 *                      minimales ; ≤ 600 px : largeurs fixes). Colonnes : masquerTelephone (masquée sous 600 px,
 *                      mais gardée dans la page, donc dans l'export Excel) et largeurTelephone (largeur sous 600 px)
 *   carteTelephone : (row) => ReactNode - facultatif : sur téléphone (≤ 600 px), le sélecteur de vue des autres pages
 *                    (ViewModeToggle) à droite de la recherche ; vue cartes (par défaut) : une carte par ligne (même
 *                    recherche, même pagination) ; vue tableau : affiche toutes les colonnes qui défilent de côté (masquerTelephone, largeurTelephone
 *                    et tenirDansLargeur ne jouent plus sous 600 px). Colonne fixeTelephone : reste visible à gauche.
 *   Ligne dépliable (téléphone, ≤ 600 px) : colonne replierTelephone : retirée de la ligne mais rien n'est perdu ;
 *                    toucher la ligne la déplie (flèche ▸ avant la 1re colonne) et montre une fiche : une information
 *                    par ligne, le nom (libelleDetail ou label) à gauche, la valeur (renderDetail, render ou le champ)
 *                    à droite. couleurDetail : (row) => couleur du trait à gauche de la fiche (facultatif).
 */
// Supporte les chemins imbriqués type "posteDto.libelle"
const getFieldValue = (row, field) =>
  field.split(".").reduce((acc, key) => (acc == null ? acc : acc[key]), row);

const selectSx = {
  height: 38,
  fontSize: "0.85rem",
  borderRadius: "10px",
  backgroundColor: "#fff",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--gpr-primary, #005081)", borderWidth: 1.5 },
  "& .MuiSelect-select": { py: "7px" },
};

const ConfigTable = ({
  items = [],
  columns = [],
  searchFields = [],
  filters = [],
  defaultSort = "",
  defaultSortDir = "asc",
  rowsPerPageOptions = [10, 15, 25, 50],
  exportClassName = "",
  loading = false,
  tenirDansLargeur = false,
  carteTelephone = null,
  couleurDetail = null,
}) => {
  // Téléphone : « card » ou « list », comme ViewModeToggle (seulement si la page donne carteTelephone)
  const [vueTelephone, setVueTelephone] = useState("card");
  const tableauCompletTel = Boolean(carteTelephone) && vueTelephone === "list";
  const cartesTel = Boolean(carteTelephone) && vueTelephone === "card";
  const ajusterTel = tenirDansLargeur && !tableauCompletTel;
  const masquerTel = (col) => (col.masquerTelephone || col.replierTelephone) && !tableauCompletTel;
  // Ligne « Aucun élément trouvé » : elle couvre les colonnes visibles seulement ; sinon, sur téléphone, le navigateur
  // ajoute à droite une colonne vide pour chaque colonne masquée (l'en-tête ne va plus jusqu'au bord)
  const telephone = useMediaQuery("(max-width: 600px)");
  const nbColonnesVisibles = telephone ? columns.filter((col) => !masquerTel(col)).length : columns.length;
  // Ligne dépliable : les colonnes replierTelephone passent dans la fiche sous la ligne
  const colsRepliees = tableauCompletTel ? [] : columns.filter((col) => col.replierTelephone);
  const depliable = telephone && colsRepliees.length > 0;
  const premiereColVisible = columns.find((col) => !masquerTel(col))?.id;
  const [lignesOuvertes, setLignesOuvertes] = useState({});
  const basculerLigne = (cle) => setLignesOuvertes((o) => ({ ...o, [cle]: !o[cle] }));
  // colonne fixée à gauche quand le tableau complet défile de côté sur téléphone
  const fixeSx = (col, fond) => (tableauCompletTel && col.fixeTelephone
    ? { position: "sticky", left: 0, zIndex: 2, backgroundColor: fond, boxShadow: "2px 0 4px rgba(15,23,42,.08)" } : {});
  const [search, setSearch]       = useState("");
  const [filterValues, setFilterValues] = useState(
    Object.fromEntries(filters.map((f) => [f.id, ""]))
  );
  // defaultSort={null} : on garde l'ordre donné par la page (ex. du plus récent au plus ancien)
  const [orderBy, setOrderBy]     = useState(defaultSort === null ? "" : (defaultSort || (columns[0]?.id ?? "")));
  const [order, setOrder]         = useState(defaultSortDir);
  const [page, setPage]           = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(rowsPerPageOptions[1] ?? 15);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return items.filter((row) => {
      // Recherche texte
      if (q && searchFields.length > 0) {
        const match = searchFields.some((field) =>
          String(getFieldValue(row, field) ?? "").toLowerCase().includes(q)
        );
        if (!match) return false;
      }
      // Filtres select
      for (const f of filters) {
        const val = filterValues[f.id];
        if (val && !f.filterFn(row, val)) return false;
      }
      return true;
    });
  }, [items, search, searchFields, filterValues, filters]);

  const sorted = useMemo(() => {
    const sortableCol = columns.find((c) => c.id === orderBy);
    if (!sortableCol?.sortable) return filtered;
    return [...filtered].sort((a, b) => {
      const va = String(a[orderBy] ?? "");
      const vb = String(b[orderBy] ?? "");
      return order === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });
  }, [filtered, orderBy, order, columns]);

  const paginated = sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleSort = (colId) => {
    if (orderBy === colId) setOrder(order === "asc" ? "desc" : "asc");
    else { setOrderBy(colId); setOrder("asc"); }
  };

  const handleFilterChange = (filterId, value) => {
    setFilterValues((prev) => ({ ...prev, [filterId]: value }));
    setPage(0);
  };

  return (
    <Box>
      {/* Barre de recherche + filtres */}
      <Box sx={{ mb: 2, display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
        {searchFields.length > 0 && (
          <TextField
            size="small"
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: "#94A3B8" }} />
                </InputAdornment>
              ),
            }}
            sx={{
              flex: 1, minWidth: 220,
              // avec le sélecteur de vue à droite, la recherche ne prend plus toute la ligne
              "@media (max-width: 600px)": { minWidth: 0, flexBasis: carteTelephone ? 0 : "100%", "& .MuiOutlinedInput-root": { fontSize: 16 } },
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px", fontSize: "0.85rem", backgroundColor: "#fff",
                "& fieldset": { borderColor: "#E2E8F0" },
                "&:hover fieldset": { borderColor: "#CBD5E1" },
                "&.Mui-focused fieldset": { borderColor: "var(--gpr-primary, #005081)", borderWidth: 1.5 },
              },
              "& input": {
                borderBottom: "none !important",
                boxShadow: "none !important",
                outline: "none !important",
                background: "transparent !important",
              },
              "& input::after, & input::before": { display: "none !important" },
            }}
          />
        )}
        {carteTelephone && (
          <Box sx={{ display: "none", "@media (max-width: 600px)": { display: "flex", flexShrink: 0 } }}>
            <ViewModeToggle value={vueTelephone} onChange={setVueTelephone} />
          </Box>
        )}
        {filters.map((f) => (
          <FormControl key={f.id} size="small" sx={{ minWidth: 160, "@media (max-width: 600px)": { flex: 1, minWidth: 0 } }}>
            <Select
              value={filterValues[f.id] ?? ""}
              onChange={(e) => handleFilterChange(f.id, e.target.value)}
              displayEmpty
              startAdornment={<FilterListIcon sx={{ fontSize: 16, color: "#94A3B8", mr: 0.5 }} />}
              sx={selectSx}
            >
              <MenuItem value="" sx={{ fontSize: "0.84rem" }}>{f.label}</MenuItem>
              {f.options.map((o) => (
                <MenuItem key={o.value} value={o.value} sx={{ fontSize: "0.84rem" }}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        ))}
      </Box>

      {cartesTel && (
        <Box sx={{ display: "none", "@media (max-width: 600px)": { display: "block" } }}>
          {loading ? (
            Array.from({ length: 3 }).map((_, idx) => <Skeleton key={idx} variant="rounded" height={110} sx={{ mb: 1.25, borderRadius: "12px" }} />)
          ) : paginated.length === 0 ? (
            <Box sx={{ py: 6, textAlign: "center", color: "#94A3B8", fontSize: "0.83rem" }}>Aucun élément trouvé</Box>
          ) : (
            paginated.map((row, idx) => (
              <Box key={row.id ?? idx} sx={{ border: "1px solid #E2E8F0", borderRadius: "12px", p: 1.5, mb: 1.25, backgroundColor: "#fff" }}>
                {carteTelephone(row)}
              </Box>
            ))
          )}
        </Box>
      )}

      {/* Tableau (sur téléphone, masqué en vue cartes ; gardé dans la page pour l'export) */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{ border: "1px solid #F1F5F9", borderRadius: "14px", overflowX: "auto", overflowY: "hidden", ...(cartesTel ? { "@media (max-width: 600px)": { display: "none" } } : {}) }}
      >
        <Table size="small" stickyHeader sx={ajusterTel ? { "@media (max-width: 600px)": { tableLayout: "fixed" } } : (tableauCompletTel ? { "@media (max-width: 600px)": { "& th, & td": { whiteSpace: "nowrap" } } } : undefined)} {...(exportClassName ? { id: "as-react-datatable", className: exportClassName } : {})}>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.id}
                  sx={{
                    minWidth: col.minWidth ?? 100,
                    backgroundColor: "#F8FAFC",
                    borderBottom: "2px solid #E2E8F0",
                    py: 1.5, px: 2,
                    fontSize: "0.70rem", fontWeight: 700,
                    color: "#64748B", letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    ...(tenirDansLargeur ? { "@media (max-width: 900px)": { minWidth: 0, px: 1.25 } } : {}),
                    "@media (max-width: 600px)": {
                      ...(ajusterTel ? { px: 1, ...(col.largeurTelephone ? { width: col.largeurTelephone } : {}) } : {}),
                      // tableau complet : largeurs minimales d'ordinateur, il défile de côté
                      ...(tableauCompletTel ? { minWidth: col.minWidth ?? 100, px: 1.25 } : {}),
                      ...(masquerTel(col) ? { display: "none" } : {}),
                      ...fixeSx(col, "#F8FAFC"), ...(tableauCompletTel && col.fixeTelephone ? { zIndex: 3 } : {}),
                    },
                  }}
                  sortDirection={orderBy === col.id ? order : false}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={orderBy === col.id}
                      direction={orderBy === col.id ? order : "asc"}
                      onClick={() => handleSort(col.id)}
                      sx={{
                        "&.Mui-active": { color: "var(--gpr-primary, #005081)" },
                        "& .MuiTableSortLabel-icon": { fontSize: 14 },
                      }}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={idx}>
                  {columns.map((col) => (
                    <TableCell key={col.id} sx={{ py: 1.4, px: 2, ...(masquerTel(col) ? { "@media (max-width: 600px)": { display: "none" } } : {}) }}>
                      <Skeleton variant="text" sx={{ fontSize: "0.83rem", borderRadius: 1 }} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={nbColonnesVisibles} align="center" sx={{ py: 6, color: "#94A3B8" }}>
                  Aucun élément trouvé
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((row, idx) => {
                const cle = row.id ?? idx;
                const ouverte = depliable && Boolean(lignesOuvertes[cle]);
                return (
                <React.Fragment key={cle}>
                <TableRow
                  {...(depliable ? { onClick: (e) => { if (!e.target.closest("button, a, input, select, textarea, [role=button]")) basculerLigne(cle); }, "aria-expanded": ouverte } : {})}
                  sx={{
                    transition: "background 0.15s",
                    "&:hover": { backgroundColor: "#dfeffd !important" },
                    "& td": {
                      borderBottom: "1px solid #F1F5F9",
                      py: 1.4, px: 2,
                      fontSize: "0.83rem", color: "#334155",
                    },
                    ...(tableauCompletTel ? { "@media (max-width: 600px)": { "& td": { px: 1.25 } } } : {}),
                    ...(ajusterTel ? {
                      "@media (max-width: 900px)": { "& td": { px: 1.25 } },
                      "@media (max-width: 600px)": { "& td": { px: 1, overflowWrap: "anywhere" }, "& .MuiIconButton-root": { p: 0.5 } },
                    } : {}),
                    ...(depliable ? { cursor: "pointer" } : {}),
                    ...(ouverte ? { "& > td": { backgroundColor: "#f5f9fc", borderBottomColor: "transparent" } } : {}),
                  }}
                >
                  {columns.map((col) => {
                    const contenu = col.render ? col.render(row) : String(row[col.id] ?? "-");
                    return (
                    <TableCell key={col.id} sx={masquerTel(col) || (tableauCompletTel && col.fixeTelephone)
                      ? { "@media (max-width: 600px)": { ...(masquerTel(col) ? { display: "none" } : {}), ...fixeSx(col, "#fff") } } : undefined}>
                      {depliable && col.id === premiereColVisible ? (
                        // Flèche ▸ : tourne et passe en bleu quand la ligne est dépliée
                        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.75 }}>
                          <Box component="span" aria-hidden sx={{ flexShrink: 0, display: "inline-grid", placeItems: "center", width: 20, height: 20, mt: "1px", borderRadius: "50%", fontSize: 11, transition: "transform .15s",
                            background: ouverte ? "var(--gpr-primary, #005081)" : "#e6f0f6", color: ouverte ? "#fff" : "var(--gpr-primary, #005081)", transform: ouverte ? "rotate(90deg)" : "none" }}>▸</Box>
                          <Box sx={{ minWidth: 0, flex: 1 }}>{contenu}</Box>
                        </Box>
                      ) : contenu}
                    </TableCell>
                    );
                  })}
                </TableRow>
                {ouverte && (
                  // Fiche de la ligne dépliée : une information par ligne, le nom à gauche, la valeur à droite
                  <TableRow>
                    <TableCell colSpan={nbColonnesVisibles} sx={{ backgroundColor: "#f5f9fc", px: 1, pt: 0, pb: 1.5, borderBottom: "1px solid #F1F5F9" }}>
                      <Box sx={{ background: "#fff", border: "1px solid #e2e8f0", borderLeft: `4px solid ${(couleurDetail && couleurDetail(row)) || "var(--gpr-primary, #005081)"}`,
                        borderRadius: "10px", px: 1.5, py: 0.25, display: "grid", gridTemplateColumns: "86px minmax(0, 1fr)",
                        "& > div": { py: 1.1, borderTop: "1px solid #f1f5f9" }, "& > div:nth-of-type(1), & > div:nth-of-type(2)": { borderTop: 0 } }}>
                        {colsRepliees.map((col) => (
                          <React.Fragment key={col.id}>
                            <Box sx={{ fontSize: 10.5, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", pt: "11px !important" }}>{col.libelleDetail || col.label}</Box>
                            <Box sx={{ fontSize: 13, color: "#0f172a", lineHeight: 1.5, overflowWrap: "anywhere" }}>
                              {col.renderDetail ? col.renderDetail(row) : col.render ? col.render(row) : String(row[col.id] ?? "-")}
                            </Box>
                          </React.Fragment>
                        ))}
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
                </React.Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
        rowsPerPageOptions={rowsPerPageOptions}
        labelRowsPerPage="Lignes par page :"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} sur ${count}`}
        sx={{
          ".MuiTablePagination-toolbar": { fontSize: "0.8rem", color: "#64748B" },
          ".MuiTablePagination-select": { fontSize: "0.8rem" },
          ".MuiTablePagination-displayedRows": { fontSize: "0.8rem" },
          "@media (max-width: 600px)": {
            ".MuiTablePagination-toolbar": { pl: 0, pr: 0 },
            ".MuiTablePagination-selectLabel, .MuiTablePagination-input": { display: "none" },
            ".MuiTablePagination-actions": { ml: 1 },
          },
        }}
      />
    </Box>
  );
};

export default ConfigTable;
