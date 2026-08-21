import { useEffect, useRef, useState, useId } from "react";
import mermaid from "mermaid";

mermaid.initialize({ startOnLoad: false, theme: "default" });

function MermaidDiagram({ chart }) {
  const ref = useRef(null);
  const [error, setError] = useState(null);
  const reactId = useId();
  // Unique per-instance, DOM-safe id (avoids collisions across renders/instances)
  const diagramId = `mermaid-${reactId.replace(/:/g, "")}`;

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      if (!ref.current || !chart) return;

      const cleanChart = chart.trim();

      try {
        const { svg } = await mermaid.render(diagramId, cleanChart);
        if (!cancelled && ref.current) {
          ref.current.innerHTML = svg;
          setError(null);
        }
      } catch (err) {
        console.error("Mermaid render failed:", err, "\nDiagram source was:\n", chart);
        if (!cancelled) {
          setError(err.message || "Unknown rendering error");
        }
      }
    }

    renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [chart, diagramId]);

  if (!chart) return <p>No diagram available.</p>;

  if (error) {
    return (
      <div>
        <p style={{ color: "red" }}>Could not render diagram: {error}</p>
        <pre style={{ background: "#f4f4f4", padding: "10px", overflowX: "auto" }}>{chart}</pre>
      </div>
    );
  }

  return <div ref={ref}></div>;
}

export default MermaidDiagram;