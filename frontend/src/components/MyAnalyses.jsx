import { useState, useEffect } from "react";

function MyAnalyses() {
  const [analyses, setAnalyses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAnalyses() {
      try {
        const response = await fetch("http://127.0.0.1:8000/analyses");
        if (!response.ok) {
          throw new Error("Failed to load past analyses.");
        }
        const data = await response.json();
        setAnalyses(data.analyses);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAnalyses();
  }, []);

  if (isLoading) return <p>Loading past analyses...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div>
      <h2>My Analyses</h2>
      <ul>
        {analyses.map((item, index) => (
          <li key={index}>
            {item.filename} — {item.analysis?.summary?.slice(0, 60)}...
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MyAnalyses;