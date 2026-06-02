// ============================================================
//  CareerDock — Login Screens (Student + TPO)
// ============================================================

import { useState } from "react";
import { C } from "../data.js";
import { loginStudent, loginTpo } from "../api.js";

// ── Shared inner form layout ──
function LoginShell({ role, onBack, children }) {
  const isTPO = role === "tpo";
  return (
    <div
      className="hero-grid"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
      }}
    >
      <div className={`login-box fade-up ${isTPO ? "tpo" : ""}`}>
        <button
          className="btn btn-ghost"
          style={{ marginBottom: 22, fontSize: 12, padding: "5px 10px" }}
          onClick={onBack}
        >
          ← Change Role
        </button>
        {children}
      </div>
    </div>
  );
}

// ============================================================
//  STUDENT LOGIN
// ============================================================
export function StudentLogin({ onLogin, onBack }) {
  const [reg, setReg] = useState("");
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setErr("");
    setBusy(true);
    try {
      const user = await loginStudent(reg.trim(), pwd);
      onLogin(user);
    } catch (e) {
      setErr(e.message || "Login failed");
      setBusy(false);
    }
  };

  const handleKey = (e) => e.key === "Enter" && submit();

  return (
    <LoginShell role="student" onBack={onBack}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div className="login-avatar student">👤</div>
        <div className="login-title">Student Login</div>
        <div className="login-sub">Use your SRM Registration Number to sign in</div>
      </div>

      {/* Error */}
      {err && <div className="err-box">⚠ {err}</div>}

      {/* Fields */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <label>Registration Number</label>
          <input
            placeholder="e.g. 11022210035"
            value={reg}
            onChange={(e) => setReg(e.target.value)}
            onKeyDown={handleKey}
          />
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••••"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            onKeyDown={handleKey}
          />
        </div>
        <button
          className="btn btn-primary"
          style={{ width: "100%", marginTop: 6, padding: "13px", fontSize: 15 }}
          onClick={submit}
          disabled={busy}
        >
          {busy ? "Verifying…" : "Sign In →"}
        </button>
      </div>

      {/* Demo box */}
      <div className="demo-box">
        <div className="demo-label">Demo Credentials</div>
        <div>
          Reg: <code>11022210035</code> &nbsp;·&nbsp; Pass: <code>student123</code>
        </div>
      </div>
    </LoginShell>
  );
}

// ============================================================
//  TPO LOGIN
// ============================================================
export function TPOLogin({ onLogin, onBack }) {
  const [email, setEmail] = useState("");
  const [pwd, setPwd]     = useState("");
  const [err, setErr]     = useState("");
  const [busy, setBusy]   = useState(false);

  const submit = async () => {
    setErr("");
    setBusy(true);
    try {
      const user = await loginTpo(email.trim(), pwd);
      onLogin(user);
    } catch (e) {
      setErr(e.message || "Login failed");
      setBusy(false);
    }
  };

  const handleKey = (e) => e.key === "Enter" && submit();

  return (
    <LoginShell role="tpo" onBack={onBack}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div className="login-avatar tpo">🏛️</div>
        <div className="login-title">TPO Admin Login</div>
        <div className="login-sub">Training &amp; Placement Officer portal access</div>
      </div>

      {/* Error */}
      {err && <div className="err-box">⚠ {err}</div>}

      {/* Fields */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <label>Official Email</label>
          <input
            type="email"
            placeholder="e.g. tpo@srm.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKey}
          />
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••••"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            onKeyDown={handleKey}
          />
        </div>
        <button
          className="btn btn-gold"
          style={{ width: "100%", marginTop: 6, padding: "13px", fontSize: 15 }}
          onClick={submit}
          disabled={busy}
        >
          {busy ? "Verifying…" : "Sign In →"}
        </button>
      </div>

      {/* Demo box */}
      <div className="demo-box">
        <div className="demo-label">Demo Credentials</div>
        <div>
          Email: <code>tpo@srm.edu</code> &nbsp;·&nbsp; Pass: <code>tpo123</code>
        </div>
      </div>
    </LoginShell>
  );
}
