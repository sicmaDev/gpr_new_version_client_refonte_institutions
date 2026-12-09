import React from "react";
import FolderSharedIcon from "@mui/icons-material/FolderShared";
import TagIcon from "@mui/icons-material/Tag";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import WifiIcon from "@mui/icons-material/Wifi";
import LabelIcon from "@mui/icons-material/Label";
import SubjectIcon from "@mui/icons-material/Subject";
import InventoryIcon from "@mui/icons-material/Inventory";
import StoreIcon from "@mui/icons-material/Store";
import BadgeIcon from "@mui/icons-material/Badge";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";

const Row = ({ color, bg, icon, label, value }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0' }}>
    <div style={{
      width: 28, height: 28, borderRadius: 7, background: bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1,
    }}>
      {React.cloneElement(icon, { style: { fontSize: 14, color } })}
    </div>
    <div style={{ minWidth: 0, flex: 1 }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 13, color: '#1e293b', fontWeight: 500, lineHeight: 1.4, wordBreak: 'break-word' }}>{value}</div>
    </div>
  </div>
);

const SidebarDetailsDossier = ({
  isOpen, onToggle,
  codeClient, recorded_at, collect, underSubject, subject,
  product, unit, created_by, creationDate,
  formatDate3,
}) => {

  const rows = [
    { color: '#2563eb', bg: '#dbeafe', icon: <TagIcon />,           label: 'Code client',      value: codeClient },
    { color: '#0891b2', bg: '#cffafe', icon: <CalendarMonthIcon />, label: 'Reçue le',         value: formatDate3(recorded_at) },
    { color: '#7c3aed', bg: '#ede9fe', icon: <WifiIcon />,          label: 'Canal',            value: collect },
    { color: '#059669', bg: '#d1fae5', icon: <SubjectIcon />,       label: 'Objet',            value: subject },
    { color: '#d97706', bg: '#fef3c7', icon: <LabelIcon />,         label: 'Catégorie',        value: underSubject },
    { color: '#db2777', bg: '#fce7f3', icon: <InventoryIcon />,     label: 'Produit',          value: product },
    { color: '#0369a1', bg: '#e0f2fe', icon: <StoreIcon />,         label: 'Point de service', value: unit },
    { color: '#475569', bg: '#f1f5f9', icon: <BadgeIcon />,         label: 'Enregistré par',   value: created_by },
    { color: '#475569', bg: '#f1f5f9', icon: <CalendarTodayIcon />, label: 'Créé le',          value: creationDate },
  ].filter(r => r.value);

  return (
    // Même carte et même en-tête que « Informations client » et « Actions disponibles »
    <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4 bg-transparent border-0 cursor-pointer text-left"
      >
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-slate-100">
          <FolderSharedIcon style={{ fontSize: 17, color: '#64748b' }} />
        </div>
        <span className="flex-1 text-[13.5px] font-semibold text-slate-800">Détails du dossier</span>
        <span className="text-slate-400 text-[11px]">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div style={{ padding: '4px 14px 16px', borderTop: '1px solid #f1f5f9' }}>
          {rows.map((row, i) => (
            <div key={i} style={{ borderBottom: i < rows.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
              <Row {...row} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SidebarDetailsDossier;
