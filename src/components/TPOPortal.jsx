// ============================================================
//  CareerDock — TPO Admin Portal
//  Tabs: Dashboard · Student Records · Company Drives · Analytics
//  Data served via FastAPI backend.
// ============================================================

import { useEffect, useState } from "react";
import { C } from "../data.js";
import {
  fetchJobs,
  fetchStudents,
  fetchAnalytics,
  fetchActivity,
  createJob,
  deleteJob,
  createUser,
  updateUser,
  deleteUser,
} from "../api.js";
import { CompanyLogo, Navbar, PulseDot, ProgressBar } from "./Shared.jsx";

const NAV_ITEMS = [
  { id: "overview", icon: "⌁", label: "Dashboard" },
  { id: "students", icon: "⌂", label: "Student Records" },
  { id: "companies", icon: "⌃", label: "Company Drives" },
  { id: "analytics", icon: "█", label: "Analytics" },
];

export default function TPOPortal({ user, onLogout }) {
  const [tab, setTab] = useState("overview");
  const [jobs, setJobs] = useState([]);
  const [students, setStudents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddStudentForm, setShowAddStudentForm] = useState(false);
  const [studentForm, setStudentForm] = useState({
    reg_no: "",
    password: "",
    name: "",
    cgpa: "",
    branch: "",
    year: "",
    email: "",
    phone: "",
    city: "",
    skills: "",
  });

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [jobData, studentData, analyticsData, activityData] = await Promise.all([
          fetchJobs(),
          fetchStudents(),
          fetchAnalytics(),
          fetchActivity(),
        ]);
        if (!mounted) return;
        setJobs(jobData || []);
        setStudents(studentData || []);
        setAnalytics(analyticsData);
        setActivity(activityData || []);
      } catch (e) {
        console.error("Failed to load admin data", e);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleCreateJob = async (payload) => {
    const created = await createJob(payload);
    setJobs((prev) => [...prev, created]);
  };

  const handleUpdateJob = async (id, payload) => {
    const updated = await updateJob(id, payload);
    setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
  };

  const handleRemoveJob = async (id) => {
    await deleteJob(id);
    setJobs((prev) => prev.filter((j) => j.id !== id));
  };

  return (
    <>
      <Navbar user={user} role="tpo" onLogout={onLogout} />

      <div style={{ display: "flex" }}>
        <aside className="sidebar">
          <div className="sidebar-profile">
            <div className="sidebar-avatar tpo">🏫</div>
            <div className="sidebar-name">{user.name}</div>
            <div className="sidebar-sub">{user.designation || "Placement Office"}</div>
            <div style={{ marginTop: 7 }}>
              <span className="badge b-gold">TPO Admin</span>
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
        </aside>

        <main className="content">
          {loading ? (
            <div className="card" style={{ padding: 32 }}>
              Loading admin dashboard…
            </div>
          ) : (
            <>
              {tab === "overview" && (
                <TPOOverview analytics={analytics} activity={activity} />
              )}
              {tab === "students" && (
                <TPOStudents
                  students={students}
                  showAddStudentForm={showAddStudentForm}
                  setShowAddStudentForm={setShowAddStudentForm}
                  studentForm={studentForm}
                  setStudentForm={setStudentForm}
                  onStudentAdded={() => {
                    // Reload students
                    fetchStudents().then(setStudents);
                  }}
                />
              )}
              {tab === "companies" && (
                <TPOCompanies
                  jobs={jobs}
                  students={students}
                  onCreate={handleCreateJob}
                  onUpdate={handleUpdateJob}
                  onRemove={handleRemoveJob}
                />
              )}
              {tab === "analytics" && analytics && (
                <TPOAnalytics analytics={analytics} />
              )}
            </>
          )}
        </main>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
function TPOOverview({ analytics, activity }) {
  const stats = analytics
    ? [
        { label: "Total Students", value: analytics.summary[0].value, sub: "Registered this year", color: C.accent },
        { label: "Already Placed", value: analytics.summary[1].value, sub: `${analytics.branchPlacement.length} branches`, color: C.green },
        { label: "Active Drives", value: analytics.months.length > 0 ? 6 : 0, sub: "Companies recruiting", color: C.gold },
        { label: "Avg Package", value: "₹14.2L", sub: "↑ 18% vs last year", color: C.purple },
      ]
    : [];

  return (
    <div style={{ animation: "fadeUp .5s ease" }}>
      <div className="section-header">
        <div>
          <div className="section-title">Placement Dashboard</div>
          <div className="section-sub">Academic Year 2023–24 · Season Active</div>
        </div>
        <span className="badge b-gold">
          <PulseDot color={C.gold} /> Admin Access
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
            Placement by Branch
          </div>
          {analytics?.branchPlacement.map(({ branch, pct }, i) => {
            const colors = [C.accent, C.green, C.gold, C.purple];
            return (
              <div key={branch} style={{ marginBottom: 14 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    marginBottom: 5,
                  }}
                >
                  <span>{branch}</span>
                  <span style={{ color: colors[i % colors.length], fontWeight: 600 }}>
                    {pct}%
                  </span>
                </div>
                <ProgressBar value={pct} total={100} color={colors[i % colors.length]} />
              </div>
            );
          })}
        </div>

        <div className="card">
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}
          >
            Recent Activity
          </div>
          {activity.map((a, i) => (
            <div key={i} className="activity-item">
              <div
                className="activity-dot"
                style={{ background: i % 2 === 0 ? C.green : C.accent }}
              />
              <div>
                <div className="activity-msg">{a.msg}</div>
                <div className="activity-time">{a.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
function TPOStudents({ students, showAddStudentForm, setShowAddStudentForm, studentForm, setStudentForm, onStudentAdded }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState({});

  const filtered = students.filter(
    (s) =>
      (filter === "All" || 
       (filter === "Placed" ? s.placed : filter === "Seeking" ? s.seeking : false)) &&
      (s.name.toLowerCase().includes(search.toLowerCase()) ||
        (s.reg_no || "").includes(search))
  );

  const handleAddStudent = async () => {
    try {
      await createUser({
        role: "student",
        reg_no: studentForm.reg_no,
        password: studentForm.password,
        name: studentForm.name,
        cgpa: parseFloat(studentForm.cgpa) || null,
        branch: studentForm.branch,
        year: studentForm.year,
        email: studentForm.email,
        phone: studentForm.phone,
        city: studentForm.city,
        skills: studentForm.skills.split(",").map(s => s.trim()).filter(s => s),
      });
      setStudentForm({
        reg_no: "",
        password: "",
        name: "",
        cgpa: "",
        branch: "",
        year: "",
        email: "",
        phone: "",
        city: "",
        skills: "",
      });
      setShowAddStudentForm(false);
      onStudentAdded();
    } catch (e) {
      alert("Failed to add student: " + e.message);
    }
  };

  const handleEditStudent = (student) => {
    setEditingStudent(student.id);
    setEditForm({
      reg_no: student.reg_no || "",
      password: student.password || "",
      name: student.name,
      cgpa: student.cgpa || "",
      branch: student.branch || "",
      year: student.year || "",
      email: student.email || "",
      phone: student.phone || "",
      city: student.city || "",
      skills: student.skills.join(", "),
      placed: student.placed,
      company: student.company || "",
      offer_type: student.offer_type || "",
    });
  };

  const handleSaveEdit = async () => {
    try {
      await updateUser(editingStudent, {
        role: "student",
        reg_no: editForm.reg_no,
        password: editForm.password || undefined,
        name: editForm.name,
        cgpa: parseFloat(editForm.cgpa) || null,
        branch: editForm.branch,
        year: editForm.year,
        email: editForm.email,
        phone: editForm.phone,
        city: editForm.city,
        skills: editForm.skills.split(",").map(s => s.trim()).filter(s => s),
        placed: editForm.placed,
        company: editForm.company || null,
        offer_type: editForm.offer_type || null,
      });
      setEditingStudent(null);
      onStudentAdded();
    } catch (e) {
      alert("Failed to update student: " + e.message);
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!confirm("Are you sure you want to delete this student?")) return;
    try {
      await deleteUser(id);
      onStudentAdded();
    } catch (e) {
      alert("Failed to delete student: " + e.message);
    }
  };

  return (
    <div style={{ animation: "fadeUp .5s ease" }}>
      <div className="section-header">
        <div className="section-title">Student Records</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-ghost" style={{ fontSize: 12 }}>
            Export CSV
          </button>
          <button
            className="btn btn-primary"
            style={{ fontSize: 12 }}
            onClick={() => setShowAddStudentForm(!showAddStudentForm)}
          >
            {showAddStudentForm ? "Cancel" : "+ Add Student"}
          </button>
        </div>
      </div>

      {showAddStudentForm && (
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.accent}40`,
            borderRadius: 12,
            padding: 24,
            marginBottom: 24,
            animation: "fadeUp .3s ease",
          }}
        >
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}
          >
            Add New Student
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 14,
            }}
          >
            <input
              placeholder="Registration No"
              value={studentForm.reg_no}
              onChange={(e) => setStudentForm({ ...studentForm, reg_no: e.target.value })}
            />
            <input
              placeholder="Password"
              type="text"
              value={studentForm.password}
              onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
            />
            <input
              placeholder="Name"
              value={studentForm.name}
              onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
            />
            <input
              placeholder="CGPA"
              type="number"
              value={studentForm.cgpa}
              onChange={(e) => setStudentForm({ ...studentForm, cgpa: e.target.value })}
            />
            <input
              placeholder="Branch"
              value={studentForm.branch}
              onChange={(e) => setStudentForm({ ...studentForm, branch: e.target.value })}
            />
            <input
              placeholder="Year"
              value={studentForm.year}
              onChange={(e) => setStudentForm({ ...studentForm, year: e.target.value })}
            />
            <input
              placeholder="Email"
              type="email"
              value={studentForm.email}
              onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
            />
            <input
              placeholder="Phone"
              value={studentForm.phone}
              onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
            />
            <input
              placeholder="City"
              value={studentForm.city}
              onChange={(e) => setStudentForm({ ...studentForm, city: e.target.value })}
            />
          </div>
          <textarea
            placeholder="Skills (comma separated)"
            value={studentForm.skills}
            onChange={(e) => setStudentForm({ ...studentForm, skills: e.target.value })}
            style={{ width: "100%", marginTop: 14, minHeight: 60 }}
          />
          <button
            className="btn btn-primary"
            style={{ marginTop: 16 }}
            onClick={handleAddStudent}
          >
            Add Student
          </button>
        </div>
      )}

      {editingStudent && (
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.accent}40`,
            borderRadius: 12,
            padding: 24,
            marginBottom: 24,
            animation: "fadeUp .3s ease",
          }}
        >
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}
          >
            Edit Student
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 14,
            }}
          >
            <input
              placeholder="Registration No"
              value={editForm.reg_no}
              onChange={(e) => setEditForm({ ...editForm, reg_no: e.target.value })}
            />
            <input
              placeholder="Password"
              type="text"
              value={editForm.password}
              onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
            />
            <input
              placeholder="Name"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            />
            <input
              placeholder="CGPA"
              type="number"
              value={editForm.cgpa}
              onChange={(e) => setEditForm({ ...editForm, cgpa: e.target.value })}
            />
            <input
              placeholder="Branch"
              value={editForm.branch}
              onChange={(e) => setEditForm({ ...editForm, branch: e.target.value })}
            />
            <input
              placeholder="Year"
              value={editForm.year}
              onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
            />
            <input
              placeholder="Email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
            />
            <input
              placeholder="Phone"
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
            />
            <input
              placeholder="City"
              value={editForm.city}
              onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
            />
          </div>
          <textarea
            placeholder="Skills (comma separated)"
            value={editForm.skills}
            onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
            style={{ width: "100%", marginTop: 14, minHeight: 60 }}
          />
          <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 12, fontWeight: 500 }}>
                Placed Status
              </label>
              <select
                value={editForm.placed ? "true" : "false"}
                onChange={(e) => setEditForm({ ...editForm, placed: e.target.value === "true" })}
                style={{ width: "100%", padding: "8px", borderRadius: 6, border: `1px solid ${C.accent}40` }}
              >
                <option value="false">Not Placed</option>
                <option value="true">Placed</option>
              </select>
            </div>
            {editForm.placed && (
              <>
                <input
                  placeholder="Company Name"
                  value={editForm.company}
                  onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
                />
                <input
                  placeholder="Offer Type (FTE/Internship)"
                  value={editForm.offer_type}
                  onChange={(e) => setEditForm({ ...editForm, offer_type: e.target.value })}
                />
              </>
            )}
          </div>
          <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
            <button
              className="btn btn-primary"
              onClick={handleSaveEdit}
            >
              Save Changes
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => setEditingStudent(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="filter-bar">
        <input
          placeholder="Search by name or reg. no…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 280 }}
        />
        {["All", "Placed", "Seeking"].map((f) => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Reg. No.</th>
              <th>Branch</th>
              <th>CGPA</th>
              <th>Status</th>
              <th>Company</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 500 }}>{s.name}</td>
                <td style={{ color: C.muted, fontSize: 12 }}>
                  {s.reg_no || "—"}
                </td>
                <td>
                  <span className="badge b-blue">{s.branch}</span>
                </td>
                <td>
                  <span
                    style={{
                      color: s.cgpa >= 8 ? C.green : s.cgpa >= 7 ? C.gold : C.red,
                      fontWeight: 600,
                    }}
                  >
                    {s.cgpa}
                  </span>
                </td>
                <td>
                  <span className={`badge ${s.placed ? "b-green" : s.seeking ? "b-blue" : "b-gray"}`}>
                    {s.placed ? "✓ Placed" : s.seeking ? "⏳ Seeking" : "⏸ Not Seeking"}
                  </span>
                </td>
                <td style={{ color: C.muted, fontSize: 13 }}>
                  {s.company || "—"}
                </td>
                <td>
                  <button
                    className="btn btn-ghost"
                    style={{ fontSize: 11, padding: "4px 10px" }}
                    onClick={() => handleEditStudent(s)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-ghost"
                    style={{ fontSize: 11, padding: "4px 10px", color: C.red }}
                    onClick={() => handleDeleteStudent(s.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 10, fontSize: 12, color: C.muted }}>
        Showing {filtered.length} of {students.length} students
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
const DRIVE_COLORS = ["#6366f1", "#14b8a6", "#f43f5e", "#8b5cf6", "#0ea5e9", "#ec4899"];
const EMPTY_FORM = {
  company: "",
  role: "",
  package: "",
  cgpa: "",
  type: "FTE",
  deadline: "",
  skills: "",
};

function TPOCompanies({ jobs, students, onCreate, onRemove, onUpdate }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingJob, setEditingJob] = useState(null);

  const addDrive = async () => {
    if (!form.company || !form.role) return;
    const payload = {
      ...form,
      cgpa: Number(form.cgpa || 0),
      skills: form.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      color: DRIVE_COLORS[jobs.length % DRIVE_COLORS.length],
    };
    await onCreate(payload);
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  const editDrive = (job) => {
    setEditingJob(job.id);
    setForm({
      company: job.company,
      role: job.role,
      package: job.package,
      type: job.type,
      cgpa: job.cgpa,
      deadline: job.deadline || "",
      skills: job.skills.join(", "),
    });
    setShowForm(true);
  };

  const saveEdit = async () => {
    if (!form.company || !form.role) return;
    const payload = {
      ...form,
      cgpa: Number(form.cgpa || 0),
      skills: form.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    await onUpdate(editingJob, payload);
    setForm(EMPTY_FORM);
    setShowForm(false);
    setEditingJob(null);
  };

  const cancelEdit = () => {
    setForm(EMPTY_FORM);
    setShowForm(false);
    setEditingJob(null);
  };

  const removeDrive = async (id) => {
    await onRemove(id);
  };

  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  return (
    <div style={{ animation: "fadeUp .5s ease" }}>
      <div className="section-header">
        <div className="section-title">Company Drives</div>
        <button
          className="btn btn-primary"
          style={{ fontSize: 13 }}
          onClick={editingJob ? cancelEdit : () => setShowForm(!showForm)}
        >
          {editingJob ? "Cancel Edit" : showForm ? "Cancel" : "+ Add Drive"}
        </button>
      </div>

      {showForm && (
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.accent}40`,
            borderRadius: 12,
            padding: 24,
            marginBottom: 24,
            animation: "fadeUp .3s ease",
          }}
        >
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}
          >
            {editingJob ? "Edit Drive" : "Create New Drive"}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 14,
            }}
          >
            <div>
              <label>Company Name</label>
              <input placeholder="e.g. Infosys" {...field("company")} />
            </div>
            <div>
              <label>Role</label>
              <input placeholder="e.g. Systems Engineer" {...field("role")} />
            </div>
            <div>
              <label>Package</label>
              <input placeholder="e.g. ₹8 LPA" {...field("package")} />
            </div>
            <div>
              <label>Min CGPA</label>
              <input type="number" placeholder="7.0" step="0.1" {...field("cgpa")} />
            </div>
            <div>
              <label>Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option>FTE</option>
                <option>Internship</option>
              </select>
            </div>
            <div>
              <label>Deadline</label>
              <input type="date" {...field("deadline")} />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label>Required Skills (comma separated)</label>
            <input placeholder="Java, SQL, Spring Boot" {...field("skills")} />
          </div>
          <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
            <button className="btn btn-primary" onClick={editingJob ? saveEdit : addDrive}>
              {editingJob ? "Save Changes" : "Create Drive"}
            </button>
            <button className="btn btn-ghost" onClick={editingJob ? cancelEdit : () => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="jobs-grid">
        {jobs.map((job) => (
          <div key={job.id} className="card">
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
                  <div className="syne" style={{ fontWeight: 700, fontSize: 15 }}>
                    {job.company}
                  </div>
                  <div style={{ fontSize: 12, color: C.muted }}>{job.role}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
                <span
                  className={`badge ${
                    job.type === "FTE" ? "b-blue" : "b-gold"
                  }`}
                >
                  {job.type}
                </span>
                <button className="btn btn-ghost" style={{ fontSize: 11, padding: "2px 6px" }} onClick={() => editDrive(job)}>
                  ✏️
                </button>
                <button className="btn-danger btn" onClick={() => removeDrive(job.id)}>
                  ✕
                </button>
              </div>
            </div>

            <div style={{ display: "flex", gap: 18, marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 11, color: C.muted }}>Package</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.green }}>
                  {job.package}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: C.muted }}>Min CGPA</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{job.cgpa}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: C.muted }}>Deadline</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.gold }}>
                  {job.deadline || "—"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: C.muted }}>Eligible</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>
                  {
                    students.filter(
                      (s) => (s.cgpa || 0) >= parseFloat(job.cgpa || 0)
                    ).length
                  }
                </div>
              </div>
            </div>

            <div>
              {(job.skills || []).map((s) => (
                <span key={s} className="tag">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
function TPOAnalytics({ analytics }) {
  const { months, offers, summary, packages, topCompanies, branchPlacement } =
    analytics;
  const max = Math.max(...offers, 1);

  const pkgColors = [C.muted, C.accent, C.green, C.gold, C.purple];
  const sumColors = [C.accent, C.green, C.gold, C.muted];

  return (
    <div style={{ animation: "fadeUp .5s ease" }}>
      <div className="section-header">
        <div className="section-title">Analytics</div>
        <span className="badge b-blue">FY 2023–24</span>
      </div>

      <div className="grid-2">
        <div className="card">
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}
          >
            Offers Over Season
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 20 }}>
            Cumulative placements per month
          </div>
          <div className="bar-chart">
            {offers.map((v, i) => (
              <div key={i} className="bar-col">
                <div className="bar-val">{v}</div>
                <div
                  className="bar-fill"
                  style={{
                    height: `${(v / max) * 120}px`,
                    background: `linear-gradient(to top, ${C.accent}, ${C.accent}80)`,
                  }}
                />
                <div className="bar-lbl">{months[i]}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 18 }}
          >
            Placement Summary
          </div>
          {summary.map(({ label, value, total }, i) => (
            <div key={label} style={{ marginBottom: 14 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 13,
                  marginBottom: 5,
                }}
              >
                <span>{label}</span>
                <span style={{ color: sumColors[i], fontWeight: 600 }}>
                  {value}
                </span>
              </div>
              <ProgressBar value={value} total={total} color={sumColors[i]} />
            </div>
          ))}
        </div>

        <div className="card grid-2-full">
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 18 }}
          >
            Package Distribution
          </div>
          <div className="pkg-grid">
            {packages.map(({ range, count }, i) => (
              <div key={range} className="pkg-card">
                <div className="pkg-count" style={{ color: pkgColors[i] }}>
                  {count}
                </div>
                <div className="pkg-range">{range}</div>
                <div className="pkg-label">students</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card grid-2-full">
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}
          >
            Top Recruiting Companies
          </div>
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Offers Made</th>
                <th>Avg Package</th>
                <th>Type</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {topCompanies.map(({ company, offers, pkg, type, trend }) => (
                <tr key={company}>
                  <td style={{ fontWeight: 500 }}>{company}</td>
                  <td>
                    <span className="badge b-green">{offers}</span>
                  </td>
                  <td style={{ color: C.green, fontWeight: 600 }}>{pkg}</td>
                  <td>
                    <span className="badge b-blue">{type}</span>
                  </td>
                  <td
                    style={{
                      color: trend === "↑" ? C.green : C.muted,
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    {trend}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card grid-2-full">
          <div
            className="syne"
            style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}
          >
            Branch Placement Share
          </div>
          <table>
            <thead>
              <tr>
                <th>Branch</th>
                <th>Placement %</th>
              </tr>
            </thead>
            <tbody>
              {branchPlacement.map((b) => (
                <tr key={b.branch}>
                  <td>{b.branch}</td>
                  <td>
                    <span className="badge b-blue">{b.pct}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
