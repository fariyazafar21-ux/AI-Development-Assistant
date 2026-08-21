import { useState, useEffect } from "react";
import { apiFetch } from "../api";
import { formatRelativeDate } from "../dashboardUtils";

function IconDoc() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

function complexityBadgeClass(level) {
  if (level === "Low") return "badge badge-low";
  if (level === "Medium") return "badge badge-medium";
  if (level === "High") return "badge badge-high";
  return "badge";
}

function MyAnalyses() {
  const [analyses, setAnalyses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAnalyses() {
      try {
        const response = await apiFetch("/analyses");
        if (!response.ok) {
          throw new Error("Failed to load past analyses.");
        }
        const data = await response.json();
        setAnalyses(data.analyses || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAnalyses();
  }, []);

  const highCount = analyses.filter((a) => a.analysis?.complexity?.level === "High").length;

  return (
    <div>
      <h1 className="app-title" style={{ textAlign: "center" }}>My Analyses</h1>
      <p className="page-subtitle">Past requirement documents you've analyzed</p>

      {isLoading && <p className="empty-state" style={{ textAlign: "center" }}>Loading past analyses...</p>}
      {error && <p style={{ color: "var(--danger)", textAlign: "center" }}>{error}</p>}

      {!isLoading && !error && (
        <div className="metric-grid" style={{ maxWidth: "720px", margin: "0 auto 24px" }}>
          <div className="metric-card">
            <div className="metric-label">Total analyses</div>
            <div className="metric-value">{analyses.length}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">High complexity</div>
            <div className="metric-value">{highCount}</div>
          </div>
        </div>
      )}

      {!isLoading && !error && analyses.length === 0 && (
        <p className="empty-state" style={{ textAlign: "center" }}>
          Nothing here yet — analyze a requirement to see it listed.
        </p>
      )}

      {!isLoading && !error && analyses.length > 0 && (
        <div className="analyses-list">
          {analyses.map((item, index) => (
            <div className="analysis-card" key={index}>
              <div className="file-icon">
                <IconDoc />
              </div>
              <div className="analysis-info">
                <div className="analysis-filename">{item.filename}</div>
                <div className="analysis-summary">
                  {item.analysis?.summary ? item.analysis.summary.slice(0, 90) : "No summary available"}
                </div>
                <div className="analysis-card-meta">
                  {item.analysis?.complexity?.level && (
                    <span className={complexityBadgeClass(item.analysis.complexity.level)}>
                      {item.analysis.complexity.level}
                    </span>
                  )}
                  <span className="analysis-card-date">{formatRelativeDate(item.created_at)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAnalyses;