import React from 'react';

export default function Header({ onNew }) {
  return (
    <header style={{
      width: '100%',
      maxWidth: 720,
      padding: '26px 20px 0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      animation: 'fadeDown 0.45s ease both',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 8, height: 8,
          background: '#6ee7b7',
          borderRadius: '50%',
          animation: 'pulse 2.5s ease-in-out infinite',
        }} />
        <span style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 15,
          fontWeight: 500,
          letterSpacing: '0.05em',
          color: '#e6e6ea',
        }}>
          Place<span style={{ color: '#6ee7b7' }}>Bot</span>
        </span>
      </div>

      {/* New chat button */}
      <button
        onClick={onNew}
        style={{
          background: 'none',
          border: '1px solid #222226',
          color: '#4a4a56',
          fontFamily: "'DM Mono', monospace",
          fontSize: 11,
          letterSpacing: '0.08em',
          padding: '6px 12px',
          borderRadius: 6,
          cursor: 'pointer',
          transition: 'color 0.2s, border-color 0.2s',
        }}
        onMouseEnter={e => {
          e.target.style.color = '#e6e6ea';
          e.target.style.borderColor = '#4a4a56';
        }}
        onMouseLeave={e => {
          e.target.style.color = '#4a4a56';
          e.target.style.borderColor = '#222226';
        }}
      >
        NEW CHAT
      </button>
    </header>
  );
}
