// ============================================================
//  CareerDock — Root App Component
//  Auth state machine:
//    "select"        → Role selection screen
//    "login-student" → Student login form
//    "login-tpo"     → TPO login form
//    "app-student"   → Student portal (role-locked)
//    "app-tpo"       → TPO portal (role-locked)
// ============================================================

import { useState } from "react";
import RoleSelect                       from "./components/RoleSelect.jsx";
import { StudentLogin, TPOLogin }       from "./components/LoginScreens.jsx";
import StudentPortal                    from "./components/StudentPortal.jsx";
import TPOPortal                        from "./components/TPOPortal.jsx";

export default function App() {
  const [phase, setPhase] = useState("select");
  const [user,  setUser]  = useState(null);

  const handleRoleSelect = (role) => {
    setPhase(`login-${role}`);
  };

  const handleLogin = (role, u) => {
    setUser(u);
    setPhase(`app-${role}`);
  };

  const handleLogout = () => {
    setUser(null);
    setPhase("select");
  };

  return (
    <>
      {phase === "select" && (
        <RoleSelect onSelect={handleRoleSelect} />
      )}

      {phase === "login-student" && (
        <StudentLogin
          onLogin={(u) => handleLogin("student", u)}
          onBack={() => setPhase("select")}
        />
      )}

      {phase === "login-tpo" && (
        <TPOLogin
          onLogin={(u) => handleLogin("tpo", u)}
          onBack={() => setPhase("select")}
        />
      )}

      {phase === "app-student" && (
        <StudentPortal user={user} onLogout={handleLogout} />
      )}

      {phase === "app-tpo" && (
        <TPOPortal user={user} onLogout={handleLogout} />
      )}
    </>
  );
}
