import React, { useEffect, useRef, useState } from "react";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import SmsOutlinedIcon from "@mui/icons-material/SmsOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";

// Historique du dossier : ligne « Mail / SMS / WhatsApp envoyé à : Nom · contact +N » sous une étape.

// Parse "Nom|contact" (2 parties) ou "Nom|role|agence" (3 parties) ou juste "Nom"
// "contact" = email pour MAIL_SENT, téléphone pour SMS_SENT
export const parseMeta = (metadata) => {
  if (!metadata) return { name: "", contact: "", role: "", agence: "" };
  const parts = metadata.split("|");
  if (parts.length >= 3) return { name: parts[0], contact: "", role: parts[1], agence: parts[2] };
  if (parts.length === 2) return { name: parts[0], contact: parts[1], role: "", agence: "" };
  return { name: metadata, contact: "", role: "", agence: "" };
};

const cleanName = (name) =>
  name?.startsWith("Pilote Principal ") ? name.replace("Pilote Principal ", "") : name;

// Détermine couleur/label selon le type d'event
const commType = (eventType, name) => {
  if (eventType === "MAIL_SENT_CLIENT" || eventType === "SMS_SENT_CLIENT" || eventType === "WHATSAPP_SENT_CLIENT")
    return { label: "client", color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" };
  if (name && name.startsWith("Pilote Principal"))
    return { label: "pilote", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" };
  return { label: "agent", color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc" };
};

// Ligne de groupe comm : "Mail envoyé à : Nom +N"
const CommGroupLine = ({ eventType, isPilote, list }) => {
  const [dropPos, setDropPos] = useState(null); // null = fermé
  const btnRef = useRef(null);
  const dropRef = useRef(null);
  const isMail = eventType === "MAIL_SENT_AGENT" || eventType === "MAIL_SENT_CLIENT";
  const first = parseMeta(list[0].metadata);
  const type = commType(eventType, list[0].metadata);
  const rest = list.slice(1);
  const open = dropPos !== null;

  const toggleDrop = () => {
    if (open) { setDropPos(null); return; }
    const rect = btnRef.current.getBoundingClientRect();
    const dropH = Math.min(rest.length * 52 + 12, 260);
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    // Ouvre vers le haut seulement si pas assez de place en bas ET assez de place en haut
    const goUp = spaceBelow < dropH + 12 && spaceAbove >= dropH + 12;
    setDropPos({
      left: rect.left,
      ...(goUp
        ? { bottom: window.innerHeight - rect.top + 4 }
        : { top: rect.bottom + 4 }),
    });
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (
        btnRef.current && !btnRef.current.contains(e.target) &&
        dropRef.current && !dropRef.current.contains(e.target)
      ) setDropPos(null);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const label = eventType === "WHATSAPP_SENT_CLIENT" ? "WhatsApp envoyé au client :"
    : eventType === "MAIL_SENT_CLIENT" ? "Mail envoyé au client :"
    : eventType === "SMS_SENT_CLIENT"  ? "SMS envoyé au client :"
    : isPilote && isMail                ? "Mail envoyé au pilote :"
    : isPilote                          ? "SMS envoyé au pilote :"
    : isMail                            ? "Mail envoyé à :"
    : "SMS envoyé à :";

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "8px 14px",
      borderTop: "1px solid #f1f5f9",
      background: "#fafafa",
    }}>
      {/* Icône canal */}
      <div style={{
        width: 26, height: 26, borderRadius: 6, flexShrink: 0,
        background: type.bg, border: `1px solid ${type.border}`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {eventType === "WHATSAPP_SENT_CLIENT"
          ? <WhatsAppIcon style={{ fontSize: 13, color: type.color }} />
          : isMail
            ? <EmailOutlinedIcon style={{ fontSize: 13, color: type.color }} />
            : <SmsOutlinedIcon   style={{ fontSize: 13, color: type.color }} />
        }
      </div>

      {/* Label + premier nom + bouton +N */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", minWidth: 0 }}>
        <span style={{ fontSize: 12, color: "#64748b", whiteSpace: "nowrap" }}>{label}</span>
        <span style={{ fontSize: 12, color: "#64748b" }}>
          {cleanName(first.name) || "-"}
        </span>
        {first.contact && (
          <span className="telephone:basis-full telephone:truncate" style={{ fontSize: 11.5, color: "#94a3b8" }}><span className="telephone:hidden">· </span>{first.contact}</span>
        )}

        {/* Bouton +N avec dropdown en position fixe */}
        {rest.length > 0 && (
          <>
            <button
              ref={btnRef}
              onClick={toggleDrop}
              style={{
                fontSize: 11, fontWeight: 700, cursor: "pointer",
                padding: "2px 9px", borderRadius: 20,
                background: type.bg, color: type.color,
                border: `1px solid ${type.border}`,
                lineHeight: "18px",
              }}
            >
              +{rest.length}
            </button>

            {open && (
              <div ref={dropRef} style={{
                position: "fixed",
                top: dropPos.top ?? "auto",
                bottom: dropPos.bottom ?? "auto",
                left: dropPos.left,
                zIndex: 9999,
                background: "white", borderRadius: 10,
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
                minWidth: 240, maxHeight: 260, overflowY: "auto",
                padding: "6px 0",
              }}>
                {rest.map((ev, i) => {
                  const p = parseMeta(ev.metadata);
                  return (
                    <div key={i} style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "7px 14px",
                      borderBottom: i < rest.length - 1 ? "1px solid #f8fafc" : "none",
                    }}>
                      <PersonOutlineIcon style={{ fontSize: 14, color: "#94a3b8", flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12, color: "#64748b", whiteSpace: "nowrap" }}>
                          {cleanName(p.name) || "-"}
                        </div>
                        {p.contact && (
                          <div style={{ fontSize: 11, color: "#64748b", whiteSpace: "nowrap" }}>
                            {p.contact}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

    </div>
  );
};

export default CommGroupLine;
