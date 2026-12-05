import React, { useEffect, useRef, useState } from 'react';

// Chips agences avec bouton +N (même comportement que CommGroupLine dans HistoriqueTimeline)
const AgenceChips = ({ agencesStats }) => {
  const [dropPos, setDropPos] = useState(null);
  const btnRef = useRef(null);
  const dropRef = useRef(null);
  const open = dropPos !== null;
  const first = agencesStats[0];
  const rest  = agencesStats.slice(1);

  const toggleDrop = () => {
    if (open) { setDropPos(null); return; }
    const rect = btnRef.current.getBoundingClientRect();
    const dropH = Math.min(rest.length * 30 + 8, 180);
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const goUp = spaceBelow < dropH + 12 && spaceAbove >= dropH + 12;
    setDropPos({
      right: window.innerWidth - rect.right,
      ...(goUp ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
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
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  if (!first) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
      <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20, fontWeight: 700, background: '#dbeafe', color: '#1d4ed8', whiteSpace: 'nowrap' }}>
        {first.agenceLabel}
      </span>
      {rest.length > 0 && (
        <>
          <button
            ref={btnRef}
            onClick={toggleDrop}
            style={{
              fontSize: 11, fontWeight: 700, cursor: 'pointer',
              padding: '3px 10px', borderRadius: 20,
              background: '#dbeafe', color: '#1d4ed8',
              border: '1px solid #bfdbfe', lineHeight: '18px',
            }}
          >
            +{rest.length}
          </button>
          {open && (
            <div ref={dropRef} style={{
              position: 'fixed',
              top: dropPos.top ?? 'auto',
              bottom: dropPos.bottom ?? 'auto',
              right: dropPos.right,
              zIndex: 9999,
              background: 'white', borderRadius: 10,
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
              minWidth: 150, maxHeight: 180, overflowY: 'auto',
              padding: '4px 0',
            }}>
              {rest.map((s, i) => (
                <div key={i} style={{
                  padding: '5px 12px',
                  borderBottom: i < rest.length - 1 ? '1px solid #f1f5f9' : 'none',
                  fontSize: 12, color: '#1d4ed8', fontWeight: 600,
                }}>
                  {s.agenceLabel}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AgenceChips;
