import React, { useState, useMemo } from "react";
import {
  Box, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TableSortLabel, TablePagination,
  InputAdornment, TextField, Paper,
  Select, MenuItem, FormControl,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import ClaimsTableRow, { getGravity } from "./ClaimsTableRow";
import { cadreTableauSx, rechercheSx, listeFiltreSx, paginationSx } from "./claimsTableLargeurs";

const STATUS_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  { value: "SAVED",             label: "Enregistrée" },
  { value: "AFFECTED",          label: "Affectée" },
  { value: "DESAPPROUVED",      label: "Désapprouvée" },
  { value: "TREAT",             label: "Traitée" },
  { value: "SATISFIED",         label: "Satisfait" },
  { value: "UNSATISFIED",       label: "Non satisfait" },
  { value: "PARTIAL_SATISFIED", label: "Part. satisfait" },
  { value: "LITIGATION",        label: "Contentieux" },
  { value: "CLASSED",           label: "Classée" },
];

const GRAVITY_OPTIONS = [
  { value: "", label: "Toutes gravités" },
  { value: "GRAVE",  label: "Grave" },
  { value: "MOYEN",  label: "Moyen" },
  { value: "MINEUR", label: "Mineur" },
];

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

// Libellés : les parties ct-* n'apparaissent que lorsque les colonnes sont regroupées (claimsTableLargeurs.js)
const COLUMNS = [
  { id: "code", sortable: true, minWidth: 120,
    label: <><span className="ct-libelle-code">Code client</span><span className="ct-libelle-dossier">Dossier</span></> },
  { id: "objet", label: "Objet / Catégorie", sortable: false, minWidth: 160 },
  { id: "client", label: "Client", sortable: true, minWidth: 150 },
  { id: "status", label: <>Statut<span className="ct-plus-tablette"> / Gravité</span></>, sortable: true, minWidth: 120 },
  { id: "gravity", label: "Gravité", sortable: true, minWidth: 100 },
  { id: "date", label: <>Enregistrée le<span className="ct-plus-tablette"> / Délai</span></>, sortable: true, minWidth: 130 },
  { id: "alert", label: "Délai", sortable: true, minWidth: 90 },
];

const ClaimsTable = ({ items = [], mode, objets, onRowClick, statusOptions, currentUser, showTransmitted = true, showStatusIcons = true }) => {
  const resolvedStatusOptions = statusOptions || STATUS_OPTIONS;
  const [search, setSearch]             = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterGravity, setFilterGravity] = useState("");
  const [orderBy, setOrderBy] = useState("date");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return items.filter((c) => {
      if (q && !(
        c.code?.toLowerCase().includes(q) ||
        c.clientFirstAndLastName?.toLowerCase().includes(q) ||
        c.codeClient?.toLowerCase().includes(q) ||
        c.objet?.libelle?.toLowerCase().includes(q)
      )) return false;
      if (filterStatus && c.status !== filterStatus) return false;
      if (filterGravity) {
        const grav = getGravity(c, mode, objets);
        if (grav !== filterGravity) return false;
      }
      return true;
    });
  }, [items, search, filterStatus, filterGravity, mode, objets]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let va, vb;
      switch (orderBy) {
        case "code": va = a.code || ""; vb = b.code || ""; break;
        case "client": va = a.clientFirstAndLastName || ""; vb = b.clientFirstAndLastName || ""; break;
        case "status": va = a.status || ""; vb = b.status || ""; break;
        case "alert":
          // SLA actif : tri par échéance (le serveur la calcule) ; sans SLA, l'ordre reste celui de la liste
          va = a.sla?.dueAt || "9999"; vb = b.sla?.dueAt || "9999"; break;
        case "gravity":
          va = getGravity(a, mode, objets) || "";
          vb = getGravity(b, mode, objets) || "";
          break;
        case "date":
        default:
          va = a.createdAt || "";
          vb = b.createdAt || "";
      }
      return order === "asc"
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  }, [filtered, orderBy, order, mode, objets]);

  const paginated = sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleSort = (col) => {
    if (orderBy === col) setOrder(order === "asc" ? "desc" : "asc");
    else { setOrderBy(col); setOrder("asc"); }
  };

  return (
    <Box>
      {/* Barre de filtres */}
      <Box sx={{ mb: 2, display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
        <TextField
          size="small"
          placeholder="Rechercher par référence, sujet, client..."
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
            flex: 1, minWidth: 220, ...rechercheSx,
            "& .MuiOutlinedInput-root": {
              borderRadius: "10px",
              fontSize: "0.85rem",
              backgroundColor: "#fff",
              "& fieldset": { borderColor: "#E2E8F0" },
              "&:hover fieldset": { borderColor: "#CBD5E1" },
              "&.Mui-focused fieldset": { borderColor: "var(--gpr-primary, #005081)", borderWidth: 1.5 },
            },
            "& input": { borderBottom: "none !important", boxShadow: "none !important" },
          }}
        />

        <FormControl size="small" sx={{ minWidth: 160, ...listeFiltreSx }}>
          <Select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(0); }}
            displayEmpty
            startAdornment={<FilterListIcon sx={{ fontSize: 16, color: "#94A3B8", mr: 0.5 }} />}
            sx={selectSx}
          >
            {resolvedStatusOptions.map((o) => (
              <MenuItem key={o.value} value={o.value} sx={{ fontSize: "0.84rem" }}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150, ...listeFiltreSx }}>
          <Select
            value={filterGravity}
            onChange={(e) => { setFilterGravity(e.target.value); setPage(0); }}
            displayEmpty
            sx={selectSx}
          >
            {GRAVITY_OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value} sx={{ fontSize: "0.84rem" }}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: "1px solid #F1F5F9",
          borderRadius: "14px",
          ...cadreTableauSx,
        }}
      >
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {COLUMNS.map((col) => (
                <TableCell
                  key={col.id}
                  className={`ct-col-${col.id}`}
                  sx={{
                    minWidth: col.minWidth,
                    backgroundColor: "#F8FAFC",
                    borderBottom: "2px solid #E2E8F0",
                    py: 1.5,
                    px: 2,
                    fontSize: "0.70rem",
                    fontWeight: 700,
                    color: "#64748B",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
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
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 6, color: "#94A3B8" }}>
                  Aucune réclamation trouvée
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((claim, idx) => (
                <ClaimsTableRow
                  key={claim.id || idx}
                  claim={claim}
                  mode={mode}
                  objets={objets}
                  onRowClick={onRowClick}
                  currentUser={currentUser}
                  showTransmitted={showTransmitted}
                  showStatusIcons={showStatusIcons}
                />
              ))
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
        rowsPerPageOptions={[10, 15, 25, 50]}
        labelRowsPerPage="Lignes par page :"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} sur ${count}`}
        sx={paginationSx}
      />
    </Box>
  );
};

export default ClaimsTable;
