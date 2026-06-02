import React from 'react';
import { renderMarkdown } from './markdown';

export function UserMessage({ text }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      alignItems: 'flex-end',
      animation: 'fadeUp 0.25s ease both',
    }}>
      <span style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 10,
        letterSpacing: '0.1em',
        color: '#4a4a56',
        textTransform: 'uppercase',
        paddingRight: 4,
      }}>you</span>
      <div style={{
        background: '#18181c',
        border: '1px solid #222226',
        borderRadius: '14px 14px 4px 14px',
        padding: '12px 16px',
        fontSize: 14,
        lineHeight: 1.65,
        maxWidth: '82%',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        color: '#e6e6ea',
      }}>
        {text}
      </div>
    </div>
  );
}

export function BotMessage({ text }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      animation: 'fadeUp 0.25s ease both',
    }}>
      <span style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 10,
        letterSpacing: '0.1em',
        color: '#4a4a56',
        textTransform: 'uppercase',
        paddingLeft: 4,
      }}>placebot</span>
      <div style={{
        background: '#0e0e10',
        border: '1px solid #222226',
        borderRadius: '14px 14px 14px 4px',
        padding: '14px 16px',
        fontSize: 14,
        lineHeight: 1.65,
        color: '#e6e6ea',
        wordBreak: 'break-word',
      }}>
        {renderMarkdown(text)}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      animation: 'fadeIn 0.2s ease both',
    }}>
      <span style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 10,
        letterSpacing: '0.1em',
        color: '#4a4a56',
        textTransform: 'uppercase',
        paddingLeft: 4,
      }}>placebot</span>
      <div style={{
        background: '#0e0e10',
        border: '1px solid #222226',
        borderRadius: '14px 14px 14px 4px',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        width: 'fit-content',
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 5, height: 5,
            background: '#4a4a56',
            borderRadius: '50%',
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }} />
        ))}
      </div>
    </div>
  );
}
