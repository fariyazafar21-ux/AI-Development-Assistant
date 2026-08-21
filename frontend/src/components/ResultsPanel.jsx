function ResultsPanel({ summary, criteria }) {
  return (
    <div className="results-panel">
      <div>
        <h3>Summary</h3>
        <p>{summary}</p>
      </div>

      <div>
        <h3>Acceptance Criteria</h3>
        {!criteria || criteria.length === 0 ? (
          <p className="empty-state">No acceptance criteria identified.</p>
        ) : (
          <ul>
            {criteria.map((item, i) => (
              <li key={i}>{typeof item === "string" ? item : item.text}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ResultsPanel;