import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import UploadBox from "../components/UploadBox";
import AiProcessingSteps from "../components/AiProcessingSteps";
import { apiFetch } from "../api";
import { useToast } from "../ToastProvider";

const ANALYZE_STEPS = [
  "Document uploaded",
  "Text extracted",
  "Analyzing with Gemini...",
  "Structuring results",
];

function AnalyzerPage() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [recentUploads, setRecentUploads] = useState([]);
  const [isLoadingRecent, setIsLoadingRecent] = useState(true);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchRecent() {
      try {
        const response = await apiFetch("/analyses");
        if (!response.ok) throw new Error("Failed to load recent analyses.");
        const data = await response.json();
        setRecentUploads((data.analyses || []).slice(-5).reverse());
      } catch (err) {
        setRecentUploads([]);
      } finally {
        setIsLoadingRecent(false);
      }
    }
    fetchRecent();
  }, []);

  function handleFileSelect(file) {
    setUploadedFile(file);
    setError(null);
  }

  async function handleAnalyze() {
    if (!uploadedFile) return;

    setError(null);
    setIsLoading(true);

    const formData = new FormData();
    formData.append("file", uploadedFile);

    try {
      const response = await apiFetch("/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        const message =
          typeof data.detail === "string"
            ? data.detail
            : data.detail?.message || "Upload failed. Please try again.";
        throw new Error(message);
      }

      showToast("Analysis complete", "success");
      navigate("/analysis", {
        state: {
          filename: data.filename,
          analysis: data.analysis,
        },
      });
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <h1 className="app-title">Analyze a Requirement</h1>

      <UploadBox
        title="Upload Requirements Document"
        subtitle="PDF, Word, or Text files supported"
        onFileSelect={handleFileSelect}
      />

      <div style={{ textAlign: "center" }}>
        <button
          className="analyze-button"
          onClick={handleAnalyze}
          disabled={!uploadedFile || isLoading}
        >
          {isLoading ? "Analyzing..." : "Analyze with AI"}
        </button>
      </div>

      <AiProcessingSteps active={isLoading} steps={ANALYZE_STEPS} />

      {error && (
        <p style={{ color: "var(--danger)", textAlign: "center", marginTop: "12px" }}>{error}</p>
      )}

      <div className="results-panel" style={{ marginTop: "30px" }}>
        <h3>Recently uploaded</h3>
        {isLoadingRecent ? (
          <p className="empty-state">Loading...</p>
        ) : recentUploads.length === 0 ? (
          <p className="empty-state">No analyses yet — upload a document to get started.</p>
        ) : (
          <ul>
            {recentUploads.map((item, i) => (
              <li key={i}>
                {item.filename}{" "}
                <span style={{ color: "var(--violet-500)" }}>
                  ({item.analysis?.complexity?.level ? "analyzed" : "processed"})
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export default AnalyzerPage;