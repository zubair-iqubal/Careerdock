import React, { useRef, useEffect } from 'react';

export default function InputBar({ onSend, disabled }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, [disabled]);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const submit = () => {
    const val = textareaRef.current?.value.trim();
    if (!val || disabled) return;
    onSend(val);
    textareaRef.current.value = '';
    textareaRef.current.style.height = 'auto';
  };

  return (
    <footer style={{
      width: '100%',
      maxWidth: 720,
      padding: '12px 20px 28px',
      animation: 'fadeUp 0.45s ease both 0.1s',
      animationFillMode: 'both',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 10,
        background: '#111113',
        border: '1px solid #222226',
        borderRadius: 14,
        padding: '10px 10px 10px 16px',
        transition: 'border-color 0.2s',
      }}
        onFocus={e => e.currentTarget.style.borderColor = '#4a4a56'}
        onBlur={e => e.currentTarget.style.borderColor = '#222226'}
      >
        <textarea
          ref={textareaRef}
          rows={1}
          placeholder="Ask about placements…"
          onKeyDown={handleKey}
          onInput={autoResize}
          disabled={disabled}
          style={{
            flex: 1,
            background: 'none',
            border: 'none',
            outline: 'none',
            color: '#e6e6ea',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 14,
            fontWeight: 300,
            resize: 'none',
            maxHeight: 160,
            lineHeight: 1.5,
            padding: '4px 0',
            caretColor: '#6ee7b7',
          }}
        />
        <button
          onClick={submit}
          disabled={disabled}
          title="Send"
          style={{
            width: 34, height: 34,
            background: disabled ? '#222226' : '#6ee7b7',
            border: 'none',
            borderRadius: 8,
            cursor: disabled ? 'default' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'background 0.2s, transform 0.15s, opacity 0.2s',
          }}
          onMouseEnter={e => { if (!disabled) e.currentTarget.style.opacity = '0.85'; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
        >
          {disabled ? (
            <div style={{
              width: 14, height: 14,
              border: '2px solid #4a4a56',
              borderTopColor: '#9090a0',
              borderRadius: '50%',
              animation: 'spin 0.7s linear infinite',
            }} />
          ) : (
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M1 7.5h13M7.5 1l6.5 6.5-6.5 6.5"
                stroke="#0a0a0b" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </div>

      <p style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 10,
        color: '#4a4a56',
        textAlign: 'center',
        marginTop: 10,
        letterSpacing: '0.05em',
      }}>
        shift+enter for new line · enter to send
      </p>
    </footer>
  );
}
