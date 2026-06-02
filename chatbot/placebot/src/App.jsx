import React, { useState, useRef, useEffect } from 'react';
import Header from './Header';
import EmptyState from './EmptyState';
import { UserMessage, BotMessage, TypingIndicator } from './Message';
import InputBar from './InputBar';
import { sendChat, resetSession } from './api';

export default function App() {
  const [messages, setMessages] = useState([]); // { role: 'user'|'bot', text: string }
  const [sessionId, setSessionId] = useState(null);
  const [busy, setBusy] = useState(false);
  const chatRef = useRef(null);

  const scrollBottom = () => {
    setTimeout(() => {
      chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
    }, 50);
  };

  useEffect(scrollBottom, [messages, busy]);

  const handleSend = async (text) => {
    if (busy) return;
    setBusy(true);
    setMessages(prev => [...prev, { role: 'user', text }]);

    try {
      const data = await sendChat(text, sessionId);
      setSessionId(data.session_id);
      setMessages(prev => [...prev, { role: 'bot', text: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'bot',
        text: `⚠ Couldn't reach PlaceBot. Make sure the backend is running.\n\n\`${err.message}\``,
      }]);
    }

    setBusy(false);
  };

  const handleNew = async () => {
    if (sessionId) {
      try { await resetSession(sessionId); } catch (_) {}
    }
    setMessages([]);
    setSessionId(null);
    setBusy(false);
  };

  const isEmpty = messages.length === 0 && !busy;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      height: '100%',
      minHeight: '100vh',
    }}>
      <Header onNew={handleNew} />

      {/* Chat area */}
      <div
        ref={chatRef}
        style={{
          width: '100%',
          maxWidth: 720,
          flex: 1,
          overflowY: 'auto',
          padding: '32px 20px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {isEmpty && (
          <EmptyState onChip={handleSend} />
        )}

        {messages.map((msg, i) =>
          msg.role === 'user'
            ? <UserMessage key={i} text={msg.text} />
            : <BotMessage key={i} text={msg.text} />
        )}

        {busy && <TypingIndicator />}
      </div>

      <InputBar onSend={handleSend} disabled={busy} />
    </div>
  );
}
