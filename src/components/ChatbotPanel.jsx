// ============================================================
//  Placement Chatbot (PlaceBot) — Student side
//  Adds on top of existing portal without changing prior flows.
// ============================================================

import { useEffect, useRef, useState } from "react";
import { C } from "../data.js";
import { chatWithBot, resetChatSession, chatbotBase } from "../api.js";

const SUGGESTIONS = [
  "How do I prep for Amazon SDE interviews?",
  "Give me a 2-week DSA revision plan.",
  "What CGPA do companies usually ask for?",
  "Share 5 HR questions with answers.",
  "What to highlight on my resume projects?",
  "How to avoid rejection after online assessment?",
];

function ChatBubble({ role, text }) {
  const isUser = role === "user";
  return (
    <div
      className="chat-bubble"
      style={{
        alignSelf: isUser ? "flex-end" : "flex-start",
        background: isUser ? C.surface : C.card,
        borderColor: isUser ? C.border : "rgba(59,130,246,0.25)",
        borderRadius: isUser ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
      }}
    >
      <div className="chat-meta">
        <span>{isUser ? "You" : "PlaceBot"}</span>
      </div>
      <div className="chat-text">{text}</div>
    </div>
  );
}

export default function ChatbotPanel({ user }) {
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const logRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTo({
        top: logRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, busy]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const send = async (text) => {
    const question = (text ?? input).trim();
    if (!question || busy) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setBusy(true);
    setError(null);

    try {
      const res = await chatWithBot(question, sessionId);
      setSessionId(res.session_id);
      setMessages((prev) => [...prev, { role: "bot", text: res.reply }]);
    } catch (err) {
      const msg = err?.message || "Unable to reach PlaceBot right now.";
      setError(msg);
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: `⚠️ ${msg}` },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (sessionId) {
      try {
        await resetChatSession(sessionId);
      } catch (_) {
        /* ignore */
      }
    }
    setMessages([]);
    setSessionId(null);
    setError(null);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      <div className="section-header">
        <div>
          <div className="section-title">Placement Chatbot</div>
          <div className="section-sub">
            Ask anything about drives, interviews, eligibility or resumes. Powered
            by PlaceBot (Gemini). Logged in as {user?.name}.
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span className="badge b-green">
            <span className="pulse-dot" /> Live
          </span>
          <button className="btn btn-ghost" onClick={handleReset}>
            New chat
          </button>
        </div>
      </div>

      <div className="card chatbot-shell">
        <div className="chatbot-log" ref={logRef}>
          {messages.length === 0 && !busy && (
            <div className="chat-empty">
              <div className="section-title" style={{ fontSize: 18 }}>
                Hi {user?.name?.split(" ")[0] || "there"} 👋
              </div>
              <p className="section-sub" style={{ maxWidth: 520 }}>
                I'm PlaceBot, your campus placement guide. Choose a prompt or start typing.
              </p>
              <div className="chat-chips">
                {SUGGESTIONS.map((chip) => (
                  <button key={chip} className="chip" onClick={() => send(chip)}>
                    {chip}
                  </button>
                ))}
              </div>
              <div className="chat-hint">
                Responses are generated using Google Gemini. Avoid sharing sensitive personal data.
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <ChatBubble key={i} role={m.role} text={m.text} />
          ))}

          {busy && (
            <div className="chat-typing">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
            </div>
          )}
        </div>

        <div className="chat-input">
          <textarea
            ref={inputRef}
            placeholder="Ask about placements..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            disabled={busy}
          />
          <button className="btn btn-primary" onClick={() => send()} disabled={busy}>
            {busy ? "Thinking..." : "Send"}
          </button>
        </div>

        {error && (
          <div className="chat-error">
            {error} (API: {chatbotBase})
          </div>
        )}
      </div>
    </div>
  );
}
