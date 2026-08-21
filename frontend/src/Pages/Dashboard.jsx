import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { apiFetch } from "../api";
import { groupByDay, formatRelativeDate } from "../dashboardUtils";

function MetricCard({ label, value, sub }) {
  return (
    <div className="metric-card">
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      {sub && <div className="metric-sub">{sub}</div>}
    </div>
  );
}

function DeveloperDashboard({ analyses }) {
  const total = analyses.length;
  const complexityCounts = { Low: 0, Medium: 0, High: 0, Unknown: 0 };
  analyses.forEach((a) => {
    const level = a.analysis?.complexity?.level || "Unknown";
    if (complexityCounts[level] !== undefined) complexityCounts[level]++;
    else complexityCounts.Unknown++;
  });

  const complexityData = Object.entries(complexityCounts).map(([level, count]) => ({ level, count }));
  const timelineData = groupByDay(analyses);
  const mostCommon = Object.entries(complexityCounts).sort((a, b) => b[1] - a[1])[0];

  return (
    <>
      <div className="metric-grid">
        <MetricCard label="Total analyses" value={total} />
        <MetricCard
          label="Most common complexity"
          value={total > 0 ? mostCommon[0] : "—"}
          sub={total > 0 ? `${mostCommon[1]} of ${total} documents` : "No data yet"}
        />
        <MetricCard label="High complexity" value={complexityCounts.High} sub="Documents flagged High" />
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <h3>Complexity breakdown</h3>
          {total === 0 ? (
            <p className="empty-state">No analyses yet — this fills in as you upload documents.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={complexityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="level" tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: "1px solid var(--border)" }} />
                <Bar dataKey="count" fill="var(--violet-500)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h3>Analyses over time</h3>
          {timelineData.length === 0 ? (
            <p className="empty-state">No dated records yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: "1px solid var(--border)" }} />
                <Area type="monotone" dataKey="count" stroke="var(--violet-500)" fill="var(--violet-100)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </>
  );
}

function QaDashboard({ testSuites }) {
  const total = testSuites.length;

  const categoryTotals = {
    Functional: 0,
    Negative: 0,
    Boundary: 0,
    API: 0,
  };
  testSuites.forEach((s) => {
    categoryTotals.Functional += s.test_suite?.functionalTests?.length || 0;
    categoryTotals.Negative += s.test_suite?.negativeTests?.length || 0;
    categoryTotals.Boundary += s.test_suite?.boundaryTests?.length || 0;
    categoryTotals.API += s.test_suite?.apiTests?.length || 0;
  });

  const categoryData = Object.entries(categoryTotals).map(([category, count]) => ({ category, count }));
  const timelineData = groupByDay(testSuites);
  const totalTestCases = Object.values(categoryTotals).reduce((sum, n) => sum + n, 0);

  return (
    <>
      <div className="metric-grid">
        <MetricCard label="Test suites generated" value={total} />
        <MetricCard label="Total test cases" value={totalTestCases} sub="Across functional, negative, boundary, API" />
        <MetricCard label="Functional tests" value={categoryTotals.Functional} />
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <h3>Test cases by category</h3>
          {total === 0 ? (
            <p className="empty-state">No test suites yet — this fills in as you generate tests.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: "1px solid var(--border)" }} />
                <Bar dataKey="count" fill="var(--violet-500)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h3>Suites generated over time</h3>
          {timelineData.length === 0 ? (
            <p className="empty-state">No dated records yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: "1px solid var(--border)" }} />
                <Area type="monotone" dataKey="count" stroke="var(--violet-500)" fill="var(--violet-100)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </>
  );
}

function ManagerDashboard({ analyses, testSuites }) {
  const totalActivity = analyses.length + testSuites.length;
  const timelineData = groupByDay([...analyses, ...testSuites]);

  const complexityCounts = { Low: 0, Medium: 0, High: 0, Unknown: 0 };
  analyses.forEach((a) => {
    const level = a.analysis?.complexity?.level || "Unknown";
    if (complexityCounts[level] !== undefined) complexityCounts[level]++;
    else complexityCounts.Unknown++;
  });
  const complexityData = Object.entries(complexityCounts).map(([level, count]) => ({ level, count }));

  const moduleData = [
    { module: "Analyzer", count: analyses.length },
    { module: "Test Generator", count: testSuites.length },
  ];

  return (
    <>
      <div className="metric-grid">
        <MetricCard label="Total activity" value={totalActivity} sub="Across both modules" />
        <MetricCard label="Requirement analyses" value={analyses.length} />
        <MetricCard label="Test suites generated" value={testSuites.length} />
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <h3>Activity by module</h3>
          {totalActivity === 0 ? (
            <p className="empty-state">No activity yet across either module.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={moduleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="module" tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: "1px solid var(--border)" }} />
                <Bar dataKey="count" fill="var(--violet-500)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h3>Overall activity over time</h3>
          {timelineData.length === 0 ? (
            <p className="empty-state">No dated records yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} />
                <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: "1px solid var(--border)" }} />
                <Area type="monotone" dataKey="count" stroke="var(--violet-500)" fill="var(--violet-100)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {analyses.length > 0 && (
        <div className="chart-card" style={{ marginTop: "16px" }}>
          <h3>Complexity across analyses</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={complexityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="level" tick={{ fontSize: 12, fill: "var(--muted)" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} />
              <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: "1px solid var(--border)" }} />
              <Bar dataKey="count" fill="var(--violet-500)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </>
  );
}

function Dashboard() {
  const role = localStorage.getItem("role");
  const [analyses, setAnalyses] = useState([]);
  const [testSuites, setTestSuites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        if (role === "manager") {
          const [analysesRes, testRes] = await Promise.all([
            apiFetch("/analyses"),
            apiFetch("/test-suites"),
          ]);
          if (!analysesRes.ok || !testRes.ok) throw new Error("Failed to load dashboard data.");
          const analysesData = await analysesRes.json();
          const testData = await testRes.json();
          setAnalyses(analysesData.analyses || []);
          setTestSuites(testData.test_suites || []);
        } else {
          const endpoint = role === "qa" ? "/test-suites" : "/analyses";
          const response = await apiFetch(endpoint);
          if (!response.ok) throw new Error("Failed to load dashboard data.");
          const data = await response.json();
          if (role === "qa") setTestSuites(data.test_suites || []);
          else setAnalyses(data.analyses || []);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [role]);

  return (
    <div>
      <h1 className="app-title">Dashboard</h1>
      <p className="page-subtitle-left">
        {role === "qa" && "An overview of your generated test suites"}
        {role === "developer" && "An overview of your requirement analyses"}
        {role === "manager" && "An overview of activity across both modules"}
      </p>

      {isLoading && <p className="empty-state">Loading dashboard...</p>}
      {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

      {!isLoading && !error && (
        role === "qa" ? <QaDashboard testSuites={testSuites} />
        : role === "manager" ? <ManagerDashboard analyses={analyses} testSuites={testSuites} />
        : <DeveloperDashboard analyses={analyses} />
      )}
    </div>
  );
}

export default Dashboard;