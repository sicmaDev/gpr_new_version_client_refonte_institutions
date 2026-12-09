import React, { useEffect, useState, useMemo } from "react";
import BlockButton from "../../components/shared/BlockButton";
import Select from "react-select";
import ReactDatatable from "@ashvin27/react-datatable";
import HelpIcon from '@mui/icons-material/Help';
import LastPageIcon from '@mui/icons-material/LastPage';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { v4 as uuidv4 } from "uuid";
import { loadItemFromLocalStorage, loadItemFromSessionStorage, today } from "../../Utils/utils";
import { MAX_SUBJECT_DURATION } from "../../Utils/globals";
import { connect } from "react-redux";
import { ajout, liste, modification, suppression } from "../../apis/Configurations/NotificationsApi";
import { PictureAsPdf, GridOn } from "@mui/icons-material";
import { handlePrint } from "../../Utils/tables";
import { table2XLSX } from "../../Utils/tabletoexcel";
import { LoadingButton } from "@mui/lab";
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import CancelIcon from '@mui/icons-material/Cancel';
import { emailsChanged, emailsLibelleChanged, etat2Changed, etat3Changed, etatChanged, idChanged, items2Changed, itemsChanged, notificationErrors, roleChanged, roleLibelleChanged } from "../../redux/actions/Configurations/NotificationsActions";
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';
import { KTApp } from "../../Utils/blockui";
import { Tooltip, IconButton, Box, Typography, Chip, Dialog, DialogContent, DialogActions, Button, Menu, MenuItem, ListItemIcon } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import FiltreTelephone from "../../components/shared/FiltreTelephone";
import CloseIcon from '@mui/icons-material/Close';
import ConfigKPIBar from "../../components/shared/ConfigKPIBar";
import ConfigTable from "../../components/shared/ConfigTable";
import TableauExportExcel from "../../components/shared/TableauExportExcel";
import ConfigCardView from "../../components/shared/ConfigCardView";
import AddDuplicateFormModal from "../../components/shared/AddDuplicateFormModal";
import AssignmentIcon from "@mui/icons-material/Assignment";

import ViewModeToggle from "../../components/shared/ViewModeToggle";
import AddIcon from "@mui/icons-material/Add";

const labelStyle = { display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" };

const styles = {
    control: (base, state) => ({
        ...base,
        minHeight: 40,
        borderRadius: 9,
        borderColor: state.isFocused ? "var(--gpr-primary, #005081)" : "#e2e8f0",
        borderWidth: 1.5,
        boxShadow: "none",
        "&:hover": { borderColor: state.isFocused ? "var(--gpr-primary, #005081)" : "#e2e8f0" },
    }),
    valueContainer: base => ({ ...base, padding: "2px 14px" }),
    // Téléphone : 16 px, sinon l'iPhone grossit la page quand on touche la liste
    placeholder: base => ({ ...base, fontSize: 14, color: "#94a3b8", "@media (max-width: 600px)": { fontSize: 16 } }),
    // Choix long (nom + email) : il passe à la ligne au lieu d'être coupé
    singleValue: base => ({ ...base, fontSize: 14, color: "#1e293b", whiteSpace: "normal", overflow: "visible", textOverflow: "clip", position: "static", transform: "none", maxWidth: "100%", padding: "6px 0", "@media (max-width: 600px)": { fontSize: 16 } }),
    input: base => ({ ...base, margin: 0, padding: 0, "@media (max-width: 600px)": { fontSize: 16 } }),
    indicatorSeparator: () => ({ display: "none" }),
    menu: provided => ({ ...provided, zIndex: 9999 }),
    // La liste s'ouvre au-dessus de la fenêtre : elle n'est plus coupée par le bas de la fenêtre d'ajout
    menuPortal: provided => ({ ...provided, zIndex: 9999 }),
    menuList: provided => ({ ...provided, maxHeight: 260 }),
    option: (provided, state) => ({
        ...provided,
        fontSize: 13.5,
        whiteSpace: "normal",
        background: state.isSelected ? "var(--gpr-primary, #005081)" : state.isFocused ? "var(--gpr-primary-light, #e6f0f6)" : "#fff",
        color: state.isSelected ? "#fff" : "#1e293b",
        "&:active": { background: "var(--gpr-primary-light, #e6f0f6)" },
    }),
};
const Notifications = (props) => {
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        KTApp.blockPage({
            overlayColor: "#000000",
            type: "v2",
            state: "danger",
            message: "En cours de chargement...",
        });
        setIsLoading(true);
        liste(props).then((r) => { }).finally(() => {
            setIsLoading(false);
            KTApp.unblockPage();
        });

        window.$('.tooltipped').tooltip();
        //cleanup
        return clearComponentState();
    }, []);

    const KPI_CONFIG = [{ key: "total", label: "Destinataires notifs", icon: AssignmentIcon, iconBg: "var(--gpr-primary-light, #DBEAFE)", iconColor: "var(--gpr-primary, #1D4ED8)", borderColor: "var(--gpr-primary, #3B82F6)", filter: () => true }];
    const ROLES_CONFIG = [
        { value: "ALL", label: "Tous", filter: () => true },
        { value: "DE",          label: "Directeur Exécutif",   filter: (i) => i.titre === "DE" || i.titre === "Directeur Exécutif" },
        { value: "PILOTE",      label: "Pilote",               filter: (i) => i.titre === "PILOTE" || i.titre === "Pilote" },
        { value: "COORDONNATEUR", label: "Coordonnateur",     filter: (i) => i.titre === "COORDONNATEUR" },
        { value: "RA",          label: "Responsable Agence",   filter: (i) => i.titre === "RA" },
        { value: "AUTRES",      label: "Autres",               filter: (i) => i.titre === "AUTRES" },
    ];
    const [removeConfirm, setRemoveConfirm] = useState({ open: false, id: null, loading: false });
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [addLoading, setAddLoading] = useState(false);
    const [viewMode, setViewMode] = useState("list");
    // Téléphone : les actions d'un destinataire, ouvertes par le bouton ⋮ (comme Utilisateurs et API)
    const [menuActions, setMenuActions] = useState({ anchor: null, user: null });
    const fermerMenu = () => setMenuActions({ anchor: null, user: null });
    const pdfColumns = [
        { key: "firstAndLastName", text: "Nom et Prénoms", align: "left", sortable: true },
        { key: "email",            text: "Email",          align: "left", sortable: true },
        { key: "titre",            text: "Titre",          align: "left", sortable: true },
    ];
    const pdfConfig = {
        page_size: 15, filename: "Notifications",
        language: { length_menu: "Afficher _MENU_ éléments", filter: "Rechercher...", info: "...", zero_records: "Aucun élément", no_data_text: "Aucun élément", loading_text: "Chargement...",
            pagination: { first: <FirstPageIcon />, previous: <ChevronLeftIcon />, next: <ChevronRightIcon />, last: <LastPageIcon /> } }
    };
    const [activeRole, setActiveRole] = useState("ALL");
    const filteredItems = useMemo(() => {
        const r = ROLES_CONFIG.find(c => c.value === activeRole);
        const base = r ? props.items.filter(r.filter) : props.items;
        return [...base].sort((a, b) => (new Date(b.createdAt || 0) - new Date(a.createdAt || 0)) || ((b.id || 0) - (a.id || 0)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [props.items, activeRole]);


    let columns = [
        {
            key: "firstAndLastName",
            text: "Nom et Prénoms",
            className: "user-firstname",
            cell: (user, index) => {
                return user.firstAndLastName
            }
        },
        {
            key: "email",
            text: "Email",
            className: "user-email",
            cell: (user, index) => {
                return user.email
            }
        },
        {
            key: "Titre",
            text: "Titre",
            className: "titre",

            cell: (user, index) => {
                return user.titre
            }
        },
        {
            key: "action",
            text: "Action",
            className: "",
            align: "left",
            sortable: false,
            cell: (user) => {
                // console.log("use",claim)
                let iconeElt = <div style={{ cursor: "pointer" }} onClick={(e) => handleModal(e, user.id)} className="card-content red-text"><PersonRemoveIcon /></div>
                return iconeElt
            },
        }


    ];

    let config = {
        page_size: 15,
        length_menu: [15, 25, 50, 100],
        show_filter: true,
        show_pagination: true,
        filename: "Objets",
        button: {
            //excel: true,
            //pdf: true,
            //print: true,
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

    let users = props.items2;
    let agentMailOptions = [];
    let usersH = users.filter((e) => {
        return (
            e.emailReceiver === false
        );
    })
    usersH.map((user) => {

        agentMailOptions.push({
            label: user.firstAndLastName + " <" + user.email + ">",
            value: user.id,
        });
    });

    let roleOptions
    if (props.role !== undefined) {
        roleOptions = [
            { "label": "Directeur Exécutif", "value": "DE" },
            { "label": "Pilote", "value": "PILOTE" },
            { "label": "Coordonnateur", "value": "COORDONNATEUR" },
            { "label": "Responsable d'Agence", "value": "RA" },
            { "label": "Autres", "value": "AUTRES" },
        ]

    } else {
        roleOptions = ""
    }



    function clearComponentState() {
        props.idChanged("")
        props.emailsChanged("")
        props.emailsLibelleChanged("")
        props.roleChanged("")
        props.notificationErrors({})
        // props.selectedItemChanged({})

    }

    const addFields = [
        {
            key: "emails", label: "Utilisateur", required: true, fullWidth: true,
            render: (value, onChange) => (
                <Select
                    className="react-select-container"
                    classNamePrefix="react-select"
                    styles={styles}
                    menuPortalTarget={document.body}
                    menuPosition="fixed"
                    placeholder="Qui sont ceux qui doivent recevoir des notifications ?"
                    options={agentMailOptions}
                    value={agentMailOptions.find(o => o.value === value) || null}
                    onChange={(opt) => onChange(opt ? opt.value : "")}
                />
            ),
        },
        {
            key: "role", label: "Rôle", required: true, fullWidth: true,
            render: (value, onChange) => (
                <Select
                    className="react-select-container"
                    classNamePrefix="react-select"
                    styles={styles}
                    menuPortalTarget={document.body}
                    menuPosition="fixed"
                    placeholder="Sélectionnez le rôle"
                    options={roleOptions || []}
                    value={(roleOptions || []).find(o => o.value === value) || null}
                    onChange={(opt) => onChange(opt ? opt.value : "")}
                />
            ),
        },
    ];
    const handleModalSubmit = async (items, { resteDesDoublons } = {}) => {
        setAddLoading(true);
        try {
            // Un résultat par ligne : la fenêtre vide celles enregistrées et garde le doublon / l'échec
            const resultats = [];
            for (const item of items) {
                props.etatChanged(true);
                resultats.push(Boolean(await ajout({ ids: item.emails, poste: item.role }, props)));
            }
            if (!resteDesDoublons && resultats.every(Boolean)) { setAddModalOpen(false); clearComponentState(); }
            return resultats;
        } finally {
            setAddLoading(false);
        }
    };

    const handleModal = (e, id) => {
        e.preventDefault()
        setRemoveConfirm({ open: true, id, loading: false });
    }

    const handleDelete = (id) => {
        setRemoveConfirm(p => ({ ...p, loading: true }));
        props.etat3Changed(true)
        suppression(props, id).then(() => {
            clearComponentState();
            setRemoveConfirm({ open: false, id: null, loading: false });
        }).finally(() => { props.etat3Changed(false); })
    }
    const rowClickedHandler = (event, data, rowIndex) => {
        // console.log(data)
        props.idChanged(data.id ? data.id : "")
        // props.libelleChanged(data.libelle?data.libelle:"")
        // props.risqueLevelChanged(data.risqueLevel?data.risqueLevel:"")
        // props.descriptionChanged(data.description?data.description:"")
        // props.processingTimeChanged(data.processingTime?data.processingTime:"")
        // props.selectedItemChanged(data?data:"")


    }
    const tableChangeHandler = data => {
    }


    return (
        <>
            <div className="card-panel tablette:m-0 tablette:p-4 telephone:p-3">
                <AddDuplicateFormModal
                    open={addModalOpen}
                    onClose={() => setAddModalOpen(false)}
                    title="Ajouter des destinataires de notifications"
                    fields={addFields}
                    onSubmit={handleModalSubmit}
                    loading={addLoading}
                    maxWidth="md"
                    addLabel="Ajouter un autre destinataire"
                />

                <ConfigKPIBar items={props.items} kpis={KPI_CONFIG} />
                <Box sx={{ display: "flex", gap: 1, mb: 2.5, alignItems: "center", flexWrap: "wrap", "@media (max-width: 600px)": { flexWrap: "nowrap", mb: 1.75 } }}>
                    <Box sx={{ display: "flex", gap: 1, flex: 1, flexWrap: "wrap", "@media (max-width: 600px)": { display: "none" } }}>
                        {ROLES_CONFIG.map(r => (<Chip key={r.value} label={r.label} onClick={() => setActiveRole(r.value)} color={activeRole === r.value ? "primary" : "default"} variant={activeRole === r.value ? "filled" : "outlined"} size="small" sx={{ borderRadius: "8px", fontWeight: activeRole === r.value ? 700 : 400 }} />))}
                    </Box>
                    <FiltreTelephone titre="Rôle" value={activeRole} onChange={setActiveRole}
                        options={ROLES_CONFIG.map((r) => ({ value: r.value, label: r.label, nombre: (props.items || []).filter(r.filter).length }))} />
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                        <ViewModeToggle value={viewMode} onChange={setViewMode} />
                    </Box>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, gap: 1, flexWrap: "wrap" }}>
                    <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#0F172A", "@media (max-width: 600px)": { flexBasis: "100%" } }}>Liste des utilisateurs qui peuvent recevoir des mails</Typography>
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center", "@media (max-width: 600px)": { flex: 1 } }}>
                        <Tooltip title="Exporter en PDF"><IconButton onClick={() => handlePrint(pdfConfig, pdfColumns, filteredItems, 0)} sx={{ border: "1px solid #e2e8f0", borderRadius: 2, color: "#ef4444", "&:hover": { background: "#fee2e2" } }} size="small"><PictureAsPdf fontSize="small" /></IconButton></Tooltip>
                        <Tooltip title="Exporter en Excel"><IconButton onClick={() => table2XLSX("Notifications_" + today().replaceAll("/", ""), "app-notification")} sx={{ border: "1px solid #e2e8f0", borderRadius: 2, color: "#16a34a", "&:hover": { background: "#dcfce7" } }} size="small"><GridOn fontSize="small" /></IconButton></Tooltip>
                        <LoadingButton onClick={() => setAddModalOpen(true)} variant="contained" startIcon={<AddIcon />} sx={{ textTransform: "none", borderRadius: 2, fontWeight: 700, background: "var(--gpr-primary, #005081)", "&:hover": { background: "var(--gpr-primary-dark, #003d63)" }, fontSize: "0.82rem", px: 2.5, whiteSpace: "nowrap", "@media (max-width: 600px)": { flex: 1, height: 38 } }}>Ajouter</LoadingButton>
                    </Box>
                </Box>
                {/* Export Excel : toute la liste, quelle que soit la vue (voir TableauExportExcel) */}
                <TableauExportExcel className="app-notification" lignes={filteredItems} colonnes={[
                    { label: "Nom et Prénoms", texte: (x) => x.firstAndLastName },
                    { label: "Email", texte: (x) => x.email },
                    { label: "Titre", texte: (x) => x.titre },
                ]} />
                {viewMode === "list" ? (
                    <ConfigTable items={filteredItems} tenirDansLargeur
                        columns={[
                            // Téléphone : l'email sous le nom (la colonne Email est masquée)
                            { id: "firstAndLastName", label: "Nom et Prénoms", sortable: true,  minWidth: 180, render: (user) => (<>
                                <div>{user.firstAndLastName}</div>
                                <div className="hidden telephone:block telephone:break-all" style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{user.email}</div>
                            </>) },
                            { id: "email",            label: "Email",          sortable: true,  minWidth: 180, masquerTelephone: true },
                            { id: "titre",            label: "Titre",          sortable: true,  minWidth: 130, largeurTelephone: "30%" },
                            { id: "actions",          label: "Action",         sortable: false, minWidth: 80, largeurTelephone: 72, render: (user) => (<>
                                {/* Téléphone : un bouton ⋮ qui ouvre les actions du destinataire ; l'icône reste au-dessus de 600 px */}
                                <IconButton className="hidden telephone:inline-flex" aria-label="Actions" onClick={(e) => { e.stopPropagation(); setMenuActions({ anchor: e.currentTarget, user }); }}><MoreVertIcon /></IconButton>
                                <Tooltip title="Retirer"><IconButton className="telephone:hidden" onClick={(e) => handleModal(e, user.id)} color="error"><PersonRemoveIcon /></IconButton></Tooltip>
                            </>) },
                        ]}
                        searchFields={["firstAndLastName", "email", "titre"]} defaultSort={null} />
                ) : (
                    <ConfigCardView items={filteredItems} titleField="firstAndLastName" subtitleField="email" badgeField="titre"
                        searchFields={["firstAndLastName", "email", "titre"]}
                        onDelete={(user) => setRemoveConfirm({ open: true, id: user.id, loading: false })} />
                )}

                <Menu anchorEl={menuActions.anchor} open={!!menuActions.anchor} onClose={fermerMenu}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}
                    PaperProps={{ sx: { borderRadius: "10px", minWidth: 190 } }}>
                    <MenuItem onClick={(e) => { const u = menuActions.user; fermerMenu(); handleModal(e, u.id); }}><ListItemIcon><PersonRemoveIcon fontSize="small" color="error" /></ListItemIcon>Retirer</MenuItem>
                </Menu>
            </div>

            <Dialog open={removeConfirm.open} onClose={() => { if (!removeConfirm.loading) setRemoveConfirm({ open: false, id: null, loading: false }); }} fullWidth maxWidth="xs" PaperProps={{ style: { borderRadius: 16, overflow: "hidden" }, sx: { "@media (max-width: 600px)": { m: 1.5, width: "calc(100% - 24px)", maxHeight: "calc(100% - 24px)" } } }}>
                <div className="telephone:px-4 telephone:py-3.5" style={{ background: "linear-gradient(135deg, var(--gpr-primary-dark, #003d62) 0%, var(--gpr-primary, #005081) 100%)", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}><PersonRemoveIcon style={{ color: "#fff", fontSize: 20 }} /></div>
                        <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Retirer le destinataire</div>
                    </div>
                    <IconButton onClick={() => setRemoveConfirm({ open: false, id: null, loading: false })} disabled={removeConfirm.loading} size="small" style={{ background: "rgba(255,255,255,0.15)", color: "#fff", borderRadius: 8 }}><CloseIcon style={{ fontSize: 16 }} /></IconButton>
                </div>
                <DialogContent sx={{ p: 3, "@media (max-width: 600px)": { p: 2 } }}>
                    <Typography sx={{ fontSize: 14, color: "#475569" }}>Confirmez-vous la suppression de cet élément ?</Typography>
                </DialogContent>
                <DialogActions className="telephone:px-4 telephone:[&>*]:ml-0 telephone:[&>span]:flex-1 telephone:[&_button]:flex-1 telephone:[&_button]:h-[42px]" style={{ padding: "12px 20px 16px", borderTop: "1px solid #f1f5f9", gap: 10 }}>
                    <BlockButton disabled={removeConfirm.loading}>
                        <Button onClick={() => setRemoveConfirm({ open: false, id: null, loading: false })} disabled={removeConfirm.loading} variant="outlined" sx={{ textTransform: "none", borderRadius: 2, borderColor: "#e2e8f0", color: "#64748b", fontWeight: 600, px: 3 }}>Annuler</Button>
                    </BlockButton>
                    <BlockButton disabled={removeConfirm.loading}>
                        <LoadingButton onClick={() => handleDelete(removeConfirm.id)} loading={removeConfirm.loading} loadingPosition="start" startIcon={<PersonRemoveIcon style={{ fontSize: 15 }} />} variant="contained" color="error"
                            sx={{ textTransform: "none", borderRadius: 2, fontWeight: 700, px: 3, background: "linear-gradient(135deg, var(--gpr-primary-dark, #003d62), var(--gpr-primary, #005081))", "&:hover": { background: "var(--gpr-primary-dark, #003d62)" }, "&.Mui-disabled": { opacity: 0.6 } }}>
                            Retirer
                        </LoadingButton>
                    </BlockButton>
                </DialogActions>
            </Dialog>
        </>
    )
}
const mapStateToProps = (state) => {
    return {
        isLoading: state.notification.isLoading,
        id: state.notification.id,
        emails: state.notification.emails,
        emailsLibelle: state.notification.emailsLibelle,
        role: state.notification.role,
        roleLibelle: state.notification.roleLibelle,
        items: state.notification.items,
        items2: state.notification.items2,
        errors: state.notification.notification_errors,
        etat: state.notification.etat,
        etat2: state.notification.etat2,
        etat3: state.notification.etat3,
    }
};

const mapDispatchToProps = (dispatch) => {
    return {

        notificationErrors: (err) => {
            dispatch(notificationErrors(err))
        },
        idChanged: (id) => {
            dispatch(idChanged(id))
        },
        emailsChanged: (emails) => {
            dispatch(emailsChanged(emails))
        },
        emailsLibelleChanged: (emailsLibelle) => {
            dispatch(emailsLibelleChanged(emailsLibelle))
        },
        roleChanged: (role) => {
            dispatch(roleChanged(role))
        },
        roleLibelleChanged: (roleLibelle) => {
            dispatch(roleLibelleChanged(roleLibelle))
        },
        itemsChanged: (items) => {
            dispatch(itemsChanged(items))
        },
        items2Changed: (items2) => {
            dispatch(items2Changed(items2))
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

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(Notifications)