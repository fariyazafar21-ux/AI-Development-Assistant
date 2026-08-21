import { useState } from "react";
import { useLocation } from "react-router-dom";
import MermaidDiagram from "../components/MermaidDiagram";

function AnalysisPage() {
  const location = useLocation();
  const { filename, analysis } = location.state || {};

  const [activeTab, setActiveTab] = useState("summary");

  if (!analysis) {
    return <p>No analysis data found. Please upload a file first.</p>;
  }

  return (
    <div>
      <h1 className="app-title">Analysis — {filename}</h1>
      <p className="app-subtitle">Powered by Gemini Flash</p>

      <div className="tab-bar">
        <button className={`tab-item ${activeTab === "summary" ? "active" : ""}`} onClick={() => setActiveTab("summary")}>Summary</button>
        <button className={`tab-item ${activeTab === "criteria" ? "active" : ""}`} onClick={() => setActiveTab("criteria")}>Acceptance Criteria</button>
        <button className={`tab-item ${activeTab === "apis" ? "active" : ""}`} onClick={() => setActiveTab("apis")}>APIs</button>
        <button className={`tab-item ${activeTab === "dbTables" ? "active" : ""}`} onClick={() => setActiveTab("dbTables")}>DB Tables</button>
        <button className={`tab-item ${activeTab === "tasks" ? "active" : ""}`} onClick={() => setActiveTab("tasks")}>Tasks</button>
        <button className={`tab-item ${activeTab === "diagram" ? "active" : ""}`} onClick={() => setActiveTab("diagram")}>Diagram</button>
      </div>

      {activeTab === "summary" && (
        <div className="results-panel">
          <h3>AI Summary</h3>
          <p>{analysis.summary}</p>
        </div>
      )}

      {activeTab === "criteria" && (
        <div className="results-panel">
          <h3>Acceptance Criteria</h3>
          <ul>
            {analysis.acceptanceCriteria.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {activeTab === "apis" && (
        <div className="results-panel">
          <h3>APIs</h3>
          <ul>
            {analysis.apis.map((api, index) => (
              <li key={index}>
                <strong>{api.method}</strong> <span className="mono">{api.path}</span> — {api.description}
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeTab === "dbTables" && (
  <div className="results-panel">
    <h3>DB Tables</h3>
    {analysis.dbTables.map((table, index) => (
      <div key={index} style={{ marginBottom: "16px" }}>
        <strong>{table.name}</strong>
        <ul>
          {table.attributes.map((attr, i) => (
            <li key={i}><span className="mono">{attr}</span></li>
          ))}
        </ul>
      </div>
    ))}
  </div>
)}

      {activeTab === "tasks" && (
        <div className="results-panel">
          <h3>Tasks</h3>
          <ul>
            {analysis.tasks.map((task, index) => (
              <li key={index}>{task}</li>
            ))}
          </ul>
        </div>
      )}
      {activeTab === "diagram" && (
        <div className="results-panel">
          <h3>Sequence Diagram</h3>
          <MermaidDiagram chart={analysis.diagram} />
          <p style={{ marginTop: "16px" }}>
            <strong>Complexity:</strong> {analysis.complexity?.level || "N/A"} — {analysis.complexity?.reasoning || ""}
          </p>
        </div>
      )}
    </div>
  );
}

export default AnalysisPage; 