import { useState } from "react";
import { useLocation, Link } from "react-router-dom";

const TABS = [
  { key: "functionalTests", label: "functional.test" },
  { key: "negativeTests", label: "negative.test" },
  { key: "boundaryTests", label: "boundary.test" },
  { key: "apiTests", label: "api.test" },
  { key: "securityTests", label: "security.md" },
  { key: "sqlValidationChecks", label: "sql.md" },
  { key: "performanceChecklist", label: "perf.md" },
  { key: "regressionChecklist", label: "regression.md" },
];

const CASE_ARRAY_KEYS = ["functionalTests", "negativeTests", "boundaryTests"];
const STRING_LIST_KEYS = [
  "securityTests",
  "sqlValidationChecks",
  "performanceChecklist",
  "regressionChecklist",
];

function TestCaseList({ cases }) {
  if (!cases || cases.length === 0) {
    return <p className="empty-state">No test cases generated for this category.</p>;
  }
  return (
    <div className="test-case-list">
      {cases.map((tc, i) => (
        <div key={tc.id || i} className="test-case-card">
          <div className="test-case-header">
            <span className="test-case-id">{tc.id}</span>
            <span className="test-case-title">{tc.title}</span>
          </div>
          {Array.isArray(tc.steps) && tc.steps.length > 0 && (
            <ol className="test-case-steps">
              {tc.steps.map((step, si) => (
                <li key={si}>{step}</li>
              ))}
            </ol>
          )}
          {tc.expectedResult && (
            <p className="test-case-expected">
              <strong>Expected:</strong> {tc.expectedResult}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function ApiTestList({ apiTests }) {
  if (!apiTests || apiTests.length === 0) {
    return <p className="empty-state">No API test scenarios generated.</p>;
  }
  return (
    <table className="api-test-table">
      <thead>
        <tr>
          <th>Method</th>
          <th>Endpoint</th>
          <th>Description</th>
          <th>Expected Status</th>
        </tr>
      </thead>
      <tbody>
        {apiTests.map((t, i) => (
          <tr key={i}>
            <td>{t.method}</td>
            <td>{t.endpoint}</td>
            <td>{t.description}</td>
            <td>{t.expectedStatus}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function StringChecklist({ items }) {
  if (!items || items.length === 0) {
    return <p className="empty-state">Nothing generated for this section.</p>;
  }
  return (
    <ul className="checklist">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

function TestResultsPage() {
  const location = useLocation();
  const { filename, testSuite } = location.state || {};
  const [activeTab, setActiveTab] = useState("functionalTests");

  if (!testSuite) {
    return (
      <div>
        <h1 className="app-title" style={{ textAlign: "center" }}>No Test Results Found</h1>
        <p className="page-subtitle">It looks like you navigated here directly. Generate tests first.</p>
        <div style={{ textAlign: "center" }}>
          <Link to="/tester" className="analyze-button" style={{ display: "inline-block", textDecoration: "none" }}>
            Go to Test Generator
          </Link>
        </div>
      </div>
    );
  }

  function renderActiveTab() {
    if (CASE_ARRAY_KEYS.includes(activeTab)) {
      return <TestCaseList cases={testSuite[activeTab]} />;
    }
    if (activeTab === "apiTests") {
      return <ApiTestList apiTests={testSuite.apiTests} />;
    }
    if (STRING_LIST_KEYS.includes(activeTab)) {
      return <StringChecklist items={testSuite[activeTab]} />;
    }
    return null;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="app-title">Generated Test Suite</h1>
        {filename && (
          <span className="status-pill">
            <span className="dot" />
            {filename}
          </span>
        )}
      </div>

      <div className="ide-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`ide-tab ${activeTab === tab.key ? "active" : ""}`}
          >
            <span className="tab-dot" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="results-panel">{renderActiveTab()}</div>
    </div>
  );
}

export default TestResultsPage;