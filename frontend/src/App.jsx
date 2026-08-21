import { Routes, Route, Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import AnalyzerPage from "./pages/AnalyzerPage";
import MyAnalyses from "./components/MyAnalyses";
import AnalysisPage from "./pages/AnalysisPage";
import RegisterPage from "./Pages/RegisterPage";
import LoginPage from "./Pages/LoginPage";
import TesterPage from "./Pages/TesterPage";
import TestResultsPage from "./Pages/TestResultsPage";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import { ToastProvider } from "./ToastProvider";
import './App.css';

/* Small inline icon set — no extra dependency required */
function IconChart() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  );
}
function IconDoc() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}
function IconFolder() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h5l2 2h9a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
    </svg>
  );
}
function IconFlask() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 2v6L4 18a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-5-10V2" />
      <path d="M9 2h6" />
      <path d="M7 15h10" />
    </svg>
  );
}
function IconGear() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 0 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 0 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 0 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 0 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z" />
    </svg>
  );
}
function IconLogout() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}
function IconChevronLeft() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

const AUTH_ROUTES = ["/login", "/register"];

function AppShell() {
  const location = useLocation();
  const role = localStorage.getItem("role");
  const isAuthPage = AUTH_ROUTES.includes(location.pathname);

  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("sidebarCollapsed") === "true");

  useEffect(() => {
    localStorage.setItem("sidebarCollapsed", String(collapsed));
  }, [collapsed]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  }

  const isActive = (path) => location.pathname === path;

  return (
    <div className={isAuthPage ? "app-layout auth-layout" : "app-layout"}>
      {!isAuthPage && (
        <div className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}>
          <div className="sidebar-top">
            <div className="sidebar-logo">
              <IconGear />
              {!collapsed && <span>DevAssist</span>}
            </div>
            <button
              className="sidebar-toggle"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <span className={collapsed ? "chevron-flipped" : ""}>
                <IconChevronLeft />
              </span>
            </button>
          </div>

          <Link
            to="/dashboard"
            className={`sidebar-link ${isActive("/dashboard") ? "active" : ""}`}
            title={collapsed ? "Dashboard" : undefined}
          >
            <IconChart /> {!collapsed && "Dashboard"}
          </Link>

          {!collapsed && <div className="sidebar-eyebrow">Modules</div>}
          {role === "developer" && (
            <Link
              to="/"
              className={`sidebar-link ${isActive("/") ? "active" : ""}`}
              title={collapsed ? "Requirement Analyzer" : undefined}
            >
              <IconDoc /> {!collapsed && "Requirement Analyzer"}
            </Link>
          )}
          {role === "qa" && (
            <Link
              to="/tester"
              className={`sidebar-link ${isActive("/tester") ? "active" : ""}`}
              title={collapsed ? "Test Generator" : undefined}
            >
              <IconFlask /> {!collapsed && "Test Generator"}
            </Link>
          )}

          {!collapsed && <div className="sidebar-eyebrow">Workspace</div>}
          {role === "developer" && (
            <Link
              to="/my-analyses"
              className={`sidebar-link ${isActive("/my-analyses") ? "active" : ""}`}
              title={collapsed ? "My Analyses" : undefined}
            >
              <IconFolder /> {!collapsed && "My Analyses"}
            </Link>
          )}
          <Link
            to="/settings"
            className={`sidebar-link ${isActive("/settings") ? "active" : ""}`}
            title={collapsed ? "Settings" : undefined}
          >
            <IconGear /> {!collapsed && "Settings"}
          </Link>

          <div className="sidebar-spacer" />
          <div className="sidebar-footer-divider" />
          <button
            onClick={handleLogout}
            className="sidebar-link"
            title={collapsed ? "Logout" : undefined}
            style={{ background: "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
          >
            <IconLogout /> {!collapsed && "Logout"}
          </button>
        </div>
      )}

      <div className={isAuthPage ? "main-content auth-main" : "main-content"}>
        <div key={location.pathname} className="page-fade">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />


            <Route path="/" element={<ProtectedRoute allowedRoles={["developer"]}><AnalyzerPage /></ProtectedRoute>} />
            <Route path="/analysis" element={<ProtectedRoute allowedRoles={["developer"]}><AnalysisPage /></ProtectedRoute>} />
            <Route path="/my-analyses" element={<ProtectedRoute allowedRoles={["developer"]}><MyAnalyses /></ProtectedRoute>} />

            <Route path="/tester" element={<ProtectedRoute allowedRoles={["qa"]}><TesterPage /></ProtectedRoute>} />
            <Route path="/test-results" element={<ProtectedRoute allowedRoles={["qa"]}><TestResultsPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["developer", "qa", "manager"]}><Dashboard /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><h2>Settings (coming soon)</h2></ProtectedRoute>} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}

export default App;