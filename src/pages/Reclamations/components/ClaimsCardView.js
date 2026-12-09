import React, { useState, useMemo } from "react";
import {
  Box, InputAdornment, TextField, TablePagination,
  Select, MenuItem, FormControl,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import ClaimCard from "./ClaimCard";
import { getGravity } from "./ClaimsTableRow";
import { rechercheSx, listeFiltreSx, paginationSx } from "./claimsTableLargeurs";

// Autant de cartes de 260 px minimum que la place le permet (menu latéral compris) ; une seule sur téléphone
const grilleCartesSx = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
  gap: 2,
  "@media (max-width: 600px)": { gridTemplateColumns: "minmax(0, 1fr)", gap: 1.25 },
};


const STATUS_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  { value: "SAVED",             label: "Enregistrée" },
  { value: "AFFECTED",          label: "Affectée" },
  { value: "TO_APPROUVED",      label: "À approuver" },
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

/* ─── Main component ─────────────────────────────────────────────────────── */
const ClaimsCardView = ({ items = [], mode, objets, onCardClick, currentUser, showTransmitted = true, showStatusIcons = true }) => {
  const [search, setSearch]               = useState("");
  const [filterStatus, setFilterStatus]   = useState("");
  const [filterGravity, setFilterGravity] = useState("");
  const [page, setPage]                   = useState(0);
  const [rowsPerPage, setRowsPerPage]     = useState(12);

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

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box>
      {/* Barre de filtres */}
      <Box sx={{ mb: 2.5, display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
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
              borderRadius: "10px", fontSize: "0.85rem", backgroundColor: "#fff",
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
            {STATUS_OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value} sx={{ fontSize: "0.84rem" }}>{o.label}</MenuItem>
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
              <MenuItem key={o.value} value={o.value} sx={{ fontSize: "0.84rem" }}>{o.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* État vide */}
      {filtered.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8, color: "#94A3B8", fontSize: "0.9rem" }}>
          Aucune réclamation trouvée
        </Box>
      ) : (
        <Box sx={grilleCartesSx}>
          {paginated.map((claim, idx) => (
            <ClaimCard
              key={claim.id || idx}
              claim={claim}
              mode={mode}
              objets={objets}
              onCardClick={onCardClick}
              currentUser={currentUser}
              showTransmitted={showTransmitted}
              showStatusIcons={showStatusIcons}
            />
          ))}
        </Box>
      )}

      {/* Pagination */}
      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
        rowsPerPageOptions={[12, 24, 48]}
        labelRowsPerPage="Cartes par page :"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} sur ${count}`}
        sx={{ mt: 2, ...paginationSx }}
      />
    </Box>
  );
};

export default ClaimsCardView;
