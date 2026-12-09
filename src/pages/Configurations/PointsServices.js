import React, { useEffect, useRef, useState, useMemo } from "react";
import Select from "react-select";
import LastPageIcon from '@mui/icons-material/LastPage';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ReactDatatable from "@ashvin27/react-datatable";
import EditIcon from "@mui/icons-material/Edit";
import { Tooltip, IconButton, Box, Typography, MenuItem, FormControl, Select as MuiSelect, InputLabel, Dialog, DialogContent, DialogActions, Button } from "@mui/material";
import {
    descriptionChanged,
    idChanged,
    itemsChanged,
    psErrors,
    typeChanged,
    libelleChanged, selectedItemChanged, etatChanged, etat2Changed, etat3Changed,
    unitLibelleChanged,
    unitChanged
} from "../../redux/actions/Configurations/PointsServicesActions";
import { connect } from "react-redux";
import excel from '../../assets/images/excel.svg'
import pdf from '../../assets/images/pdf.svg'
import { groupBy, loadItemFromLocalStorage, loadItemFromSessionStorage, today } from "../../Utils/utils";
import { ajout, all, disabled, modification, suppression } from "../../apis/Configurations/PointsServicesApi";
import { handlePrint } from "../../Utils/tables";
import { table2XLSX } from "../../Utils/tabletoexcel";
import BorderColorIcon from '@mui/icons-material/BorderColor';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { LoadingButton } from "@mui/lab";
import BlockButton from "../../components/shared/BlockButton";
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import { Block, BlockOutlined, PersonOff, TaskAlt, PictureAsPdf, GridOn } from "@mui/icons-material";
import { notify } from "../../Utils/alert";
import { Chip } from "@mui/material";
import { KTApp } from "../../Utils/blockui";
import ConfigKPIBar from "../../components/shared/ConfigKPIBar";
import ConfigTable from "../../components/shared/ConfigTable";
import TableauExportExcel from "../../components/shared/TableauExportExcel";
import FiltreTelephone from "../../components/shared/FiltreTelephone";
import ConfigCardView from "../../components/shared/ConfigCardView";
import AddDuplicateFormModal from "../../components/shared/AddDuplicateFormModal";
import LocalisationPointService, { localisationDepuis, localisationPourServeur, localisationVide, verifierLocalisation } from "./LocalisationPointService";
import { enregistrerLocalisationApi, localisationsPointsServiceApi } from "../../apis/Rapports/CarteApi";
import ViewModeToggle from "../../components/shared/ViewModeToggle";
import ArbrePointsService from "../../components/shared/ArbrePointsService";
import AssignmentIcon from "@mui/icons-material/Assignment";
import PlaceIcon from "@mui/icons-material/Place";
import BusinessIcon from "@mui/icons-material/Business";
import StoreIcon from "@mui/icons-material/Store";
import AddIcon from "@mui/icons-material/Add";
const styles = {
    control: base => ({
        ...base,
        height: 35,
        minHeight: 35
    }),
    menu: provided => ({ ...provided, zIndex: 9999 })
};
const PointsServices = (props) => {
    const [isLoading, setIsLoading] = useState(false);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [addLoading, setAddLoading] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editLoading, setEditLoading] = useState(false);
    const [editForm, setEditForm] = useState({ libelle: "", description: "", type: "", direction_id: "" });
    const [editErrors, setEditErrors] = useState({});
    // Localisation (carte du rapport Global) : chargée à l'ouverture de la modification, enregistrée après elle.
    const [localisation, setLocalisation] = useState(localisationVide());
    const [localisationErreur, setLocalisationErreur] = useState("");
    // Localisations de tous les points de service, pour les afficher dans la liste (par identifiant)
    const [localisations, setLocalisations] = useState({});
    const chargerLocalisations = () =>
        localisationsPointsServiceApi()
            .then((r) => { if (r?.status) setLocalisations(Object.fromEntries((r.content || []).map((l) => [l.id, l]))); })
            .catch(() => {});

    // Modals de confirmation
    const [disableConfirm, setDisableConfirm] = useState({ open: false, id: null, isDisabled: true, loading: false });
    const [deleteConfirm, setDeleteConfirm] = useState({ open: false, sp: null, loading: false });

    useEffect(() => {
        KTApp.blockPage({
            overlayColor: "#000000",
            type: "v2",
            state: "danger",
            message: "En cours de chargement...",
        });
        setIsLoading(true);
        all(props).then((r) => { }).finally(() => {
            setIsLoading(false);
            KTApp.unblockPage();
        });
        chargerLocalisations();

        window.$('.tooltipped').tooltip();
        //cleanup
        return clearComponentState();
    }, []);

    const topRef = useRef(null);

    // ── Vue mode ──────────────────────────────────────────────────────────
    const [viewMode, setViewMode] = useState("list");
    const [activeChip, setActiveChip] = useState("ALL");

    const KPI_CONFIG = [
        { key: "total",      label: "Total",              icon: AssignmentIcon, iconBg: "var(--gpr-primary-light, #DBEAFE)", iconColor: "var(--gpr-primary, #1D4ED8)", borderColor: "var(--gpr-primary, #3B82F6)", filter: () => true },
        { key: "directions", label: "Directions",         icon: BusinessIcon,   iconBg: "#EDE9FE", iconColor: "#6D28D9", borderColor: "#8B5CF6", filter: (i) => i.type === "DIRECTION" && !i.deleted },
        { key: "agences",    label: "Agences & Guichets", icon: StoreIcon,      iconBg: "#D1FAE5", iconColor: "#065F46", borderColor: "#10B981", filter: (i) => ["AGENCE","GUICHET"].includes(i.type) && !i.deleted },
        { key: "inactifs",   label: "Désactivés",         icon: Block,          iconBg: "#FEE2E2", iconColor: "#B91C1C", borderColor: "#EF4444", filter: (i) => i.deleted },
    ];

    const CHIPS_CONFIG = [
        { value: "ALL",       label: "Tous",       filter: () => true },
        { value: "DIRECTION", label: "Directions", filter: (i) => i.type === "DIRECTION" },
        { value: "AGENCE",    label: "Agences",    filter: (i) => i.type === "AGENCE" },
        { value: "GUICHET",   label: "Guichets",   filter: (i) => i.type === "GUICHET" },
        { value: "DISABLED",  label: "Désactivés", filter: (i) => i.deleted },
    ];

    // Ville · quartier, et lien vers la position GPS si elle est renseignée
    const afficherLocalisation = (sp) => {
        const l = localisations[sp.id];
        const lieu = [l?.ville, l?.quartier].filter(Boolean).join(" · ");
        const gps = l?.latitude != null && l?.longitude != null && l?.latitude !== "" && l?.longitude !== "";
        if (!lieu && !gps) return <span style={{ color: "#94a3b8", fontSize: 12.5 }}>Non renseignée</span>;
        return (
            <div style={{ lineHeight: 1.4, opacity: sp.deleted ? 0.5 : 1 }}>
                {lieu && <div style={{ fontSize: 13, color: "#1e293b" }}>{lieu}</div>}
                {gps && (
                    <a href={`https://www.google.com/maps?q=${l.latitude},${l.longitude}`} target="_blank" rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()} title={`${l.latitude}, ${l.longitude}`}
                        style={{ fontSize: 12, color: "var(--gpr-primary, #005081)", display: "inline-flex", alignItems: "center", gap: 3, textDecoration: "none", fontWeight: 600 }}>
                        <PlaceIcon style={{ fontSize: 14 }} /> Voir sur la carte
                    </a>
                )}
            </div>
        );
    };

    // Même information que afficherLocalisation, en texte (fichier Excel)
    const localisationTexte = (sp) => {
        const l = localisations[sp.id];
        const lieu = [l?.ville, l?.quartier].filter(Boolean).join(" · ");
        const gps = l?.latitude != null && l?.longitude != null && l?.latitude !== "" && l?.longitude !== "";
        if (!lieu && !gps) return "Non renseignée";
        return [lieu, gps ? `${l.latitude}, ${l.longitude}` : ""].filter(Boolean).join(" — ");
    };

    const filteredItems = useMemo(() => {
        const chip = CHIPS_CONFIG.find(c => c.value === activeChip);
        const base = chip ? props.items.filter(chip.filter) : props.items;
        return [...base].sort((a, b) => (new Date(b.createdAt || 0) - new Date(a.createdAt || 0)) || ((b.id || 0) - (a.id || 0)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.items, activeChip]);

    let units = [];

    try {
        const stored = loadItemFromLocalStorage('app-ps');

        // on force un tableau
        if (Array.isArray(stored)) {
            units = stored;
        } else if (stored?.data && Array.isArray(stored.data)) {
            units = stored.data;
        } else {
            units = [];
        }
    } catch (e) {
        units = [];
    }

    const directionsMap = {};

    units.forEach(u => {
        if (u.type === "DIRECTION") {
            directionsMap[u.id] = u.libelle;
        }
    });


    let columns = [
        {
            key: "uuid",
            text: "Uuid",
            className: "description",
            align: "left",
            sortable: true,
            cell: (sp) => {
                let uuid = sp.uuid;
                if (sp.deleted)
                    return <div style={{ display: "flex", alignItems: "center" }}><Block color="darkred" fontSize="10px" /><i style={{ color: "lightgray" }}>{uuid}</i></div>
                return uuid;
            },
        },
        {
            key: "libelle",
            text: "Intitulé",
            className: "name",
            align: "left",
            sortable: true,
            cell: (sp) => {
                let libelle = sp.libelle;
                if (sp.deleted)
                    return <div style={{ display: "flex", alignItems: "center" }}><i style={{ color: "lightgray" }}>{libelle}</i></div>
                return libelle;
            },

        },
        {
            key: "description",
            text: "Description",
            className: "description",
            align: "left",
            sortable: true,
            cell: (sp) => {
                let description = sp.description;
                if (sp.deleted)
                    return <i style={{ color: "lightgray" }}>{description}</i>
                return description;
            },
        },
        {
            key: "type",
            text: "Type",
            className: "type",
            align: "left",
            sortable: true,
            cell: (sp) => {
                let type = sp.type;
                if (sp.deleted)
                    return <i style={{ color: "lightgray" }}>{type}</i>
                return type;
            },
        },
        {
            key: "direction_id",
            text: "Lié à",
            className: "name",
            align: "left",
            sortable: true,
            cell: (sp) => {
                const libelle = directionsMap[sp.direction_id] ?? "-";

                return sp.deleted
                    ? <i style={{ color: "lightgray" }}>{libelle}</i>
                    : libelle;
            },
        },

        {
            key: "action",
            text: "Actions",
            className: "action",
            align: "left",
            sortable: true,
            cell: (sp) => {
                if (sp.deleted) {
                    return (
                        <>
                            <div style={{ display: "flex", gap: "5px" }}>
                                <Tooltip title="Activer">
                                    <IconButton onClick={(e) => { e.stopPropagation(); handleDisabledModal(e, sp.id, false); }} color="default"><TaskAlt sx={{ color: 'black' }} /></IconButton>
                                </Tooltip>
                                <Tooltip title="Modifier">
                                    <IconButton onClick={handleEditClick(sp)} color="primary"><EditIcon /></IconButton>
                                </Tooltip>
                                <Tooltip title="Supprimer">
                                    <IconButton onClick={(e) => handleModal(e, sp)} color="error"><DeleteIcon /></IconButton>
                                </Tooltip>
                            </div>
                        </>
                    )
                } else {
                    return (
                        <>
                            <div style={{ display: "flex", gap: "5px" }}>
                                <Tooltip title="Desactiver">
                                    <IconButton onClick={(e) => handleDisabledModal(e, sp.id)} color="default"><Block /></IconButton>
                                </Tooltip>
                                <Tooltip title="Modifier">
                                    <IconButton onClick={handleEditClick(sp)} color="primary"><EditIcon /></IconButton>
                                </Tooltip>
                                <Tooltip title="Supprimer">
                                    <IconButton onClick={(e) => handleModal(e, sp)} color="error"><DeleteIcon /></IconButton>
                                </Tooltip>
                            </div>
                        </>
                    )
                }
            }
        },
    ];

    let config = {
        page_size: 15,
        length_menu: [15, 25, 50, 100],
        show_filter: true,
        show_pagination: true,
        filename: "Points de Services",
        button: {
            // excel: true,
            // pdf: true,
            // print: true,
        },
        language: {
            length_menu: "Afficher _MENU_ éléments",
            filter: "Rechercher...",
            info: "Affichage de l'élement _START_ à _END_ sur _TOTAL_ éléments",
            zero_records: "Aucun élément à afficher",
            no_data_text: "Aucun élément à afficher",
            loading_text: "Chargement en cours...",
            pagination: {
                first: <FirstPageIcon />,
                previous: <ChevronLeftIcon />,
                next: <ChevronRightIcon />,
                last: <LastPageIcon />
            }
        }
    }


    let unitOptions
    let directionOptions
    let unitsGroupByType = (units !== undefined) ? groupBy(units, "type") : undefined;
    //
    if (unitsGroupByType !== undefined && unitsGroupByType["DIRECTION"] !== undefined) {
        directionOptions = unitsGroupByType["DIRECTION"].map(direction => {
            return { "label": direction.libelle, "value": direction.id }
        })
    } else {
        directionOptions = ""
    }

    unitOptions = []
    if (directionOptions !== "") { unitOptions.push({ "label": "Direction", "options": directionOptions }) }

    // //

    let typeOptions
    if (props.type !== undefined) {
        typeOptions = [
            { "label": "Direction", "value": "DIRECTION" },
            { "label": "Agence", "value": "AGENCE" },
            { "label": "Guichet", "value": "GUICHET" },
        ]

    } else {
        typeOptions = ""
    }

    const handleChange1 = (obj) => {
        // console.log(obj)
        props.unitChanged(obj.value)
        props.unitLibelleChanged(obj.label)

        // console.log(props.unit)
    }

    let errors = {};
    const handleCancel = (e) => {
        e.preventDefault()
        clearComponentState()
    }
    const handleValidation = () => {
        let isValid = true;

        if ((props.libelle === "" || props.libelle === undefined || props.libelle === null)) {
            isValid = false;
            errors["libelle"] = "Champ incorrect";
        }
        if ((props.type === "" || props.type === undefined || props.type === null)) {
            isValid = false;
            errors["type"] = "Champ incorrect";
        }

        return isValid
    }
    const clearComponentState = () => {
        props.idChanged("")
        props.libelleChanged("")
        props.typeChanged("")
        props.unitChanged("")
        props.descriptionChanged("")
        props.selectedItemChanged({})
    }
    const handleDisabledModal = (e, spId, isDisabled = true) => {
        e.stopPropagation();
        setDisableConfirm({ open: true, id: spId, isDisabled, loading: false });
    }
    const handleModal = (e, sp) => {
        e.preventDefault();
        setDeleteConfirm({ open: true, sp, loading: false });
    }
    const handleDelete = () => {
        const sp = deleteConfirm.sp;
        if (!sp) return;
        setDeleteConfirm(p => ({ ...p, loading: true }));
        props.etat3Changed(true);
        suppression(props, sp).then(() => {
            clearComponentState();
            setDeleteConfirm({ open: false, sp: null, loading: false });
        }).finally(() => {
            props.etat3Changed(false);
        });
    }
    const handleDisable = (id, isDisabled = true) => {
        setDisableConfirm(p => ({ ...p, loading: true }));
        disabled(props, id, isDisabled)
            .then(() => {
                notify(`Bravo - Le point de service a été ${isDisabled ? "désactivé" : "activé"} avec succès`, "success");
                all(props).then(() => {});
                clearComponentState();
                setDisableConfirm({ open: false, id: null, isDisabled: true, loading: false });
            })
            .catch(() => {
                notify(`Erreur - Le point de service n'a pas été ${isDisabled ? "désactivé" : "activé"}`, "error");
                setDisableConfirm(p => ({ ...p, loading: false }));
            });
    }
    const handleModalSubmit = async (items, { resteDesDoublons } = {}) => {
        // Localisation facultative : contrôlée avant toute création, avec les mêmes règles que la modification.
        for (const item of items) {
            const erreur = item.localisation ? verifierLocalisation(item.localisation) : null;
            if (erreur) { notify(`Erreur - Localisation de « ${item.libelle || "le point de service"} » : ${erreur}`, "error"); return false; }
        }
        setAddLoading(true);
        try {
            // Un résultat par point de service : la fenêtre vide ceux enregistrés et garde le doublon / l'échec
            const resultats = [];
            for (const item of items) {
                const payload = {
                    type: item.type,
                    libelle: item.libelle,
                    description: item.description,
                    direction_id: item.direction_id || "",
                };
                const cree = await ajout(payload, props);
                resultats.push(Boolean(cree));
                if (!cree) continue;
                const loc = item.localisation;
                if (cree.id && loc && Object.values(loc).some((v) => String(v ?? "").trim() !== "")) {
                    const r = await enregistrerLocalisationApi(cree.id, localisationPourServeur(loc)).catch(() => null);
                    if (!r?.status) notify(typeof r?.content === "string" ? r.content : "La localisation n'a pas pu être enregistrée.", "error");
                }
            }
            if (resultats.some(Boolean)) chargerLocalisations();
            if (!resteDesDoublons && resultats.every(Boolean)) setAddModalOpen(false);
            return resultats;
        } finally {
            setAddLoading(false);
        }
    };

    const handleEditClick = (sp) => (e) => {
        rowClickedHandler(e, sp, null);
        setEditForm({
            libelle: sp.libelle || "",
            description: sp.description || "",
            type: sp.type || "",
            direction_id: sp.direction_id || "",
        });
        setEditErrors({});
        setLocalisation(localisationVide());
        setLocalisationErreur("");
        localisationsPointsServiceApi()
            .then((r) => { if (r?.status) setLocalisation(localisationDepuis((r.content || []).find((l) => l.id === sp.id))); })
            .catch(() => {});
        setEditModalOpen(true);
    }

    const handleEditFormSubmit = () => {
        const errs = {};
        if (!editForm.libelle.trim()) errs.libelle = "Champ requis";
        if (!editForm.type.trim()) errs.type = "Champ requis";
        const errLocalisation = verifierLocalisation(localisation);
        setLocalisationErreur(errLocalisation || "");
        if (Object.keys(errs).length > 0 || errLocalisation) { setEditErrors(errs); return; }

        const item = {
            id: props.id,
            libelle: editForm.libelle,
            type: editForm.type,
            description: editForm.description,
            direction_id: editForm.direction_id || "",
        };
        setEditLoading(true);
        props.etat2Changed(true);
        const idPointService = props.id;
        modification(item, props)
            .then((ok) => !ok ? false : enregistrerLocalisationApi(idPointService, localisationPourServeur(localisation))
                .then((r) => { if (!r?.status) notify(typeof r?.content === "string" ? r.content : "La localisation n'a pas pu être enregistrée.", "error"); })
                .catch(() => notify("La localisation n'a pas pu être enregistrée.", "error"))
                .then(() => true))
            .then((ok) => {
                if (!ok) return;
                chargerLocalisations();
                setEditModalOpen(false);
                clearComponentState();
            })
            .finally(() => {
                setEditLoading(false);
                props.etat2Changed(false);
            });
    }

    const rowClickedHandler = (event, data, rowIndex) => {
        props.idChanged(data.id ? data.id : "")
        props.typeChanged(data.type ? data.type : "")
        props.libelleChanged(data.libelle ? data.libelle : "")
        props.typeChanged(data.type ? data.type : "")
        props.descriptionChanged(data.description ? data.description : "")
        props.selectedItemChanged(data ? data : {})
        if (data.direction_id) {
            props.unitChanged(data.direction_id);
            props.unitLibelleChanged(directionsMap[data.direction_id] ?? "");
        } else {
            props.unitChanged("");
            props.unitLibelleChanged("");
        }
    }
    const tableChangeHandler = data => {
    }

    const addFields = [
        {
            key: "libelle", label: "Intitulé", required: true, fullWidth: false,
            placeholder: "Ex: Agence de Tokoin",
        },
        {
            key: "description", label: "Description", type: "textarea", fullWidth: true,
            placeholder: "Description du point de service",
        },
        {
            key: "type", label: "Type", required: true, fullWidth: false,
            render: (value, onChange) => (
                <FormControl fullWidth size="small">
                    <MuiSelect
                        value={value || ""}
                        onChange={(e) => onChange(e.target.value)}
                        displayEmpty
                        sx={{
                            borderRadius: "9px", fontSize: 14, height: 40,
                            "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e2e8f0" },
                            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--gpr-primary, #005081)", borderWidth: 1.5 },
                        }}
                    >
                        <MenuItem value="" disabled sx={{ fontSize: 13, color: "#94a3b8" }}>Sélectionner le type</MenuItem>
                        <MenuItem value="DIRECTION" sx={{ fontSize: 13 }}>Direction</MenuItem>
                        <MenuItem value="AGENCE"    sx={{ fontSize: 13 }}>Agence</MenuItem>
                        <MenuItem value="GUICHET"   sx={{ fontSize: 13 }}>Guichet</MenuItem>
                    </MuiSelect>
                </FormControl>
            ),
        },
        {
            key: "direction_id", label: "Lier à une direction", fullWidth: false,
            render: (value, onChange) => (
                <FormControl fullWidth size="small">
                    <MuiSelect
                        value={value || ""}
                        onChange={(e) => onChange(e.target.value)}
                        displayEmpty
                        sx={{
                            borderRadius: "9px", fontSize: 14, height: 40,
                            "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e2e8f0" },
                            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--gpr-primary, #005081)", borderWidth: 1.5 },
                        }}
                    >
                        <MenuItem value="" sx={{ fontSize: 13, color: "#94a3b8" }}>Sélectionner une direction</MenuItem>
                        {(directionOptions || []).map((opt) => (
                            <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: 13 }}>{opt.label}</MenuItem>
                        ))}
                    </MuiSelect>
                </FormControl>
            ),
        },
        {
            key: "localisation", label: "", fullWidth: true,
            render: (value, onChange) => (
                <LocalisationPointService valeur={value || localisationVide()} onChange={onChange} />
            ),
        },
    ];

    return (
        <>
            <div className="card-panel tablette:m-0 tablette:p-4 telephone:p-3" ref={topRef}>

                {/* ── Modal modification ── */}
                <Dialog
                    open={editModalOpen}
                    onClose={() => { if (!editLoading) { setEditModalOpen(false); clearComponentState(); } }}
                    fullWidth
                    maxWidth="md"
                    PaperProps={{ style: { borderRadius: 16, overflow: "hidden" }, sx: { "@media (max-width: 600px)": { m: 1.5, width: "calc(100% - 24px)", maxHeight: "calc(100% - 24px)" } } }}
                >
                    {/* Header */}
                    <div className="telephone:px-4 telephone:py-3.5" style={{
                        background: "var(--gpr-primary, #005081)",
                        padding: "18px 24px",
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{
                                width: 36, height: 36, borderRadius: 9,
                                background: "rgba(255,255,255,0.15)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                                <EditIcon style={{ color: "#fff", fontSize: 20 }} />
                            </div>
                            <div>
                                <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Modifier le point de service</div>
                                <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 11.5, marginTop: 2 }}>
                                    {editForm.libelle}
                                </div>
                            </div>
                        </div>
                        <IconButton
                            onClick={() => { if (!editLoading) { setEditModalOpen(false); clearComponentState(); } }}
                            disabled={editLoading} size="small"
                            style={{ background: "rgba(255,255,255,0.15)", color: "#fff", borderRadius: 8 }}
                        >
                            <CloseIcon style={{ fontSize: 16 }} />
                        </IconButton>
                    </div>

                    {/* Contenu */}
                    <DialogContent sx={{ p: 3, "@media (max-width: 600px)": { p: 2 } }}>
                        <div className="telephone:grid-cols-1 telephone:gap-3.5" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>

                            {/* Intitulé */}
                            <div>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                                    Intitulé <span style={{ color: "#ef4444" }}>*</span>
                                </label>
                                <input
                                    value={editForm.libelle}
                                    onChange={(e) => { setEditForm(p => ({ ...p, libelle: e.target.value })); setEditErrors(p => ({ ...p, libelle: "" })); }}
                                    placeholder="Ex: Agence de Tokoin"
                                    className="telephone:text-base"
                                    style={{
                                        width: "100%", boxSizing: "border-box",
                                        border: editErrors.libelle ? "1.5px solid #ef4444" : "1.5px solid #e2e8f0",
                                        borderRadius: 9, padding: "10.5px 14px",
                                        fontSize: 14, outline: "none", background: "#fff", color: "#1e293b", height: 40,
                                    }}
                                    onFocus={(e) => { if (!editErrors.libelle) e.target.style.borderColor = "var(--gpr-primary, #005081)"; }}
                                    onBlur={(e) => { if (!editErrors.libelle) e.target.style.borderColor = "#e2e8f0"; }}
                                />
                                {editErrors.libelle && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 3 }}>{editErrors.libelle}</div>}
                            </div>

                            {/* Description */}
                            <div style={{ gridColumn: "1 / -1" }}>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                                    Description
                                </label>
                                <textarea
                                    value={editForm.description}
                                    onChange={(e) => setEditForm(p => ({ ...p, description: e.target.value }))}
                                    placeholder="Description du point de service"
                                    rows={3}
                                    className="telephone:text-base"
                                    style={{
                                        width: "100%", boxSizing: "border-box", resize: "vertical",
                                        border: "1.5px solid #e2e8f0",
                                        borderRadius: 9, padding: "9px 12px",
                                        fontSize: 13, outline: "none", background: "#fff", color: "#1e293b",
                                        whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "inherit",
                                    }}
                                    onFocus={(e) => { e.target.style.borderColor = "var(--gpr-primary, #005081)"; }}
                                    onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; }}
                                />
                            </div>

                            {/* Type */}
                            <div>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                                    Type <span style={{ color: "#ef4444" }}>*</span>
                                </label>
                                <FormControl fullWidth size="small">
                                    <MuiSelect
                                        value={editForm.type || ""}
                                        onChange={(e) => { setEditForm(p => ({ ...p, type: e.target.value })); setEditErrors(p => ({ ...p, type: "" })); }}
                                        displayEmpty
                                        sx={{
                                            borderRadius: "9px", fontSize: 14, height: 40,
                                            "& .MuiOutlinedInput-notchedOutline": { borderColor: editErrors.type ? "#ef4444" : "#e2e8f0" },
                                            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
                                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--gpr-primary, #005081)", borderWidth: 1.5 },
                                        }}
                                    >
                                        <MenuItem value="" disabled sx={{ fontSize: 13, color: "#94a3b8" }}>Sélectionner le type</MenuItem>
                                        <MenuItem value="DIRECTION" sx={{ fontSize: 13 }}>Direction</MenuItem>
                                        <MenuItem value="AGENCE"    sx={{ fontSize: 13 }}>Agence</MenuItem>
                                        <MenuItem value="GUICHET"   sx={{ fontSize: 13 }}>Guichet</MenuItem>
                                    </MuiSelect>
                                </FormControl>
                                {editErrors.type && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 3 }}>{editErrors.type}</div>}
                            </div>

                            {/* Direction */}
                            <div>
                                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                                    Lier à une direction
                                </label>
                                <FormControl fullWidth size="small">
                                    <MuiSelect
                                        value={editForm.direction_id || ""}
                                        onChange={(e) => setEditForm(p => ({ ...p, direction_id: e.target.value }))}
                                        displayEmpty
                                        sx={{
                                            borderRadius: "9px", fontSize: 14, height: 40,
                                            "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e2e8f0" },
                                            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
                                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "var(--gpr-primary, #005081)", borderWidth: 1.5 },
                                        }}
                                    >
                                        <MenuItem value="" sx={{ fontSize: 13, color: "#94a3b8" }}>Sélectionner une direction</MenuItem>
                                        {(directionOptions || []).map((opt) => (
                                            <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: 13 }}>{opt.label}</MenuItem>
                                        ))}
                                    </MuiSelect>
                                </FormControl>
                            </div>

                        </div>
                        <LocalisationPointService valeur={localisation} onChange={(l) => { setLocalisation(l); setLocalisationErreur(""); }} erreur={localisationErreur} />
                    </DialogContent>

                    {/* Footer */}
                    <DialogActions className="telephone:px-4 telephone:[&>span]:flex-1 telephone:[&_button]:w-full telephone:[&_button]:h-[42px]" style={{ padding: "12px 20px 16px", borderTop: "1px solid #f1f5f9", gap: 10 }}>
                        <BlockButton disabled={editLoading}><Button
                            onClick={() => { setEditModalOpen(false); clearComponentState(); }}
                            disabled={editLoading}
                            variant="outlined"
                            sx={{ textTransform: "none", borderRadius: 2, borderColor: "#e2e8f0", color: "#64748b", fontWeight: 600, px: 3 }}
                        >
                            Annuler
                        </Button></BlockButton>
                        <BlockButton disabled={editLoading}><LoadingButton
                            onClick={handleEditFormSubmit}
                            loading={editLoading}
                            loadingPosition="start"
                            startIcon={<SaveIcon style={{ fontSize: 15 }} />}
                            variant="contained"
                            sx={{
                                textTransform: "none", borderRadius: 2, fontWeight: 700, px: 3,
                                background: "var(--gpr-primary, #005081)",
                                "&:hover": { background: "var(--gpr-primary-dark, #003d63)" },
                                "&.Mui-disabled": { opacity: 0.6 },
                            }}
                        >
                            Modifier
                        </LoadingButton></BlockButton>
                    </DialogActions>
                </Dialog>

                {/* ── Modal confirmation désactivation/activation ── */}
                <Dialog
                    open={disableConfirm.open}
                    onClose={() => { if (!disableConfirm.loading) setDisableConfirm({ open: false, id: null, isDisabled: true, loading: false }); }}
                    maxWidth="xs"
                    fullWidth
                    PaperProps={{ style: { borderRadius: 16, overflow: "hidden" } }}
                >
                    <div style={{
                        background: disableConfirm.isDisabled
                            ? "linear-gradient(135deg, var(--gpr-primary-dark, #003d62) 0%, var(--gpr-primary, #005081) 100%)"
                            : "linear-gradient(135deg, var(--gpr-primary-dark, #003d62) 0%, var(--gpr-primary, #005081) 100%)",
                        padding: "18px 24px",
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                {disableConfirm.isDisabled
                                    ? <Block style={{ color: "#fff", fontSize: 20 }} />
                                    : <TaskAlt style={{ color: "#fff", fontSize: 20 }} />}
                            </div>
                            <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>
                                {disableConfirm.isDisabled ? "Désactiver le point de service" : "Activer le point de service"}
                            </div>
                        </div>
                        <IconButton
                            onClick={() => setDisableConfirm({ open: false, id: null, isDisabled: true, loading: false })}
                            disabled={disableConfirm.loading} size="small"
                            style={{ background: "rgba(255,255,255,0.15)", color: "#fff", borderRadius: 8 }}
                        >
                            <CloseIcon style={{ fontSize: 16 }} />
                        </IconButton>
                    </div>
                    <DialogContent sx={{ px: 3, pt: 3, pb: 1 }}>
                        <p style={{ margin: 0, fontSize: 14, color: "#334155", lineHeight: 1.6 }}>
                            {disableConfirm.isDisabled
                                ? "Voulez-vous vraiment désactiver ce point de service ? Il ne sera plus accessible dans l'application."
                                : "Voulez-vous vraiment activer ce point de service ?"}
                        </p>
                    </DialogContent>
                    <DialogActions style={{ padding: "12px 20px 16px", gap: 10 }}>
                        <BlockButton disabled={disableConfirm.loading}><Button
                            onClick={() => setDisableConfirm({ open: false, id: null, isDisabled: true, loading: false })}
                            disabled={disableConfirm.loading}
                            variant="outlined"
                            sx={{ textTransform: "none", borderRadius: 2, borderColor: "#e2e8f0", color: "#64748b", fontWeight: 600, px: 3 }}
                        >
                            Annuler
                        </Button></BlockButton>
                        <BlockButton disabled={disableConfirm.loading}><LoadingButton
                            onClick={() => handleDisable(disableConfirm.id, disableConfirm.isDisabled)}
                            loading={disableConfirm.loading}
                            loadingPosition="start"
                            startIcon={disableConfirm.isDisabled ? <Block style={{ fontSize: 15 }} /> : <TaskAlt style={{ fontSize: 15 }} />}
                            variant="contained"
                            sx={{
                                textTransform: "none", borderRadius: 2, fontWeight: 700, px: 3,
                                background: disableConfirm.isDisabled
                                    ? "linear-gradient(135deg, var(--gpr-primary-dark, #003d62), var(--gpr-primary, #005081))"
                                    : "linear-gradient(135deg, var(--gpr-primary-dark, #003d62), var(--gpr-primary, #005081))",
                                "&:hover": { opacity: 0.9 },
                                "&.Mui-disabled": { opacity: 0.6 },
                            }}
                        >
                            {disableConfirm.isDisabled ? "Désactiver" : "Activer"}
                        </LoadingButton></BlockButton>
                    </DialogActions>
                </Dialog>

                {/* ── Modal confirmation suppression ── */}
                <Dialog
                    open={deleteConfirm.open}
                    onClose={() => { if (!deleteConfirm.loading) setDeleteConfirm({ open: false, sp: null, loading: false }); }}
                    maxWidth="xs"
                    fullWidth
                    PaperProps={{ style: { borderRadius: 16, overflow: "hidden" } }}
                >
                    <div style={{
                        background: "linear-gradient(135deg, var(--gpr-primary-dark, #003d62) 0%, var(--gpr-primary, #005081) 100%)",
                        padding: "18px 24px",
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <DeleteIcon style={{ color: "#fff", fontSize: 20 }} />
                            </div>
                            <div>
                                <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Supprimer le point de service</div>
                                <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 11.5, marginTop: 2 }}>
                                    {deleteConfirm.sp?.libelle}
                                </div>
                            </div>
                        </div>
                        <IconButton
                            onClick={() => setDeleteConfirm({ open: false, sp: null, loading: false })}
                            disabled={deleteConfirm.loading} size="small"
                            style={{ background: "rgba(255,255,255,0.15)", color: "#fff", borderRadius: 8 }}
                        >
                            <CloseIcon style={{ fontSize: 16 }} />
                        </IconButton>
                    </div>
                    <DialogContent sx={{ px: 3, pt: 3, pb: 1 }}>
                        <p style={{ margin: 0, fontSize: 14, color: "#334155", lineHeight: 1.6 }}>
                            Confirmez-vous la suppression de <strong style={{ color: "#0f172a" }}>{deleteConfirm.sp?.libelle}</strong> ?
                            Cette action est irréversible.
                        </p>
                    </DialogContent>
                    <DialogActions style={{ padding: "12px 20px 16px", gap: 10 }}>
                        <BlockButton disabled={deleteConfirm.loading}><Button
                            onClick={() => setDeleteConfirm({ open: false, sp: null, loading: false })}
                            disabled={deleteConfirm.loading}
                            variant="outlined"
                            sx={{ textTransform: "none", borderRadius: 2, borderColor: "#e2e8f0", color: "#64748b", fontWeight: 600, px: 3 }}
                        >
                            Annuler
                        </Button></BlockButton>
                        <BlockButton disabled={deleteConfirm.loading}><LoadingButton
                            onClick={handleDelete}
                            loading={deleteConfirm.loading}
                            loadingPosition="start"
                            startIcon={<DeleteIcon style={{ fontSize: 15 }} />}
                            variant="contained"
                            color="error"
                            sx={{
                                textTransform: "none", borderRadius: 2, fontWeight: 700, px: 3,
                                background: "linear-gradient(135deg, var(--gpr-primary-dark, #003d62), var(--gpr-primary, #005081))",
                                "&:hover": { background: "var(--gpr-primary-dark, #003d62)" },
                                "&.Mui-disabled": { opacity: 0.6 },
                            }}
                        >
                            Supprimer
                        </LoadingButton></BlockButton>
                    </DialogActions>
                </Dialog>

                {/* ── Modal ajout multiple (duplication) ── */}
                <AddDuplicateFormModal
                    open={addModalOpen}
                    onClose={() => setAddModalOpen(false)}
                    title="Ajouter des points de service"
                    fields={addFields}
                    onSubmit={handleModalSubmit} champUnique="libelle" existants={(props.items || []).map((x) => x.libelle)}
                    loading={addLoading}
                    maxWidth="md"
                    addLabel="Ajouter un autre point de service"
                />

                {/* ── KPI Bar ── */}
                <ConfigKPIBar items={props.items} kpis={KPI_CONFIG} />

                {/* ── Chips + Switch vue ── */}
                <Box sx={{ display: "flex", gap: 1, mb: 2.5, alignItems: "center", flexWrap: "wrap", "@media (max-width: 600px)": { flexWrap: "nowrap", mb: 1.75 } }}>
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", flex: 1, "@media (max-width: 600px)": { display: "none" } }}>
                        {CHIPS_CONFIG.map(chip => (
                            <Chip
                                key={chip.value}
                                label={chip.label}
                                onClick={() => setActiveChip(chip.value)}
                                color={activeChip === chip.value ? "primary" : "default"}
                                variant={activeChip === chip.value ? "filled" : "outlined"}
                                size="small"
                                sx={{ borderRadius: "8px", fontWeight: activeChip === chip.value ? 700 : 400, fontSize: "0.78rem" }}
                            />
                        ))}
                    </Box>
                    <FiltreTelephone titre="Afficher" value={activeChip} onChange={setActiveChip}
                        options={CHIPS_CONFIG.map((chip) => ({ value: chip.value, label: chip.label, nombre: (props.items || []).filter(chip.filter).length }))} />
                    <ViewModeToggle value={viewMode} onChange={setViewMode} avecArbre />
                </Box>

                {/* ── En-tête ── */}
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "nowrap", gap: 1, "@media (max-width: 600px)": { flexWrap: "wrap" } }}>
                    <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#0F172A", flexShrink: 0, "@media (max-width: 600px)": { flexBasis: "100%" } }}>
                        Liste des points de services
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexShrink: 0, "@media (max-width: 600px)": { flex: 1 } }}>
                        <Tooltip title="Exporter en PDF">
                            <IconButton
                                onClick={(e) => {
                                    const printableItems = props.items.map(item => ({ ...item, direction_id: directionsMap[item.direction_id] ?? "-" }));
                                    handlePrint(config, columns, printableItems, 0, ["Actions"]);
                                }}
                                sx={{ border: "1px solid #e2e8f0", borderRadius: 2, color: "#ef4444", "&:hover": { background: "#fee2e2", borderColor: "#fca5a5" } }}
                                size="small"
                            >
                                <PictureAsPdf fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Exporter en Excel">
                            <IconButton
                                onClick={() => table2XLSX("Liste_des_unités_opérationnelles" + today().replaceAll("/", ""), "app-ps")}
                                sx={{ border: "1px solid #e2e8f0", borderRadius: 2, color: "#16a34a", "&:hover": { background: "#dcfce7", borderColor: "#86efac" } }}
                                size="small"
                            >
                                <GridOn fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <LoadingButton
                            onClick={() => setAddModalOpen(true)}
                            variant="contained"
                            startIcon={<AddIcon />}
                            sx={{
                                textTransform: "none", borderRadius: 2, fontWeight: 700,
                                background: "var(--gpr-primary, #005081)",
                                "&:hover": { background: "var(--gpr-primary-dark, #003d63)" },
                                fontSize: "0.82rem", px: 2.5, whiteSpace: "nowrap",
                                "@media (max-width: 600px)": { flex: 1, height: 38 },
                            }}
                        >
                            Ajouter
                        </LoadingButton>
                    </Box>
                </Box>

                {/* ── Vue tableau / cartes ── */}
                {viewMode === "tree" ? (
                    <ArbrePointsService
                        items={props.items}
                        users={(() => { try { const u = loadItemFromLocalStorage("app-users") || loadItemFromSessionStorage("app-users"); return Array.isArray(u) ? u : []; } catch { return []; } })()}
                        onEdit={(sp) => handleEditClick(sp)({ preventDefault: () => {} })}
                    />
                ) : viewMode === "list" ? (
                    <ConfigTable
                        items={filteredItems}
                        tenirDansLargeur
                        columns={[
                            { id: "libelle",      label: "Intitulé",    sortable: true,  minWidth: 150, render: (sp) => sp.deleted ? <i style={{ color: "lightgray" }}>{sp.libelle}</i> : sp.libelle },
                            { id: "description",  label: "Description", sortable: true,  minWidth: 180, replierTelephone: true, render: (sp) => sp.deleted ? <i style={{ color: "lightgray" }}>{sp.description}</i> : sp.description },
                            { id: "type",         label: "Type",        sortable: true,  minWidth: 110, largeurTelephone: 90, render: (sp) => sp.deleted ? <i style={{ color: "lightgray" }}>{sp.type}</i> : sp.type },
                            { id: "direction_id", label: "Lié à",       sortable: false, minWidth: 140, replierTelephone: true, render: (sp) => { const lib = directionsMap[sp.direction_id] ?? "-"; return sp.deleted ? <i style={{ color: "lightgray" }}>{lib}</i> : lib; } },
                            { id: "localisation", label: "Localisation", sortable: false, minWidth: 160, replierTelephone: true, render: (sp) => afficherLocalisation(sp) },
                            { id: "actions",      label: "Actions",     sortable: false, minWidth: 130, largeurTelephone: 124, render: (sp) => sp.deleted ? (
                                <div style={{ display: "flex", gap: "5px" }}>
                                    <Tooltip title="Activer"><IconButton onClick={(e) => { e.stopPropagation(); handleDisabledModal(e, sp.id, false); }} color="default"><TaskAlt sx={{ color: 'black' }} /></IconButton></Tooltip>
                                    <Tooltip title="Modifier"><IconButton onClick={handleEditClick(sp)} color="primary"><EditIcon /></IconButton></Tooltip>
                                    <Tooltip title="Supprimer"><IconButton onClick={(e) => handleModal(e, sp)} color="error"><DeleteIcon /></IconButton></Tooltip>
                                </div>
                            ) : (
                                <div style={{ display: "flex", gap: "5px" }}>
                                    <Tooltip title="Desactiver"><IconButton onClick={(e) => handleDisabledModal(e, sp.id)} color="default"><Block /></IconButton></Tooltip>
                                    <Tooltip title="Modifier"><IconButton onClick={handleEditClick(sp)} color="primary"><EditIcon /></IconButton></Tooltip>
                                    <Tooltip title="Supprimer"><IconButton onClick={(e) => handleModal(e, sp)} color="error"><DeleteIcon /></IconButton></Tooltip>
                                </div>
                            )},
                        ]}
                        searchFields={["libelle", "description", "type"]}
                        filters={[{ id: "type", label: "Tous les types", options: [{ value: "DIRECTION", label: "Direction" }, { value: "AGENCE", label: "Agence" }, { value: "GUICHET", label: "Guichet" }], filterFn: (row, val) => row.type === val }]}
                        defaultSort={null}
                    />
                ) : (
                    <ConfigCardView
                        items={filteredItems}
                        titleField="libelle"
                        subtitleField="description"
                        badgeField="type"
                        badgeColorMap={{ DIRECTION: "#6D28D9", AGENCE: "#065F46", GUICHET: "#B45309" }}
                        searchFields={["libelle", "description", "type"]}
                        filters={[{ id: "type", label: "Tous les types", options: [{ value: "DIRECTION", label: "Direction" }, { value: "AGENCE", label: "Agence" }, { value: "GUICHET", label: "Guichet" }], filterFn: (row, val) => row.type === val }]}
                        onEdit={(sp) => handleEditClick(sp)({ preventDefault: () => {} })}
                        onDelete={(sp) => handleModal({ preventDefault: () => {} }, sp)}
                        extraFields={[{ label: "Lié à", render: (sp) => directionsMap[sp.direction_id] ?? "-" }, { label: "Localisation", render: (sp) => afficherLocalisation(sp) }]}
                    />
                )}

                {/* Export Excel : toute la liste, quelle que soit la vue (voir TableauExportExcel) */}
                <TableauExportExcel className="app-ps" lignes={filteredItems} colonnes={[
                    { label: "Intitulé", texte: (sp) => sp.libelle },
                    { label: "Description", texte: (sp) => sp.description },
                    { label: "Type", texte: (sp) => sp.type },
                    { label: "Lié à", texte: (sp) => directionsMap[sp.direction_id] },
                    { label: "Localisation", texte: (sp) => localisationTexte(sp) },
                ]} />

            </div>
        </>
    )
}

const mapStateToProps = (state) => {
    return {
        isLoading: state.ps.isLoading,
        id: state.ps.id,
        libelle: state.ps.libelle,
        type: state.ps.type,
        description: state.ps.description,
        unit: state.ps.unit,
        unitLibelle: state.ps.unitLibelle,
        items: state.ps.items,
        selectedItem: state.ps.selectedItem,
        errors: state.ps.ps_errors,
        etat: state.ps.etat,
        etat2: state.ps.etat2,
        etat3: state.ps.etat3,
    }
};

const mapDispatchToProps = (dispatch) => {
    return {

        psErrors: (err) => {
            dispatch(psErrors(err))
        },
        idChanged: (id) => {
            dispatch(idChanged(id))
        },
        libelleChanged: (libelle) => {
            dispatch(libelleChanged(libelle))
        },
        typeChanged: (type) => {
            dispatch(typeChanged(type))
        },
        descriptionChanged: (description) => {
            dispatch(descriptionChanged(description))
        },
        unitChanged: (unit) => {
            dispatch(unitChanged(unit))
        },
        unitLibelleChanged: (unitLibelle) => {
            dispatch(unitLibelleChanged(unitLibelle))
        },
        itemsChanged: (items) => {
            dispatch(itemsChanged(items))
        },
        selectedItemChanged: (selectedItem) => {
            dispatch(selectedItemChanged(selectedItem))
        },
        etatChanged: (etat) => {
            dispatch(etatChanged(etat));
        },
        etat2Changed: (etat2) => {
            dispatch(etat2Changed(etat2));
        },
        etat3Changed: (etat3) => {
            dispatch(etat3Changed(etat3));
        },
    }
};
// export default PointsServices;
export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(PointsServices)