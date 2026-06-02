const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export async function sendChat(message, sessionId) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      ...(sessionId && { session_id: sessionId }),
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json(); // { session_id, reply, history }
}

export async function resetSession(sessionId) {
  const res = await fetch(`${API_BASE}/reset/${sessionId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
