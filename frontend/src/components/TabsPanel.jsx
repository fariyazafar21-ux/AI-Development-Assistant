import { useState } from "react";

const TABS = [
  { key: "apis", label: "apis.json" },
  { key: "dbTables", label: "schema.sql" },
  { key: "tasks", label: "tasks.md" },
];

function TabsPanel({ apis, dbTables, tasks }) {
  const [activeTab, setActiveTab] = useState("apis");

  return (
    <div>
      <div className="ide-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`ide-tab ${activeTab === tab.key ? "active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            <span className="tab-dot" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="results-panel">
        {activeTab === "apis" && (
          !apis || apis.length === 0 ? (
            <p className="empty-state">No API endpoints identified.</p>
          ) : (
            <ul>
              {apis.map((api, i) => (
                <li key={i}>
                  <strong>{api.method}</strong> {api.path} — {api.description}
                </li>
              ))}
            </ul>
          )
        )}

        {activeTab === "dbTables" && (
          !dbTables || dbTables.length === 0 ? (
            <p className="empty-state">No database tables identified.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              {dbTables.map((table, i) => (
                <div key={i}>
                  <h3 style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px" }}>{table.name}</h3>
                  <ul>
                    {(table.attributes || []).map((attr, ai) => (
                      <li key={ai} style={{ fontFamily: "var(--font-mono)", fontSize: "13px" }}>{attr}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === "tasks" && (
          !tasks || tasks.length === 0 ? (
            <p className="empty-state">No tasks generated.</p>
          ) : (
            <ul>
              {tasks.map((task, i) => (
                <li key={i}>{typeof task === "string" ? task : task.text}</li>
              ))}
            </ul>
          )
        )}
      </div>
    </div>
  );
}

export default TabsPanel;