// ============================================================
//  CareerDock — Student Portal
//  Tabs: Overview · Job Listings · My Applications · My Profile
//  Data now sourced from FastAPI backend.
// ============================================================

import { useEffect, useMemo, useState } from "react";
import { C } from "../data.js";
import {
  fetchJobs,
  fetchTimeline,
  fetchApplications,
  createApplication,
  updateStudentSeeking,
} from "../api.js";
import { CompanyLogo, Navbar, PulseDot } from "./Shared.jsx";
import ChatbotPanel from "./ChatbotPanel.jsx";

const NAV_ITEMS = [
  { id: "overview", icon: "⌁", label: "Overview" },
  { id: "jobs", icon: "⌂", label: "Job Listings" },
  { id: "applied", icon: "⌃", label: "My Applications" },
  { id: "chatbot", icon: "🤖", label: "Placement Chatbot" },
  { id: "profile", icon: "█", label: "My Profile" },
];

export default function StudentPortal({ user, onLogout }) {
  const [tab, setTab] = useState("overview");
  const [jobs, setJobs] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const appliedIds = useMemo(
    () => applications.map((a) => a.job.id),
    [applications]
  );

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [jobData, timelineData] = await Promise.all([
          fetchJobs(),
          fetchTimeline(),
        ]);
        if (!mounted) return;
        setJobs(jobData || []);
        setTimeline(timelineData || []);
        if (user?.id) {
          const apps = await fetchApplications(user.id);
          if (mounted) setApplications(apps || []);
        }
      } catch (e) {
        console.error("Failed to load data", e);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [user?.id]);

  const handleApply = async (jobId) => {
    try {
      const app = await createApplication({ student_id: user.id, job_id: jobId });
      setApplications((prev) => {
        if (prev.some((a) => a.job.id === jobId)) return prev;
        return [app, ...prev];
      });
    } catch (e) {
      console.error("Apply failed", e);
    }
  };

  return (
    <>
      <Navbar user={user} role="student" onLogout={onLogout} />

      <div style={{ display: "flex" }}>
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-profile">
            <div className="sidebar-avatar student">👤</div>
            <div className="sidebar-name">{user.name}</div>
            <div className="sidebar-sub">Reg: {user.reg_no || user.reg}</div>
            <div style={{ marginTop: 7 }}>
              <span className="badge b-blue">
                {user.branch} · {user.cgpa} CGPA
              </span>
            </div>
          </div>

          {NAV_ITEMS.map((n) => (
            <div
              key={n.id}
              className={`si ${tab === n.id ? "active" : ""}`}
              onClick={() => setTab(n.id)}
            >
              <span className="si-icon">{n.icon}</span>
              <span>{n.label}</span>
            </div>
          ))}

          <div className="sidebar-status">
            <div style={{ fontSize: 11, color: C.muted }}>Placement Status</div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: C.gold,
                marginTop: 3,
              }}
            >
              ⏳ Actively Seeking
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="content">
          {loading ? (
            <div className="card" style={{ padding: 32 }}>
              Loading dashboard…
            </div>
          ) : (
            <>
              {tab === "overview" && (
                <StudentOverview
                  user={user}
                  jobs={jobs}
                  timeline={timeline}
                  applications={applications}
                  setTab={setTab}
                />
              )}
              {tab === "jobs" && (
                <JobListings
                  user={user}
                  jobs={jobs}
                  appliedIds={appliedIds}
                  onApply={handleApply}
                />
              )}
              {tab === "applied" && (
                <MyApplications applications={applications} />
              )}
              {tab === "chatbot" && <ChatbotPanel user={user} />}
              {tab === "profile" && <MyProfile user={user} />}
            </>
          )}
        </main>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
function StudentOverview({ user, jobs, timeline, applications, setTab }) {
  const eligible = jobs.filter((j) => j.cgpa <= (user.cgpa || 0));

  const stats = [
    { label: "Your CGPA", value: user.cgpa, sub: "Academic record", color: C.accent },
    { label: "Eligible Jobs", value: eligible.length, sub: `of ${jobs.length} total`, color: C.green },
    { label: "Applied", value: applications.length, sub: "applications sent", color: C.gold },
    { label: "Shortlisted", value: applications.length > 0 ? 1 : 0, sub: "awaiting result", color: C.purple },
  ];

  return (
    <div style={{ animation: "fadeUp .5s ease" }}>
      <div className="section-header">
        <div>
          <div className="section-title">
            Good morning, {user.name.split(" ")[0]} 👋
          </div>
          <div className="section-sub">
            Placement Season 2024 is active. Stay on top of deadlines.
          </div>
        </div>
        <span className="badge b-blue">
          <PulseDot color={C.accent} /> Season Active
        </span>
      </div>

      <div className="stat-grid">
        {stats.map((s, i) => (
          <div key={i} className="card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>
              {s.value}
            </div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}
          >
            Upcoming Deadlines
          </div>
          {timeline.map((item, i) => (
            <div key={i} className="timeline-item">
              <div className="timeline-date">{item.date}</div>
              <div
                className="timeline-bar"
                style={{
                  background:
                    item.type === "success"
                      ? C.green
                      : item.type === "warning"
                      ? C.gold
                      : C.accent,
                }}
              />
              <div>
                <div className="timeline-company">{item.company}</div>
                <div className="timeline-action">{item.action}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <div className="syne" style={{ fontWeight: 700, fontSize: 14 }}>
              Eligible for You
            </div>
            <button
              className="btn btn-ghost"
              style={{ fontSize: 12, padding: "4px 10px" }}
              onClick={() => setTab("jobs")}
            >
              View all →
            </button>
          </div>
          {eligible.slice(0, 4).map((job) => (
            <div
              key={job.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 14,
              }}
            >
              <CompanyLogo company={job} size={34} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>
                  {job.company}
                </div>
                <div style={{ fontSize: 11, color: C.muted }}>
                  {job.role} · {job.package}
                </div>
              </div>
              <span
                className={`badge ${
                  job.type === "FTE" ? "b-blue" : "b-gold"
                }`}
              >
                {job.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
function JobListings({ user, jobs, appliedIds, onApply }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = jobs.filter(
    (j) =>
      (filter === "All" || j.type === filter) &&
      (j.company.toLowerCase().includes(search.toLowerCase()) ||
        j.role.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ animation: "fadeUp .5s ease" }}>
      <div className="section-header">
        <div>
          <div className="section-title">Job Listings</div>
        </div>
        <span style={{ fontSize: 12, color: C.muted }}>
          Your CGPA:{" "}
          <strong style={{ color: C.accent }}>{user.cgpa}</strong> — eligible for{" "}
          <strong style={{ color: C.green }}>
            {jobs.filter((j) => j.cgpa <= (user.cgpa || 0)).length}
          </strong>{" "}
          drives
        </span>
      </div>

      <div className="filter-bar">
        <input
          placeholder="Search companies or roles…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 260 }}
        />
        {["All", "FTE", "Internship"].map((f) => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="jobs-grid">
        {filtered.map((job) => {
          const eligible = job.cgpa <= (user.cgpa || 0);
          const applied = appliedIds.includes(job.id);

          return (
            <div
              key={job.id}
              style={{
                background: C.card,
                border: `1px solid ${applied ? C.green + "50" : C.border}`,
                borderRadius: 12,
                padding: 20,
                opacity: eligible ? 1 : 0.55,
                transition: "all .3s",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 14,
                }}
              >
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <CompanyLogo company={job} />
                  <div>
                    <div
                      className="syne"
                      style={{ fontWeight: 700, fontSize: 15 }}
                    >
                      {job.company}
                    </div>
                    <div style={{ fontSize: 12, color: C.muted }}>
                      {job.role}
                    </div>
                  </div>
                </div>
                <span
                  className={`badge ${
                    job.type === "FTE" ? "b-blue" : "b-gold"
                  }`}
                >
                  {job.type}
                </span>
              </div>

              <div style={{ display: "flex", gap: 18, marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 11, color: C.muted }}>Package</div>
                  <div
                    style={{ fontSize: 14, fontWeight: 600, color: C.green }}
                  >
                    {job.package}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: C.muted }}>Min CGPA</div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{job.cgpa}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: C.muted }}>Deadline</div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: C.gold,
                    }}
                  >
                    {job.deadline || "—"}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                {(job.skills || []).map((s) => (
                  <span key={s} className="tag">
                    {s}
                  </span>
                ))}
              </div>

              {!eligible ? (
                <div style={{ fontSize: 12, color: C.red }}>
                  ⚠ Requires {job.cgpa} CGPA — you have {user.cgpa}
                </div>
              ) : applied ? (
                <span className="badge b-green">✓ Applied · Under Review</span>
              ) : (
                <button
                  className="btn btn-primary"
                  style={{ fontSize: 13, padding: "8px 18px" }}
                  onClick={() => onApply(job.id)}
                >
                  Apply Now
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
function MyApplications({ applications }) {
  const applied = applications;

  return (
    <div style={{ animation: "fadeUp .5s ease" }}>
      <div className="section-title" style={{ marginBottom: 20 }}>
        My Applications
      </div>

      {applied.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>📭</div>
          <div
            className="syne"
            style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}
          >
            No applications yet
          </div>
          <p style={{ color: C.muted, fontSize: 13 }}>
            Head to Job Listings and apply to eligible drives.
          </p>
        </div>
      ) : (
        <>
          <div
            className="card"
            style={{ padding: 0, overflow: "hidden", marginBottom: 16 }}
          >
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Type</th>
                  <th>Applied On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {applied.map((app, i) => (
                  <tr key={app.id}>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: 10,
                          alignItems: "center",
                        }}
                      >
                        <CompanyLogo company={app.job} size={28} />
                        <span style={{ fontWeight: 500 }}>{app.job.company}</span>
                      </div>
                    </td>
                    <td style={{ color: C.muted }}>{app.job.role}</td>
                    <td>
                      <span
                        className={`badge ${
                          app.job.type === "FTE" ? "b-blue" : "b-gold"
                        }`}
                      >
                        {app.job.type}
                      </span>
                    </td>
                    <td style={{ color: C.muted, fontSize: 12 }}>
                      {new Date(app.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <span className="badge b-blue">⏳ {app.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="info-box success">
            <div className="info-box-title" style={{ color: C.green }}>
              💡 Tip
            </div>
            <div className="info-box-body">
              Watch your SRM email for shortlist announcements. Companies typically
              respond within 5–7 business days after the application deadline.
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
function MyProfile({ user }) {
  const [editing, setEditing] = useState(false);

  return (
    <div style={{ animation: "fadeUp .5s ease" }}>
      <div className="section-header">
        <div className="section-title">My Profile</div>
        <button className="btn btn-ghost" onClick={() => setEditing(!editing)}>
          {editing ? "Save Changes" : "Edit Profile"}
        </button>
      </div>

      <div className="profile-grid">
        <div className="card profile-sidebar-card">
          <div className="profile-avatar">👤</div>
          <div className="syne" style={{ fontWeight: 800, fontSize: 17 }}>
            {user.name}
          </div>
          <div
            style={{ fontSize: 12, color: C.muted, margin: "4px 0 12px" }}
          >
            Reg: {user.reg_no || user.reg}
          </div>
          <span className="badge b-green">Active Student</span>

          <div className="profile-meta">
            {[
              ["CGPA", user.cgpa],
              ["Branch", user.branch],
              ["Year", user.year],
              ["Batch", "2020–24"],
            ].map(([k, v]) => (
              <div key={k} className="profile-meta-row">
                <span className="profile-meta-key">{k}</span>
                <span className="profile-meta-value">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div
              className="syne"
              style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}
            >
              Personal Information
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              {[
                ["Full Name", user.name],
                ["Email", user.email],
                ["Phone", user.phone || "—"],
                ["City", user.city || "—"],
              ].map(([l, v]) => (
                <div key={l}>
                  <label>{l}</label>
                  <input defaultValue={v} disabled={!editing} />
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div
              className="syne"
              style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}
            >
              Skills
            </div>
            <div>
              {(user.skills || []).map((s) => (
                <span key={s} className="badge b-blue" style={{ margin: 3 }}>
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="card">
            <div
              className="syne"
              style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}
            >
              Job Preferences
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <label style={{ fontSize: 14, fontWeight: 500 }}>
                Actively Seeking Jobs:
              </label>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={user.seeking}
                  onChange={async (e) => {
                    try {
                      const updatedUser = await updateStudentSeeking(user.id, e.target.checked);
                      // Update the user in localStorage and trigger re-render
                      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
                      currentUser.seeking = updatedUser.seeking;
                      localStorage.setItem("user", JSON.stringify(currentUser));
                      // You might need to trigger a re-render or update the user prop
                      window.location.reload(); // Simple solution for now
                    } catch (error) {
                      alert("Failed to update seeking status: " + error.message);
                    }
                  }}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>
              {user.seeking 
                ? "Your profile is visible to companies and you're receiving job notifications." 
                : "Your profile is hidden from companies. You won't receive new job notifications."
              }
            </div>
          </div>

          <div className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <div className="syne" style={{ fontWeight: 700, fontSize: 14 }}>
                Resume
              </div>
              <button
                className="btn btn-ghost"
                style={{ fontSize: 12, padding: "5px 12px" }}
              >
                Upload New
              </button>
            </div>
            <div className="resume-box">
              <div className="resume-icon">📄</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>
                  {user.name.split(" ")[0]}_Resume_2024.pdf
                </div>
                <div style={{ fontSize: 11, color: C.muted }}>
                  Uploaded Feb 15, 2024 · 342 KB
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
