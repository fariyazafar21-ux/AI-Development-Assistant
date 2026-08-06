function ResultsPanel({ summary, criteria }) {
  return (
    <div className="results-panel">

      <div>
        <h3>Summary</h3>
        <p>{summary}</p>
      </div>

      <div>
        <h3>Acceptance Criteria</h3>
        <ul>
          {criteria.map((item) => (
            <li key={item.id}>{item.text}</li>
          ))}
        </ul>
      </div>

    </div>
  );
}

export default ResultsPanel;