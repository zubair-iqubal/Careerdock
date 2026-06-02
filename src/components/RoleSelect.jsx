// ============================================================
//  CareerDock — Screen: Role Selection
//  First screen the user sees. Pick Student or TPO.
// ============================================================

import { useState } from "react";
import { C } from "../data.js";
import { PulseDot } from "./Shared.jsx";

export default function RoleSelect({ onSelect }) {
  const [chosen, setChosen] = useState(null);

  return (
    <div
      className="hero-grid"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
      }}
    >
      {/* ── Brand ── */}
      <div className="fade-up" style={{ textAlign: "center", marginBottom: 52 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              width: 44, height: 44,
              background: C.accent,
              borderRadius: 11,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 0 24px ${C.accentGlow}`,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
            </svg>
          </div>
          <span className="syne" style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-.02em" }}>
            CareerDock
          </span>
        </div>

        <h1
          className="syne"
          style={{
            fontSize: "clamp(28px, 4vw, 42px)",
            fontWeight: 800,
            letterSpacing: "-.03em",
            marginBottom: 10,
          }}
        >
          Welcome to{" "}
          <span
            style={{
              backgroundImage: `linear-gradient(135deg, ${C.accent}, ${C.purple})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            CareerDock
          </span>
        </h1>

        <p style={{ color: C.muted, fontSize: 15, fontWeight: 300 }}>
          Smart Placement Management · SRM University, Delhi-NCR
        </p>
      </div>

      {/* ── Role Label ── */}
      <p
        style={{
          fontSize: 12,
          color: C.muted,
          letterSpacing: ".08em",
          textTransform: "uppercase",
          marginBottom: 22,
        }}
      >
        I am a —
      </p>

      {/* ── Role Cards ── */}
      <div
        style={{
          display: "flex",
          gap: 20,
          marginBottom: 32,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {/* Student Card */}
        <div
          className={`role-card fade-up ${chosen === "student" ? "sel-student" : ""}`}
          style={{ animationDelay: ".05s" }}
          onClick={() => setChosen("student")}
        >
          <div className="role-card-emoji">👤</div>
          <div className="role-card-title">Student</div>
          <p className="role-card-desc">
            Browse job listings, apply to drives, track applications &amp; manage your
            placement profile
          </p>
          {chosen === "student" && (
            <div style={{ marginTop: 14 }}>
              <span className="badge b-blue">
                <PulseDot color={C.accent} /> Selected
              </span>
            </div>
          )}
        </div>

        {/* TPO Card */}
        <div
          className={`role-card fade-up ${chosen === "tpo" ? "sel-tpo" : ""}`}
          style={{ animationDelay: ".1s" }}
          onClick={() => setChosen("tpo")}
        >
          <div className="role-card-emoji">🏛️</div>
          <div className="role-card-title">TPO Admin</div>
          <p className="role-card-desc">
            Manage companies, verify eligibility, maintain student records &amp; view
            placement analytics
          </p>
          {chosen === "tpo" && (
            <div style={{ marginTop: 14 }}>
              <span className="badge b-gold">
                <PulseDot color={C.gold} /> Selected
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Continue Button ── */}
      <button
        className={`btn fade-up ${chosen === "tpo" ? "btn-gold" : "btn-primary"}`}
        style={{
          animationDelay: ".15s",
          padding: "13px 40px",
          fontSize: 15,
          opacity: chosen ? 1 : 0.35,
          cursor: chosen ? "pointer" : "not-allowed",
        }}
        onClick={() => chosen && onSelect(chosen)}
      >
        Continue →
      </button>

      {/* ── Demo Credentials hint ── */}
      <div
        className="fade-up"
        style={{
          marginTop: 28,
          padding: "14px 20px",
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: 10,
          fontSize: 12,
          color: C.muted,
          animationDelay: ".2s",
          textAlign: "center",
        }}
      >
        Demo — Student:{" "}
        <code>11022210035</code> / <code>student123</code>
        &nbsp;&nbsp;·&nbsp;&nbsp;
        TPO: <code>tpo@srm.edu</code> / <code>tpo123</code>
      </div>
    </div>
  );
}
