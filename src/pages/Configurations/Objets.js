import React, { useEffect, useState, useMemo } from "react";
import LastPageIcon from '@mui/icons-material/LastPage';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import {
    Tooltip, IconButton, Box, Typography, Dialog, DialogContent, DialogActions,
    Button, Chip, FormControl, Select as MuiSelect, MenuItem
} from "@mui/material";
import { PictureAsPdf, GridOn } from "@mui/icons-material";
import {
    descriptionChanged, itemsChanged, risqueLevelChanged,
    libelleChanged, selectedItemChanged, objetErrors, idChanged,
    processingTimeChanged, etat3Changed, etat2Changed, etatChanged,
    categorieChanged, categorieLibelleChanged
} from "../../redux/actions/Configurations/ObjetsActions";
import { loadItemFromLocalStorage, today } from "../../Utils/utils";
import { notify } from "../../Utils/alert";
import { MAX_SUBJECT_DURATION } from "../../Utils/globals";
import { slaStatus } from "../../apis/Sla/SlaApi";
import { connect } from "react-redux";
import { ajout, liste, modification, suppression } from "../../apis/Configurations/ObjetsApi";
import { handlePrint } from "../../Utils/tables";
import { table2XLSX } from "../../Utils/tabletoexcel";
import { LoadingButton } from "@mui/lab";
import BlockButton from "../../components/shared/BlockButton";
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import { KTApp } from "../../Utils/blockui";
import ConfigKPIBar from "../../components/shared/ConfigKPIBar";
import ConfigTable from "../../components/shared/ConfigTable";
import TableauExportExcel from "../../components/shared/TableauExportExcel";
import ConfigCardView from "../../components/shared/ConfigCardView";
import AddDuplicateFormModal from "../../components/shared/AddDuplicateFormModal";

import ViewModeToggle from "../../components/shared/ViewModeToggle";
import AssignmentIcon from "@mui/icons-material/Assignment";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

const LEVEL_OPTIONS = [
    { label: "Mineur", value: "MINEUR" },
    { label: "Moyen",  value: "MOYEN"  },
    { label: "Grave",  value: "GRAVE"  },
];

const Objets = (props) => {
    let categories;
    try { categories = loadItemFromLocalStorage('app-categories'); }
    catch (e) { categories = []; }
    const categorieOptions = (categories || []).map(c => ({ label: c.libelle, value: c.id }));

    const [isLoading, setIsLoading]         = useState(false);
    const [addModalOpen, setAddModalOpen]   = useState(false);
    const [addLoading, setAddLoading]       = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editLoading, setEditLoading]     = useState(false);
    const [editForm, setEditForm]           = useState({ libelle: "", description: "", risqueLevel: "", categorie: "", categorieLibelle: "", processingTime: "", takeoverHours: "" });
    // Suivi des délais (SLA) actif : l'objet peut aussi avoir son propre délai de prise en charge
    const [slaOn, setSlaOn] = useState(false);
    useEffect(() => { slaStatus().then((s) => setSlaOn(!!s?.enabled)).catch(() => {}); }, []);
    const [editErrors, setEditErrors]       = useState({});
    const [deleteConfirm, setDeleteConfirm] = useState({ open: false, item: null, loading: false });
    const [viewMode, setViewMode]           = useState("list");
    const [activeChip, setActiveChip]       = useState("ALL");

    useEffect(() => {
        KTApp.blockPage({ overlayColor: "#000000", type: "v2", state: "danger", message: "En cours de chargement..." });
        setIsLoading(true);
        liste(props).then(() => {}).finally(() => { setIsLoading(false); KTApp.unblockPage(); });
        window.$('.tooltipped').tooltip();
        return clearComponentState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const KPI_CONFIG = [
        { key: "total",  label: "Total objets",  icon: AssignmentIcon,   iconBg: "var(--gpr-primary-light, #DBEAFE)", iconColor: "var(--gpr-primary, #1D4ED8)", borderColor: "var(--gpr-primary, #3B82F6)", filter: () => true },
        { key: "grave",  label: "Risque Grave",  icon: ErrorOutlineIcon, iconBg: "#FEE2E2", iconColor: "#B91C1C", borderColor: "#EF4444", filter: (i) => i.risqueLevel === "GRAVE" },
        { key: "moyen",  label: "Risque Moyen",  icon: WarningAmberIcon, iconBg: "#FEF3C7", iconColor: "#B45309", borderColor: "#F59E0B", filter: (i) => i.risqueLevel === "MOYEN" },
        { key: "mineur", label: "Risque Mineur", icon: InfoOutlinedIcon, iconBg: "#D1FAE5", iconColor: "#065F46", borderColor: "#10B981", filter: (i) => i.risqueLevel === "MINEUR" },
    ];
    const CHIPS_CONFIG = [
        { value: "ALL",    label: "Tous",   filter: () => true },
        { value: "GRAVE",  label: "Grave",  filter: (i) => i.risqueLevel === "GRAVE" },
        { value: "MOYEN",  label: "Moyen",  filter: (i) => i.risqueLevel === "MOYEN" },
        { value: "MINEUR", label: "Mineur", filter: (i) => i.risqueLevel === "MINEUR" },
    ];
    const filteredItems = useMemo(() => {
        const chip = CHIPS_CONFIG.find(c => c.value === activeChip);
        const base = chip ? props.items.filter(chip.filter) : props.items;
        return [...base].sort((a, b) => (new Date(b.createdAt || 0) - new Date(a.createdAt || 0)) || ((b.id || 0) - (a.id || 0)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.items, activeChip]);

    const pdfColumns = [
        { key: "libelle", text: "Intitulé", align: "left", sortable: true },
        { key: "description", text: "Description", align: "left", sortable: true },
        { key: "categorie", text: "Catégorie", align: "left", sortable: true },
        { key: "risqueLevel", text: "Niveau", align: "left", sortable: true },
        { key: "processingTime", text: "Délai", align: "left", sortable: true },
    ];
    const pdfConfig = {
        page_size: 15, filename: "Objets",
        language: { length_menu: "Afficher _MENU_ éléments", filter: "Rechercher...", info: "...", zero_records: "Aucun élément", no_data_text: "Aucun élément", loading_text: "Chargement...",
            pagination: { first: <FirstPageIcon />, previous: <ChevronLeftIcon />, next: <ChevronRightIcon />, last: <LastPageIcon /> } }
    };

    function clearComponentState() {
        props.idChanged(""); props.libelleChanged(""); props.risqueLevelChanged(""); props.categorieChanged("");
        props.categorieLibelleChanged(""); props.descriptionChanged(""); props.processingTimeChanged("");
        props.objetErrors({}); props.selectedItemChanged({});
    }

    const addFields = [
        { key: "libelle", label: "Intitulé de l'objet", required: true, fullWidth: false, placeholder: "Ex: Rançonnement, Discrimination..." },
        { key: "description", label: "Description", type: "textarea", fullWidth: true, placeholder: "Description de l'objet" },
        {
            key: "risqueLevel", label: "Niveau de gravité", required: true, fullWidth: false,
            render: (value, onChange) => (
                <FormControl fullWidth size="small" sx={{ mt: 0.5 }}>
                    <MuiSelect value={value || ""} onChange={(e) => onChange(e.target.value)} displayEmpty sx={{ borderRadius: 2, fontSize: 14 }}>
                        <MenuItem value=""><em style={{ color: "#94a3b8" }}>Sélectionner le niveau</em></MenuItem>
                        {LEVEL_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                    </MuiSelect>
                </FormControl>
            ),
        },
        {
            key: "categorie", label: "Catégorie", required: true, fullWidth: false,
            render: (value, onChange) => (
                <FormControl fullWidth size="small" sx={{ mt: 0.5 }}>
                    <MuiSelect value={value || ""} onChange={(e) => { const opt = categorieOptions.find(c => c.value === e.target.value); onChange(e.target.value, opt?.label); }} displayEmpty sx={{ borderRadius: 2, fontSize: 14 }}>
                        <MenuItem value=""><em style={{ color: "#94a3b8" }}>Sélectionner la catégorie</em></MenuItem>
                        {categorieOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                    </MuiSelect>
                </FormControl>
            ),
        },
        {
            key: "processingTime", label: `Délai de résolution (jours ouvrés, max ${MAX_SUBJECT_DURATION})`, required: true, fullWidth: false,
            render: (value, onChange) => (
                <input type="number" className="telephone:text-base" min={1} max={MAX_SUBJECT_DURATION} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="Ex : 5"
                    style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #e2e8f0", borderRadius: 9, padding: "10.5px 14px", fontSize: 14, outline: "none", background: "#fff", color: "#1e293b", height: 40 }}
                    onFocus={(e) => { e.target.style.borderColor = "var(--gpr-primary)"; }} onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; }} />
            ),
        },
        ...(slaOn ? [{
            key: "takeoverHours", label: "Prise en charge (heures) — vide : valeur des paramètres", required: false, fullWidth: false,
            render: (value, onChange) => (
                <input type="number" className="telephone:text-base" min={1} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="Vide = paramètres"
                    style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #e2e8f0", borderRadius: 9, padding: "10.5px 14px", fontSize: 14, outline: "none", background: "#fff", color: "#1e293b", height: 40 }}
                    onFocus={(e) => { e.target.style.borderColor = "var(--gpr-primary)"; }} onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; }} />
            ),
        }] : []),
    ];
    const handleModalSubmit = async (items, { resteDesDoublons } = {}) => {
        // Un résultat par élément : la fenêtre vide ceux enregistrés et garde le doublon / l'échec
        // Même contrôle du délai qu'à la modification : entre 1 et le maximum (vide autorisé seulement si le SLA est actif).
        for (const item of items) {
            const delai = Number(item.processingTime);
            const vide = item.processingTime === undefined || item.processingTime === null || item.processingTime === "";
            if (vide || delai < 1 || delai > MAX_SUBJECT_DURATION) {
                notify(`Erreur - Délai de « ${item.libelle || "l'objet"} » : entre 1 et ${MAX_SUBJECT_DURATION} jours`, "error");
                return false;
            }
            if (slaOn && item.takeoverHours && Number(item.takeoverHours) < 1) {
                notify(`Erreur - Prise en charge de « ${item.libelle || "l'objet"} » : au moins 1 heure, ou vide`, "error");
                return false;
            }
        }
        setAddLoading(true);
        try {
            const resultats = [];
            for (const item of items) {
                resultats.push(Boolean(await ajout({ libelle: item.libelle, description: item.description, risqueLevel: item.risqueLevel, categorie: item.categorie, processingTime: Number(item.processingTime) || 0, takeoverHours: item.takeoverHours ? Number(item.takeoverHours) : null }, props)));
            }
            if (!resteDesDoublons && resultats.every(Boolean)) setAddModalOpen(false);
            return resultats;
        } finally { setAddLoading(false); }
    };

    const handleEditClick = (sp) => {
        props.idChanged(sp.id); props.selectedItemChanged(sp);
        setEditForm({
            libelle: sp.libelle || "", description: sp.description || "",
            risqueLevel: sp.risqueLevel || "", categorie: sp.categorie?.id || "",
            categorieLibelle: sp.categorie?.libelle || "", processingTime: sp.processingTime || "", takeoverHours: sp.takeoverHours || "",
        });
        setEditErrors({}); setEditModalOpen(true);
    };
    const handleEditFormSubmit = () => {
        const errs = {};
        if (!editForm.libelle.trim()) errs.libelle = "Champ requis";
        if (!editForm.risqueLevel) errs.risqueLevel = "Champ requis";
        if (!editForm.categorie) errs.categorie = "Champ requis";
        const delai = Number(editForm.processingTime);
        if (!editForm.processingTime || delai < 1 || delai > MAX_SUBJECT_DURATION) {
            errs.processingTime = `Requis, entre 1 et ${MAX_SUBJECT_DURATION}`;
        }
        if (slaOn && editForm.takeoverHours && Number(editForm.takeoverHours) < 1) errs.takeoverHours = "Au moins 1 heure, ou vide";
        if (Object.keys(errs).length) { setEditErrors(errs); return; }
        setEditLoading(true); props.etat2Changed(true);
        modification({ id: props.id, libelle: editForm.libelle, description: editForm.description, risqueLevel: editForm.risqueLevel, categorie: editForm.categorie, processingTime: Number(editForm.processingTime) || 0, takeoverHours: editForm.takeoverHours ? Number(editForm.takeoverHours) : null }, props)
            .then((ok) => { if (!ok) return; setEditModalOpen(false); clearComponentState(); })
            .finally(() => { setEditLoading(false); props.etat2Changed(false); });
    };
    const handleDelete = () => {
        const sp = deleteConfirm.item; if (!sp) return;
        setDeleteConfirm(p => ({ ...p, loading: true })); props.etat3Changed(true);
        suppression(props, sp).then(() => { clearComponentState(); setDeleteConfirm({ open: false, item: null, loading: false }); }).finally(() => { props.etat3Changed(false); });
    };

    const selectStyle = (hasErr) => ({ width: "100%", boxSizing: "border-box", border: hasErr ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0", borderRadius: 9, padding: "0 14px", fontSize: 14, background: "#fff", color: "#1e293b", height: 40 });

    return (
        <>
            <div className="card-panel tablette:m-0 tablette:p-4 telephone:p-3">
                <AddDuplicateFormModal open={addModalOpen} onClose={() => setAddModalOpen(false)} title="Ajouter des objets de réclamation" fields={addFields} onSubmit={handleModalSubmit} champUnique="libelle" existants={(props.items || []).map((x) => x.libelle)} loading={addLoading} maxWidth="md" addLabel="Ajouter un autre objet" />

                <Dialog open={editModalOpen} onClose={() => { if (!editLoading) { setEditModalOpen(false); clearComponentState(); } }} fullWidth maxWidth="md" PaperProps={{ style: { borderRadius: 16, overflow: "hidden" }, sx: { "@media (max-width: 600px)": { m: 1.5, width: "calc(100% - 24px)", maxHeight: "calc(100% - 24px)" } } }}>
                    <div className="telephone:px-4 telephone:py-3.5" style={{ background: "linear-gradient(135deg, var(--gpr-primary-dark) 0%, var(--gpr-primary) 100%)", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}><EditIcon style={{ color: "#fff", fontSize: 20 }} /></div>
                            <div><div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Modifier l'objet</div><div style={{ color: "rgba(255,255,255,0.7)", fontSize: 11.5, marginTop: 2 }}>{editForm.libelle}</div></div>
                        </div>
                        <IconButton onClick={() => { if (!editLoading) { setEditModalOpen(false); clearComponentState(); } }} disabled={editLoading} size="small" style={{ background: "rgba(255,255,255,0.15)", color: "#fff", borderRadius: 8 }}><CloseIcon style={{ fontSize: 16 }} /></IconButton>
                    </div>
                    <DialogContent sx={{ p: 3, "@media (max-width: 600px)": { p: 2 } }}>
                        <div className="telephone:grid-cols-1 telephone:gap-3.5" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
                            <div>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>Intitulé <span style={{ color: "#ef4444" }}>*</span></label>
                                <input className="telephone:text-base" value={editForm.libelle} onChange={(e) => { setEditForm(p => ({ ...p, libelle: e.target.value })); setEditErrors(p => ({ ...p, libelle: "" })); }} placeholder="Ex: Rançonnement"
                                    style={{ ...selectStyle(editErrors.libelle) }} onFocus={(e) => { if (!editErrors.libelle) e.target.style.borderColor = "var(--gpr-primary)"; }} onBlur={(e) => { if (!editErrors.libelle) e.target.style.borderColor = "#e2e8f0"; }} />
                                {editErrors.libelle && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 3 }}>{editErrors.libelle}</div>}
                            </div>
                            <div style={{ gridColumn: "1 / -1" }}>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>Description</label>
                                <textarea className="telephone:text-base" value={editForm.description} onChange={(e) => setEditForm(p => ({ ...p, description: e.target.value }))} placeholder="Description" rows={3}
                                    style={{ width: "100%", boxSizing: "border-box", resize: "vertical", border: "1.5px solid #e2e8f0", borderRadius: 9, padding: "9px 12px", fontSize: 13, outline: "none", background: "#fff", color: "#1e293b", whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "inherit" }} onFocus={(e) => { e.target.style.borderColor = "var(--gpr-primary)"; }} onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; }} />
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>Niveau de gravité <span style={{ color: "#ef4444" }}>*</span></label>
                                <FormControl fullWidth size="small" error={!!editErrors.risqueLevel}>
                                    <MuiSelect value={editForm.risqueLevel || ""} onChange={(e) => { setEditForm(p => ({ ...p, risqueLevel: e.target.value })); setEditErrors(p => ({ ...p, risqueLevel: "" })); }} displayEmpty sx={{ borderRadius: 2, fontSize: 14, border: editErrors.risqueLevel ? "1.5px solid #ef4444" : undefined }}>
                                        <MenuItem value=""><em style={{ color: "#94a3b8" }}>Sélectionner...</em></MenuItem>
                                        {LEVEL_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                                    </MuiSelect>
                                </FormControl>
                                {editErrors.risqueLevel && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 3 }}>{editErrors.risqueLevel}</div>}
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>Catégorie <span style={{ color: "#ef4444" }}>*</span></label>
                                <FormControl fullWidth size="small" error={!!editErrors.categorie}>
                                    <MuiSelect value={editForm.categorie || ""} onChange={(e) => { const opt = categorieOptions.find(c => c.value === e.target.value); setEditForm(p => ({ ...p, categorie: e.target.value, categorieLibelle: opt?.label || "" })); setEditErrors(p => ({ ...p, categorie: "" })); }} displayEmpty sx={{ borderRadius: 2, fontSize: 14, border: editErrors.categorie ? "1.5px solid #ef4444" : undefined }}>
                                        <MenuItem value=""><em style={{ color: "#94a3b8" }}>Sélectionner...</em></MenuItem>
                                        {categorieOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                                    </MuiSelect>
                                </FormControl>
                                {editErrors.categorie && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 3 }}>{editErrors.categorie}</div>}
                            </div>
                            <div>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>Délai (jours) <span style={{ color: "#ef4444" }}>*</span></label>
                                <input type="number" className="telephone:text-base" min={1} max={MAX_SUBJECT_DURATION} value={editForm.processingTime} onChange={(e) => { setEditForm(p => ({ ...p, processingTime: e.target.value })); setEditErrors(p => ({ ...p, processingTime: "" })); }} placeholder={`Max ${MAX_SUBJECT_DURATION}`}
                                    style={{ ...selectStyle(editErrors.processingTime) }} onFocus={(e) => { if (!editErrors.processingTime) e.target.style.borderColor = "var(--gpr-primary)"; }} onBlur={(e) => { if (!editErrors.processingTime) e.target.style.borderColor = "#e2e8f0"; }} />
                                {editErrors.processingTime && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 3 }}>{editErrors.processingTime}</div>}
                            </div>
                            {slaOn && (
                                <div>
                                    <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>Prise en charge (heures)</label>
                                    <input type="number" className="telephone:text-base" min={1} value={editForm.takeoverHours} onChange={(e) => { setEditForm(p => ({ ...p, takeoverHours: e.target.value })); setEditErrors(p => ({ ...p, takeoverHours: "" })); }} placeholder="Vide = paramètres"
                                        style={{ ...selectStyle(editErrors.takeoverHours) }} />
                                    {editErrors.takeoverHours && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 3 }}>{editErrors.takeoverHours}</div>}
                                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>Vide : valeur des paramètres du suivi des délais</div>
                                </div>
                            )}
                        </div>
                    </DialogContent>
                    <DialogActions className="telephone:px-4 telephone:[&>span]:flex-1 telephone:[&_button]:w-full telephone:[&_button]:h-[42px]" style={{ padding: "12px 20px 16px", borderTop: "1px solid #f1f5f9", gap: 10 }}>
                        <BlockButton disabled={editLoading}><Button onClick={() => { setEditModalOpen(false); clearComponentState(); }} disabled={editLoading} variant="outlined" sx={{ textTransform: "none", borderRadius: 2, borderColor: "#e2e8f0", color: "#64748b", fontWeight: 600, px: 3 }}>Annuler</Button></BlockButton>
                        <BlockButton disabled={editLoading}><LoadingButton onClick={handleEditFormSubmit} loading={editLoading} loadingPosition="start" startIcon={<SaveIcon style={{ fontSize: 15 }} />} variant="contained" sx={{ textTransform: "none", borderRadius: 2, fontWeight: 700, px: 3, background: "var(--gpr-primary, #005081)", "&:hover": { background: "var(--gpr-primary-dark, #003d63)" }, "&.Mui-disabled": { opacity: 0.6 } }}>Modifier</LoadingButton></BlockButton>
                    </DialogActions>
                </Dialog>

                <Dialog open={deleteConfirm.open} onClose={() => { if (!deleteConfirm.loading) setDeleteConfirm({ open: false, item: null, loading: false }); }} maxWidth="xs" fullWidth PaperProps={{ style: { borderRadius: 16, overflow: "hidden" } }}>
                    <div style={{ background: "linear-gradient(135deg, var(--gpr-primary-dark, #003d62) 0%, var(--gpr-primary, #005081) 100%)", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}><DeleteIcon style={{ color: "#fff", fontSize: 20 }} /></div>
                            <div><div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Supprimer l'objet</div><div style={{ color: "rgba(255,255,255,0.75)", fontSize: 11.5, marginTop: 2 }}>{deleteConfirm.item?.libelle}</div></div>
                        </div>
                        <IconButton onClick={() => setDeleteConfirm({ open: false, item: null, loading: false })} disabled={deleteConfirm.loading} size="small" style={{ background: "rgba(255,255,255,0.15)", color: "#fff", borderRadius: 8 }}><CloseIcon style={{ fontSize: 16 }} /></IconButton>
                    </div>
                    <DialogContent sx={{ px: 3, pt: 3, pb: 1 }}><p style={{ margin: 0, fontSize: 14, color: "#334155", lineHeight: 1.6 }}>Confirmez-vous la suppression de <strong style={{ color: "#0f172a" }}>{deleteConfirm.item?.libelle}</strong> ? Cette action est irréversible.</p></DialogContent>
                    <DialogActions style={{ padding: "12px 20px 16px", gap: 10 }}>
                        <BlockButton disabled={deleteConfirm.loading}><Button onClick={() => setDeleteConfirm({ open: false, item: null, loading: false })} disabled={deleteConfirm.loading} variant="outlined" sx={{ textTransform: "none", borderRadius: 2, borderColor: "#e2e8f0", color: "#64748b", fontWeight: 600, px: 3 }}>Annuler</Button></BlockButton>
                        <BlockButton disabled={deleteConfirm.loading}><LoadingButton onClick={handleDelete} loading={deleteConfirm.loading} loadingPosition="start" startIcon={<DeleteIcon style={{ fontSize: 15 }} />} variant="contained" color="error" sx={{ textTransform: "none", borderRadius: 2, fontWeight: 700, px: 3, background: "linear-gradient(135deg, var(--gpr-primary-dark, #003d62), var(--gpr-primary, #005081))", "&:hover": { background: "var(--gpr-primary-dark, #003d62)" }, "&.Mui-disabled": { opacity: 0.6 } }}>Supprimer</LoadingButton></BlockButton>
                    </DialogActions>
                </Dialog>

                <ConfigKPIBar items={props.items} kpis={KPI_CONFIG} />
                <Box sx={{ display: "flex", gap: 1, mb: 2.5, alignItems: "center", flexWrap: "wrap", "@media (max-width: 600px)": { flexWrap: "nowrap", mb: 1.75 } }}>
                    <Box sx={{ display: "flex", gap: 1, flex: 1, "@media (max-width: 600px)": { gap: 0.75, flexWrap: "wrap", minWidth: 0 } }}>{CHIPS_CONFIG.map(chip => (<Chip key={chip.value} label={chip.label} onClick={() => setActiveChip(chip.value)} color={activeChip === chip.value ? "primary" : "default"} variant={activeChip === chip.value ? "filled" : "outlined"} size="small" sx={{ borderRadius: "8px", fontWeight: activeChip === chip.value ? 700 : 400, fontSize: "0.78rem" }} />))}</Box>
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                        <ViewModeToggle value={viewMode} onChange={setViewMode} />
                    </Box>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "nowrap", gap: 1, "@media (max-width: 600px)": { flexWrap: "wrap" } }}>
                    <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#0F172A", flexShrink: 0, "@media (max-width: 600px)": { flexBasis: "100%" } }}>Liste des objets de réclamation</Typography>
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexShrink: 0, "@media (max-width: 600px)": { flex: 1 } }}>
                        <Tooltip title="Exporter en PDF"><IconButton onClick={() => { const pi = props.items.map(i => ({ ...i, categorie: i?.categorie?.libelle ?? "-" })); handlePrint(pdfConfig, pdfColumns, pi, 0); }} sx={{ border: "1px solid #e2e8f0", borderRadius: 2, color: "#ef4444", "&:hover": { background: "#fee2e2" } }} size="small"><PictureAsPdf fontSize="small" /></IconButton></Tooltip>
                        <Tooltip title="Exporter en Excel"><IconButton onClick={() => table2XLSX("Liste_des_objets" + today().replaceAll("/", ""), "app-objets")} sx={{ border: "1px solid #e2e8f0", borderRadius: 2, color: "#16a34a", "&:hover": { background: "#dcfce7" } }} size="small"><GridOn fontSize="small" /></IconButton></Tooltip>
                        <LoadingButton onClick={() => setAddModalOpen(true)} variant="contained" startIcon={<AddIcon />} sx={{ textTransform: "none", borderRadius: 2, fontWeight: 700, background: "var(--gpr-primary, #005081)", "&:hover": { background: "var(--gpr-primary-dark, #003d63)" }, fontSize: "0.82rem", px: 2.5, whiteSpace: "nowrap", "@media (max-width: 600px)": { flex: 1, height: 38 } }}>Ajouter</LoadingButton>
                    </Box>
                </Box>
                {/* Export Excel : toute la liste, quelle que soit la vue (voir TableauExportExcel) */}
                <TableauExportExcel className="app-objets" lignes={filteredItems} colonnes={[
                    { label: "Intitulé", texte: (x) => x.libelle },
                    { label: "Description", texte: (x) => x.description },
                    { label: "Catégorie", texte: (x) => x?.categorie?.libelle },
                    { label: "Niveau de gravité", texte: (x) => x.risqueLevel },
                    { label: "Délai (j)", texte: (x) => x.processingTime },
                ]} />
                {viewMode === "list" ? (
                    <ConfigTable items={filteredItems} tenirDansLargeur columns={[
                        { id: "libelle",        label: "Intitulé",           sortable: true,  minWidth: 160 },
                        { id: "description",    label: "Description",         sortable: true,  minWidth: 180, replierTelephone: true },
                        { id: "categorie",      label: "Catégorie",           sortable: false, minWidth: 130, replierTelephone: true, render: (sp) => sp?.categorie?.libelle ?? "-" },
                        { id: "risqueLevel",    label: "Niveau de gravité",   sortable: true,  minWidth: 130, largeurTelephone: 84, render: (sp) => {
                            const colors = { GRAVE: "#EF4444", MOYEN: "#F59E0B", MINEUR: "#10B981" };
                            return <span style={{ color: colors[sp.risqueLevel] ?? "#64748B", fontWeight: 600 }}>{sp.risqueLevel}</span>;
                        }},
                        { id: "processingTime", label: "Délai (j)",           sortable: true,  minWidth: 90, largeurTelephone: 56 },
                        { id: "actions",        label: "Actions",             sortable: false, minWidth: 110, largeurTelephone: 88, render: (sp) => (
                            <div style={{ display: "flex", gap: "5px" }}>
                                <Tooltip title="Modifier"><IconButton onClick={() => handleEditClick(sp)} color="primary"><EditIcon /></IconButton></Tooltip>
                                <Tooltip title="Supprimer"><IconButton onClick={() => setDeleteConfirm({ open: true, item: sp, loading: false })} color="error"><DeleteIcon /></IconButton></Tooltip>
                            </div>
                        )},
                    ]} searchFields={["libelle", "description", "categorie.libelle", "risqueLevel"]}
                    filters={[{ id: "risqueLevel", label: "Tous les niveaux", options: [{ value: "GRAVE", label: "Grave" }, { value: "MOYEN", label: "Moyen" }, { value: "MINEUR", label: "Mineur" }], filterFn: (row, val) => row.risqueLevel === val }]}
                    defaultSort={null} />
                ) : (
                    <ConfigCardView items={filteredItems} titleField="libelle" subtitleField="description"
                        badgeField="risqueLevel" badgeColorMap={{ GRAVE: "#EF4444", MOYEN: "#F59E0B", MINEUR: "#10B981" }}
                        extraFields={[
                            { label: "Catégorie", render: (sp) => sp?.categorie?.libelle ?? "-" },
                            { label: "Délai",     render: (sp) => sp.processingTime ? `${sp.processingTime} jour(s)` : "-" },
                        ]}
                        searchFields={["libelle", "description", "categorie.libelle", "risqueLevel"]}
                        onEdit={(sp) => handleEditClick(sp)}
                        onDelete={(sp) => setDeleteConfirm({ open: true, item: sp, loading: false })}
                    />
                )}
            </div>
        </>
    );
};

const mapStateToProps = (state) => ({
    isLoading: state.objet.isLoading, id: state.objet.id, libelle: state.objet.libelle,
    description: state.objet.description, processingTime: state.objet.processingTime,
    risqueLevel: state.objet.risqueLevel, categorie: state.objet.categorie,
    categorieLibelle: state.objet.categorieLibelle, items: state.objet.items,
    selectedItem: state.objet.selectedItem, errors: state.objet.objet_errors,
    etat: state.objet.etat, etat2: state.objet.etat2, etat3: state.objet.etat3,
});
const mapDispatchToProps = (dispatch) => ({
    objetErrors: (err) => dispatch(objetErrors(err)),
    idChanged: (id) => dispatch(idChanged(id)),
    libelleChanged: (l) => dispatch(libelleChanged(l)),
    descriptionChanged: (d) => dispatch(descriptionChanged(d)),
    risqueLevelChanged: (r) => dispatch(risqueLevelChanged(r)),
    categorieChanged: (c) => dispatch(categorieChanged(c)),
    categorieLibelleChanged: (c) => dispatch(categorieLibelleChanged(c)),
    processingTimeChanged: (p) => dispatch(processingTimeChanged(p)),
    itemsChanged: (i) => dispatch(itemsChanged(i)),
    selectedItemChanged: (s) => dispatch(selectedItemChanged(s)),
    etatChanged: (e) => dispatch(etatChanged(e)),
    etat2Changed: (e) => dispatch(etat2Changed(e)),
    etat3Changed: (e) => dispatch(etat3Changed(e)),
});
export default connect(mapStateToProps, mapDispatchToProps)(Objets);
