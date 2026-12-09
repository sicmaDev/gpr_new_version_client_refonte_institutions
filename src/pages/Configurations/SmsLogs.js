import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, Typography } from "@mui/material";
import SmsIcon from "@mui/icons-material/Sms";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ConfigKPIBar from "../../components/shared/ConfigKPIBar";
import ConfigTable from "../../components/shared/ConfigTable";
import FiltreTelephone from "../../components/shared/FiltreTelephone";
import { listSmsLogs } from "../../apis/SmsLogApi";
import { notify } from "../../Utils/alert";

const FORMAT_DATE = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
const formatDate = (value) => (value ? FORMAT_DATE.format(new Date(value)) : "-");

const STATUS = {
    ENVOYE: { label: "Envoyé", bg: "#DCFCE7", color: "#166534" },
    ECHEC: { label: "Échec", bg: "#FEE2E2", color: "#B91C1C" },
};

// Canal d'envoi : les anciennes lignes n'ont pas de canal, ce sont des SMS.
const CHANNELS = {
    SMS: { label: "SMS", bg: "#EFF6FF", color: "#1D4ED8" },
    MAIL: { label: "Mail", bg: "#F5F3FF", color: "#6D28D9" },
    WHATSAPP: { label: "WhatsApp", bg: "#DCFCE7", color: "#166534" },
};

const CHANNEL_CHIPS = [
    { value: "ALL", label: "Tous les canaux" },
    { value: "SMS", label: "SMS" },
    { value: "MAIL", label: "Mail" },
    { value: "WHATSAPP", label: "WhatsApp" },
];

const KPI_CONFIG = [
    { key: "total", label: "Messages archivés", icon: SmsIcon, iconBg: "var(--gpr-primary-light, #DBEAFE)", iconColor: "var(--gpr-primary, #1D4ED8)", borderColor: "var(--gpr-primary, #3B82F6)", filter: () => true },
    { key: "sent", label: "Envoyés", icon: CheckCircleOutlineIcon, iconBg: "#D1FAE5", iconColor: "#065F46", borderColor: "#10B981", filter: (i) => i.status === "ENVOYE" },
    { key: "failed", label: "Échecs", icon: ErrorOutlineIcon, iconBg: "#FEE2E2", iconColor: "#B91C1C", borderColor: "#EF4444", filter: (i) => i.status === "ECHEC" },
];

const CHIPS_CONFIG = [
    { value: "ALL", label: "Tous" },
    { value: "ENVOYE", label: "Envoyés" },
    { value: "ECHEC", label: "Échecs" },
];

const pastille = (p) => <Chip label={p.label} size="small" sx={{ fontWeight: 700, fontSize: "0.72rem", background: p.bg, color: p.color }} />;
const canalDe = (l) => CHANNELS[l.channel] || { label: l.channel, bg: "#F1F5F9", color: "#475569" };
const statutDe = (l) => STATUS[l.status] || { label: l.status || "-", bg: "#F1F5F9", color: "#475569" };

// Téléphone, vue cartes : un envoi par carte, avec les 8 informations du tableau
const infoSx = { display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 1.25, rowGap: 0.4, fontSize: "0.75rem", "& dt": { color: "#94A3B8" }, "& dd": { m: 0, color: "#475569", overflowWrap: "anywhere" } };
const CarteEnvoi = ({ l }) => (
    <>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
            <Box component="strong" sx={{ fontSize: "0.85rem", color: "#0F172A", mr: "auto" }}>{l.refCode}</Box>
            {pastille(canalDe(l))}{pastille(statutDe(l))}
        </Box>
        <Box sx={{ my: 1, fontSize: "0.83rem", color: "#334155", lineHeight: 1.45, overflowWrap: "anywhere" }}>{l.content || "-"}</Box>
        <Box component="dl" sx={{ ...infoSx, m: 0 }}>
            <dt>Destinataire</dt><dd>{[l.numeroDestinataire, l.type].filter(Boolean).join(" · ") || "-"}</dd>
            <dt>Créé le</dt><dd>{formatDate(l.createdAt)}</dd>
            <dt>Envoyé le</dt><dd>{formatDate(l.sendAt)}</dd>
        </Box>
    </>
);

const escapeCsv = (value) => `"${String(value === null || value === undefined ? "" : value).replace(/"/g, '""')}"`;

// Archive des SMS envoyés aux clients (administration).
const SmsLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeChip, setActiveChip] = useState("ALL");
    const [channelChip, setChannelChip] = useState("ALL");

    useEffect(() => {
        listSmsLogs()
            .then((response) => setLogs((response.data.content || []).map((log) => ({ ...log, channel: log.channel || "SMS", channelLabel: (CHANNELS[log.channel || "SMS"] || {}).label || log.channel, refCode: log.claimCode || log.suggestCode || "-" }))))
            .catch(() => notify("Erreur - Impossible de charger le journal des envois", "error"))
            .finally(() => setLoading(false));
    }, []);

    const items = useMemo(
        () => logs.filter((l) => (channelChip === "ALL" || l.channel === channelChip) && (activeChip === "ALL" || l.status === activeChip)),
        [logs, activeChip, channelChip]
    );

    const exportCsv = () => {
        const headers = ["Canal", "REC/SUG", "Statut", "Type", "Destinataire", "Message", "Créé le", "Envoyé le"];
        const rows = items.map((l) => [l.channelLabel, l.refCode, l.status, l.type, l.numeroDestinataire, l.content, formatDate(l.createdAt), formatDate(l.sendAt)]);
        const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(";")).join("\r\n");
        const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "archive-des-envois.csv";
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="card-panel pb-5 tablette:m-0 tablette:p-4 telephone:p-3">
            <ConfigKPIBar items={logs} kpis={KPI_CONFIG} chargement={loading} />

            {/* Téléphone : les 2 rangées de pastilles deviennent 2 boutons-pastilles côte à côte ; chaque nombre tient compte de l'autre choix */}
            <Box sx={{ display: "none", "@media (max-width: 600px)": { display: "flex", gap: 1, mb: 1.75 } }}>
                <FiltreTelephone titre="Canal" value={channelChip} onChange={setChannelChip}
                    options={CHANNEL_CHIPS.map((chip) => ({ value: chip.value, label: chip.label, nombre: logs.filter((l) => (chip.value === "ALL" || l.channel === chip.value) && (activeChip === "ALL" || l.status === activeChip)).length }))} />
                <FiltreTelephone titre="Statut" value={activeChip} onChange={setActiveChip}
                    options={CHIPS_CONFIG.map((chip) => ({ value: chip.value, label: chip.label, nombre: logs.filter((l) => (channelChip === "ALL" || l.channel === channelChip) && (chip.value === "ALL" || l.status === chip.value)).length }))} />
            </Box>

            <Box sx={{ display: "flex", gap: 1, mb: 1.5, flexWrap: "wrap", "@media (max-width: 600px)": { display: "none" } }}>
                {CHANNEL_CHIPS.map((chip) => (
                    <Chip
                        key={chip.value}
                        label={chip.label}
                        onClick={() => setChannelChip(chip.value)}
                        color={channelChip === chip.value ? "primary" : "default"}
                        variant={channelChip === chip.value ? "filled" : "outlined"}
                        size="small"
                        sx={{ borderRadius: "8px", fontWeight: channelChip === chip.value ? 700 : 400 }}
                    />
                ))}
            </Box>

            <Box sx={{ display: "flex", gap: 1, mb: 2.5, flexWrap: "wrap", "@media (max-width: 600px)": { display: "none" } }}>
                {CHIPS_CONFIG.map((chip) => (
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

            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, "@media (max-width: 600px)": { flexWrap: "wrap", gap: 1.5 } }}>
                <Box sx={{ "@media (max-width: 600px)": { flexBasis: "100%" } }}>
                    <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#0F172A" }}>Archive des envois</Typography>
                    <Typography sx={{ fontSize: "0.78rem", color: "#64748B" }}>Historique des messages envoyés : SMS, e-mails et WhatsApp, aux clients et aux agents</Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<FileDownloadIcon />}
                    onClick={exportCsv}
                    disabled={loading || items.length === 0}
                    sx={{ textTransform: "none", borderRadius: 2, fontWeight: 700, background: "var(--gpr-primary, #005081)", "&:hover": { background: "var(--gpr-primary-dark, #003d63)" }, "@media (max-width: 600px)": { flex: 1, height: 38 } }}
                >
                    Exporter CSV
                </Button>
            </Box>

            <ConfigTable
                items={items}
                loading={loading}
                tenirDansLargeur
                exportClassName="app-sms-logs"
                carteTelephone={(l) => <CarteEnvoi l={l} />}
                columns={[
                    {
                        id: "channelLabel", label: "Canal", sortable: true, minWidth: 100, masquerTelephone: true,
                        render: (l) => pastille(canalDe(l)),
                    },
                    { id: "refCode", label: "REC / SUG", sortable: true, minWidth: 120, largeurTelephone: 92, fixeTelephone: true, render: (l) => <strong>{l.refCode}</strong> },
                    {
                        id: "status", label: "Statut", sortable: true, minWidth: 100, largeurTelephone: 76,
                        render: (l) => pastille(statutDe(l)),
                    },
                    { id: "type", label: "Type", sortable: true, minWidth: 100, masquerTelephone: true },
                    { id: "numeroDestinataire", label: "Destinataire", sortable: true, minWidth: 140, masquerTelephone: true },
                    {
                        id: "content", label: "Message", sortable: true, minWidth: 240,
                        render: (l) => <span className="telephone:line-clamp-2" title={l.content}>{l.content && l.content.length > 80 ? `${l.content.substring(0, 80)}...` : l.content}</span>,
                    },
                    { id: "createdAt", label: "Créé le", sortable: true, minWidth: 170, masquerTelephone: true, render: (l) => formatDate(l.createdAt) },
                    { id: "sendAt", label: "Envoyé le", sortable: true, minWidth: 170, masquerTelephone: true, render: (l) => formatDate(l.sendAt) },
                ]}
                searchFields={["channelLabel", "refCode", "numeroDestinataire", "content", "type"]}
                defaultSort="createdAt"
                defaultSortDir="desc"
            />
        </div>
    );
};

export default SmsLogs;
