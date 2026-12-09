import React from "react";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

/* ── Vote card ──────────────────────────────────────────────── */
const VoteCard = ({ chat, user, isUserOpenSession, showConfirmChooseSolution,
  onVote, onChooseVote, onChooseVoteConfirm }) => {
  const votes = chat?.voteDto?.userVote ?? [];
  const pourCount = votes.filter(v => v.voteType === "POUR").length;
  const contreCount = votes.filter(v => v.voteType === "CONTRE").length;
  const total = pourCount + contreCount;
  const pourPct = total ? Math.round((pourCount / total) * 100) : 0;
  const contrePct = total ? Math.round((contreCount / total) * 100) : 0;
  const myVote = votes.find(v => v.author.id === user.id)?.voteType ?? "";
  const pourWins = pourCount > contreCount;
  let content = {};
  try { content = JSON.parse(chat.content); } catch (_) { content = { contenu: chat.content, commentaire: "" }; }

  return (
    <div style={{
      background: 'white', border: '1.5px solid #e0e7ff', borderRadius: 14,
      overflow: 'hidden', boxShadow: '0 2px 12px rgba(99,102,241,0.08)',
    }}>
      {/* Header vote */}
      <div style={{ background: 'var(--gpr-primary, #005081)', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <HowToVoteIcon style={{ color: 'white', fontSize: 18 }} />
        <span style={{ color: 'white', fontWeight: 700, fontSize: 13 }}>Proposition de vote</span>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>
          {chat.sender?.firstAndLastName}
        </span>
      </div>

      {/* Contenu */}
      <div style={{ padding: '12px 14px' }}>
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gpr-primary, #005081)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>Solution</div>
          <div style={{ fontSize: 13, color: '#1e293b', background: '#f8fafc', borderRadius: 8, padding: '8px 10px', borderLeft: '3px solid #6366f1' }}>
            {content.contenu}
          </div>
        </div>
        {content.commentaire && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>Commentaire</div>
            <div style={{ fontSize: 12, color: '#64748b', fontStyle: 'italic' }}>{content.commentaire}</div>
          </div>
        )}

        {/* Votes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
          {[{ label: 'POUR', val: 'POUR', pct: pourPct, count: pourCount, color: '#10b981' },
            { label: 'CONTRE', val: 'CONTRE', pct: contrePct, count: contreCount, color: '#ef4444' }].map(opt => (
            <div key={opt.val}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name={`vote-${chat.id}`}
                    value={opt.val}
                    checked={myVote === opt.val}
                    onChange={(e) => onVote(e, chat.id)}
                    style={{ accentColor: opt.color }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 600, color: opt.color }}>{opt.label}</span>
                </label>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>{opt.count} vote{opt.count > 1 ? 's' : ''} · {opt.pct}%</span>
              </div>
              <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${opt.pct}%`, background: opt.color, borderRadius: 3, transition: 'width 0.4s ease' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Utiliser solution */}
        {pourWins && isUserOpenSession && (
          <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
            {showConfirmChooseSolution ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: '#64748b' }}>Confirmer l'utilisation ?</span>
                <button onClick={onChooseVoteConfirm} style={btnSmall('#f1f5f9', '#64748b')}>Non</button>
                <button onClick={() => onChooseVote(chat.id)} style={btnSmall('#10b981', 'white')}>Oui</button>
              </div>
            ) : (
              <button onClick={onChooseVoteConfirm} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'linear-gradient(135deg,#10b981,#059669)',
                color: 'white', border: 'none', borderRadius: 8,
                padding: '7px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(16,185,129,0.25)',
              }}>
                <CheckCircleIcon style={{ fontSize: 15 }} />
                Utiliser comme solution
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const btnSmall = (bg, color) => ({
  background: bg, color, border: 'none', borderRadius: 6,
  padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer',
});

export default VoteCard;
