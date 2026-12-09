
import React, { useMemo, useState, useEffect } from "react";
import { KTApp } from "../../Utils/blockui";
import { logs } from "../../apis/Configurations/LogApi";
import { Chip, Box, Typography } from "@mui/material";
import FiltreTelephone from "../../components/shared/FiltreTelephone";
import ConfigKPIBar from "../../components/shared/ConfigKPIBar";
import ConfigTable from "../../components/shared/ConfigTable";
import ConfigCardView from "../../components/shared/ConfigCardView";
import ViewModeToggle from "../../components/shared/ViewModeToggle";
import StorageIcon from "@mui/icons-material/Storage";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";


const Log = () => {
    useEffect(() => {
        getLogs();
    }, []);

    const [data, setData] = useState([]);

    const getLogs = async () => {
        KTApp.blockPage({ overlayColor: '#000000', type: 'v1', state: 'danger', message: 'En cours...' });
        logs().then(({ data }) => {
            const fmt = new Intl.DateTimeFormat("fr-FR", { year: "numeric", month: "long", day: "2-digit" });
            // Plus récents d'abord ; la date affichée est ajoutée pour que la recherche ("19 octobre") la trouve
            const rows = [...(data.content || [])]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map(l => ({ ...l, createdAtText: fmt.format(new Date(l.createdAt)) }));
            setData(rows);
        }).catch(() => {
            setData([]);
        }).finally(() => {
            KTApp.unblockPage();
        });
    };

    const [activeChip, setActiveChip] = useState("ALL");
    const [viewMode, setViewMode] = useState("list");

    const KPI_CONFIG = [
        { key: "total",   label: "Total logs",      icon: StorageIcon,      iconBg: "var(--gpr-primary-light, #DBEAFE)", iconColor: "var(--gpr-primary, #1D4ED8)", borderColor: "var(--gpr-primary, #3B82F6)", filter: () => true },
        { key: "error",   label: "Erreurs",          icon: ErrorOutlineIcon, iconBg: "#FEE2E2", iconColor: "#B91C1C", borderColor: "#EF4444", filter: (i) => (i.type || '').toUpperCase() === "ERROR" },
        { key: "warning", label: "Avertissements",   icon: WarningAmberIcon, iconBg: "#FEF3C7", iconColor: "#B45309", borderColor: "#F59E0B", filter: (i) => (i.type || '').toUpperCase() === "WARNING" },
        { key: "info",    label: "Infos",            icon: InfoOutlinedIcon, iconBg: "#D1FAE5", iconColor: "#065F46", borderColor: "#10B981", filter: (i) => (i.type || '').toUpperCase() === "INFO" },
    ];

    const CHIPS_CONFIG = [
        { value: "ALL",     label: "Tous" },
        { value: "ERROR",   label: "Erreur" },
        { value: "WARNING", label: "Avertissement" },
        { value: "INFO",    label: "Info" },
    ];
    const COULEURS_TYPE = { ERROR: "#EF4444", WARNING: "#F59E0B", INFO: "#10B981" };
    // Fiche de la ligne dépliée : target et adresse IP dans une petite étiquette
    const etiquette = (v) => v ? <span style={{ fontFamily: "Consolas, monospace", fontSize: 12, background: "#f1f5f9", borderRadius: 5, padding: "1px 7px", color: "#334155" }}>{v}</span> : "-";

    const filteredData = useMemo(() => {
        const items = activeChip === "ALL" ? data : data.filter(i => (i.type || '').toUpperCase() === activeChip);
        return items.map(i => ({ ...i, typeLabel: i.type }));
    }, [data, activeChip]);

    return (
        <div className="card-panel pb-5 tablette:m-0 tablette:p-4 telephone:p-3">
            <ConfigKPIBar items={data} kpis={KPI_CONFIG} />

            {/* Téléphone : le bouton-pastille « Type » et le sélecteur de vue sur une ligne */}
            <Box sx={{ display: "none", "@media (max-width: 600px)": { display: "flex", gap: 1, alignItems: "center", mb: 1.75 } }}>
                <FiltreTelephone titre="Type" value={activeChip} onChange={setActiveChip}
                    options={CHIPS_CONFIG.map((c) => ({ value: c.value, label: c.label, nombre: c.value === "ALL" ? data.length : data.filter((i) => (i.type || "").toUpperCase() === c.value).length }))} />
                <ViewModeToggle value={viewMode} onChange={setViewMode} />
            </Box>

            <Box sx={{ display: "flex", gap: 1, mb: 2.5, flexWrap: "wrap", "@media (max-width: 600px)": { display: "none" } }}>
                {CHIPS_CONFIG.map(chip => (
                    <Chip
                        key={chip.value}
                        label={chip.label}
                        onClick={() => setActiveChip(chip.value)}
                        color={activeChip === chip.value ? "primary" : "default"}
                        variant={activeChip === chip.value ? "filled" : "outlined"}
                        size="small"
                        sx={{ borderRadius: "8px", fontWeight: activeChip === chip.value ? 700 : 400 }}
                    />
                ))}
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#0F172A" }}>Logs du serveur</Typography>
                <Box sx={{ display: "flex", gap: 1, alignItems: "center", "@media (max-width: 600px)": { display: "none" } }}>
                    <ViewModeToggle value={viewMode} onChange={setViewMode} />
                </Box>
            </Box>

            {viewMode === "list" ? (
                <ConfigTable
                    items={filteredData}
                    exportClassName="app-log"
                    tenirDansLargeur
                    // Téléphone : Libellé, Type, Date ; toucher la ligne montre Contenu, Target et Adresse IP
                    couleurDetail={(lo) => COULEURS_TYPE[(lo.type || "").toUpperCase()]}
                    columns={[
                        { id: "libelle",       label: "Libellé",       sortable: true,  minWidth: 200 },
                        { id: "content",       label: "Contenu",       sortable: true,  minWidth: 200, replierTelephone: true },
                        { id: "target",        label: "Target",        sortable: true,  minWidth: 140, replierTelephone: true, renderDetail: (lo) => etiquette(lo.target) },
                        { id: "type",          label: "Type",          sortable: true,  minWidth: 110, largeurTelephone: "30%", render: (lo) => {
                            const colorMap = { ERROR: "#EF4444", WARNING: "#F59E0B", INFO: "#10B981" };
                            const t = (lo.type || '').toUpperCase();
                            return <Chip label={lo.type} size="small" sx={{ backgroundColor: colorMap[t] || "#64748B", color: "#fff", fontWeight: 700, fontSize: "0.72rem" }} />;
                        }},
                        { id: "userIpAddress", label: "Adresse IP",    sortable: true,  minWidth: 130, replierTelephone: true, renderDetail: (lo) => etiquette(lo.userIpAddress) },
                        { id: "createdAt",     label: "Enregistré le", sortable: true,  minWidth: 160, largeurTelephone: "32%", render: (lo) =>
                            lo.createdAt
                                ? new Intl.DateTimeFormat("fr-FR", { year: "numeric", month: "long", day: "2-digit" }).format(new Date(lo.createdAt))
                                : "-"
                        },
                    ]}
                    searchFields={["libelle", "content", "target", "type", "userIpAddress", "createdAtText"]}
                    defaultSort="createdAt"
                    defaultSortDir="desc"
                />
            ) : (
                <ConfigCardView
                    items={filteredData}
                    titleField="libelle"
                    subtitleField="content"
                    badgeField="typeLabel"
                    badgeColorMap={{ ERROR: "#EF4444", WARNING: "#F59E0B", INFO: "#10B981" }}
                    searchFields={["libelle", "content", "target", "type", "userIpAddress", "createdAtText"]}
                    extraFields={[
                        { label: "Target", render: (lo) => lo.target || "-" },
                        { label: "Adresse IP", render: (lo) => lo.userIpAddress || "-" },
                        { label: "Enregistré le", render: (lo) =>
                            lo.createdAt
                                ? new Intl.DateTimeFormat("fr-FR", { year: "numeric", month: "long", day: "2-digit" }).format(new Date(lo.createdAt))
                                : "-"
                        },
                    ]}
                />
            )}
        </div>
    );
}

export default Log;
