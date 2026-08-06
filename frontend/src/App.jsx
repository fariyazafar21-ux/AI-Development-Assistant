import { Routes, Route } from "react-router-dom";
import AnalyzerPage from "./pages/AnalyzerPage";
import MyAnalyses from "./components/MyAnalyses";
import AnalysisPage from "./pages/AnalysisPage";
import './App.css';
import RegisterPage from "./Pages/RegisterPage";
import LoginPage from "./Pages/LoginPage";
import { Link, useLocation } from "react-router-dom";


function App() {
    const location = useLocation();

  return (
    <div className="app-layout">

      <div className="sidebar">
        <div className="sidebar-logo">⚙ DevAssist</div>
<Link
  to="/"
  className={`sidebar-link ${location.pathname === "/" ? "active" : ""}`}
>
  Requirement Analyzer
</Link>

<Link
  to="/my-analyses"
  className={`sidebar-link ${location.pathname === "/my-analyses" ? "active" : ""}`}
>
  My Analyses
</Link>

<Link
  to="/settings"
  className={`sidebar-link ${location.pathname === "/settings" ? "active" : ""}`}
>
  Settings
</Link>
      </div>

      <div className="main-content">
        <Routes>
          <Route path="/" element={<AnalyzerPage />} />
          <Route path="/my-analyses" element={<MyAnalyses />} />
          <Route path="/settings" element={<h2>Settings (coming soon)</h2>} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/login"element={<LoginPage/>}/>
          <Route path="register"element={<RegisterPage/>} />
        </Routes>
      </div>

    </div>
  );
}

export default App;