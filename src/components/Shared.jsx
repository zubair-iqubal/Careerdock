// ============================================================
//  CareerDock — Shared / Reusable UI Components
// ============================================================

import { C } from "../data.js";

// ── Company Logo Badge ──
export const CompanyLogo = ({ company, size = 36 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 4,
      background: company.color + "22",
      border: `1px solid ${company.color}44`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: size * 0.44,
      fontFamily: "Syne, sans-serif",
      fontWeight: 700,
      color: company.color,
      flexShrink: 0,
    }}
  >
    {company.logo}
  </div>
);

// ── Animated Pulse Dot ──
export const PulseDot = ({ color }) => (
  <span
    style={{
      width: 6,
      height: 6,
      borderRadius: "50%",
      background: color,
      display: "inline-block",
      animation: "pulse 1.5s ease infinite",
    }}
  />
);

// ── Top Navigation Bar (post-login) ──
export const Navbar = ({ user, role, onLogout }) => (
  <nav className="nav">
    <div className="nav-brand">
      <div className="nav-logo">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="white" strokeWidth="2.5" strokeLinecap="round">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        </svg>
      </div>
      <span className="syne nav-title">CareerDock</span>
    </div>

    <div className="nav-right">
      <span className={`badge ${role === "student" ? "b-blue" : "b-gold"}`}>
        {role === "student" ? "👤 Student" : "🏛️ TPO Admin"}
      </span>
      <span className="nav-user">{user.name}</span>
      <button
        className="btn btn-ghost"
        style={{ fontSize: 12, padding: "6px 12px" }}
        onClick={onLogout}
      >
        Sign Out
      </button>
    </div>
  </nav>
);

// ── Progress Bar ──
export const ProgressBar = ({ value, total, color }) => (
  <div className="prog-track">
    <div
      className="prog-fill"
      style={{ width: `${(value / total) * 100}%`, background: color }}
    />
  </div>
);
