const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
const CHAT_BASE = import.meta.env.VITE_CHATBOT_URL || "http://localhost:8001";

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message =
      err.detail || err.message || (typeof err === "string" ? err : JSON.stringify(err)) ||
      `Request failed: ${res.status}`;
    throw new Error(message);
  }
  return res.json();
}

async function chatbotRequest(path, options = {}) {
  const url = `${CHAT_BASE}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message =
      err.detail || err.message || (typeof err === "string" ? err : JSON.stringify(err)) ||
      `Request failed: ${res.status}`;
    throw new Error(message);
  }
  return res.json();
}

// Auth
export const loginStudent = async (reg, password) => {
  const response = await request("/auth/login", { method: "POST", body: { role: "student", identifier: reg, password } });
  if (response) {
    localStorage.setItem("user", JSON.stringify(response));
  }
  return response;
};

export const loginTpo = async (email, password) => {
  const response = await request("/auth/login", { method: "POST", body: { role: "tpo", identifier: email, password } });
  if (response) {
    localStorage.setItem("user", JSON.stringify(response));
  }
  return response;
};

export const logout = () => {
  localStorage.removeItem("user");
};

// Users
export const createUser = (userData) =>
  request("/users", { method: "POST", body: userData });

export const fetchUsers = () => request("/users");

export const updateUser = (id, userData) =>
  request(`/users/${id}`, { method: "PUT", body: userData });

export const updateStudentSeeking = (id, seeking) =>
  request(`/users/${id}/seeking`, { method: "PUT", body: { seeking } });

export const deleteUser = (id) =>
  request(`/users/${id}`, { method: "DELETE" });

// Jobs
export const fetchJobs = () => request("/jobs");
export const createJob = (payload) => request("/jobs", { method: "POST", body: payload });
export const updateJob = (id, payload) => request(`/jobs/${id}`, { method: "PUT", body: payload });
export const deleteJob = (id) => request(`/jobs/${id}`, { method: "DELETE" });

// Applications
export const fetchApplications = (studentId) => request(`/applications?student_id=${studentId}`);
export const createApplication = (payload) => request("/applications", { method: "POST", body: payload });


// Students
export const fetchStudents = () => request("/users");

// Timeline + activity + analytics
export const fetchTimeline = () => request("/timeline");
export const fetchActivity = () => request("/activity");
export const fetchAnalytics = () => request("/analytics");

export const apiBase = API_BASE;
export const chatbotBase = CHAT_BASE;

// Chatbot
export const chatWithBot = (message, sessionId) =>
  chatbotRequest("/chat", {
    method: "POST",
    body: {
      message,
      ...(sessionId ? { session_id: sessionId } : {}),
    },
  });

export const resetChatSession = (sessionId) =>
  chatbotRequest(`/reset/${sessionId}`, { method: "DELETE" });
