import { useState } from "react";
import { useLocation } from "react-router-dom";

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
      <p>Powered by Gemini Flash</p>

      <div style={{ display: "flex", gap: "10px", margin: "20px 0" }}>
        <button onClick={() => setActiveTab("summary")}>Summary</button>
        <button onClick={() => setActiveTab("criteria")}>Acceptance Criteria</button>
        <button onClick={() => setActiveTab("apis")}>APIs</button>
        <button onClick={() => setActiveTab("dbTables")}>DB Tables</button>
        <button onClick={() => setActiveTab("tasks")}>Tasks</button>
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
                <strong>{api.method}</strong> {api.path} — {api.description}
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
            <li key={i}>{attr}</li>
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
    </div>
  );
}

export default AnalysisPage; 