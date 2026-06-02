import React from 'react';

const CHIPS = [
  'Eligibility criteria',
  'Top recruiters 2024',
  'Resume tips',
  'DSA interview questions',
  'How to prepare for HR round',
  'Average package by branch',
];

export default function EmptyState({ onChip }) {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
      animation: 'fadeUp 0.5s ease both 0.15s',
      animationFillMode: 'both',
      opacity: 0,
    }}>
      <h2 style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 22,
        fontWeight: 400,
        color: '#e6e6ea',
      }}>
        Ask me anything.
      </h2>

      <p style={{
        fontSize: 14,
        color: '#4a4a56',
        textAlign: 'center',
        maxWidth: 340,
        lineHeight: 1.65,
      }}>
        I'm your campus placement assistant — companies, interviews, resumes, eligibility, and more.
      </p>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        justifyContent: 'center',
        marginTop: 8,
      }}>
        {CHIPS.map(chip => (
          <Chip key={chip} label={chip} onClick={() => onChip(chip)} />
        ))}
      </div>
    </div>
  );
}

function Chip({ label, onClick }) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        border: `1px solid ${hovered ? '#6ee7b7' : '#222226'}`,
        background: hovered ? 'rgba(110,231,183,0.06)' : '#111113',
        color: hovered ? '#6ee7b7' : '#4a4a56',
        fontSize: 12,
        fontFamily: "'DM Mono', monospace",
        padding: '7px 14px',
        borderRadius: 100,
        cursor: 'pointer',
        transition: 'color 0.2s, border-color 0.2s, background 0.2s',
      }}
    >
      {label}
    </button>
  );
}
