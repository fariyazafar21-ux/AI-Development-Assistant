import { useState } from "react";

function TabsPanel({ apis, dbTables, tasks }) {
  const [activeTab, setActiveTab] = useState("apis");

  return (
    <div className="results-panel">
      <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
        <button onClick={() => setActiveTab("apis")}>APIs</button>
        <button onClick={() => setActiveTab("dbTables")}>DB Tables</button>
        <button onClick={() => setActiveTab("tasks")}>Tasks</button>
      </div>

      {activeTab === "apis" && (
        <ul>
          {apis.map((api) => (
            <li key={api.id}>
              <strong>{api.method}</strong> {api.path} — {api.description}
            </li>
          ))}
        </ul>
      )}

      {activeTab === "dbTables" && (
        <ul>
          {dbTables.map((table) => (
            <li key={table.id}>
              <strong>{table.name}</strong>: {table.fields}
            </li>
          ))}
        </ul>
      )}

      {activeTab === "tasks" && (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>{task.text}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TabsPanel;