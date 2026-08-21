import { useState } from "react";
import { useNavigate } from "react-router-dom";
import UploadBox from "../components/UploadBox";
import AiProcessingSteps from "../components/AiProcessingSteps";
import { apiFetch } from "../api";
import { useToast } from "../ToastProvider";

const GENERATE_STEPS = [
  "Document uploaded",
  "Text extracted",
  "Generating test cases...",
  "Structuring test suite",
];

function TesterPage() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  function handleFileSelect(file) {
    setUploadedFile(file);
    setError(null);
  }

  async function handleGenerateTests() {
    if (!uploadedFile) return;
    setError(null);
    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", uploadedFile);
    try {
      const response = await apiFetch("/generate-tests", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail?.message || "Failed to generate tests. Please try again.");
      }
      showToast("Test suite generated", "success");
      navigate("/test-results", {
        state: {
          filename: data.filename,
          testSuite: data.test_suite,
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
      <h1 className="app-title">Generate Test Cases</h1>
      <UploadBox
        title="Upload Requirements Document"
        subtitle="PDF, Word, or Text files supported"
        onFileSelect={handleFileSelect}
      />

      <div style={{ textAlign: "center" }}>
        <button
          className="analyze-button"
          onClick={handleGenerateTests}
          disabled={!uploadedFile || isLoading}
        >
          {isLoading ? "Generating..." : "Generate Tests"}
        </button>
      </div>

      <AiProcessingSteps active={isLoading} steps={GENERATE_STEPS} />

      {error && (
        <p style={{ color: "var(--danger)", textAlign: "center", marginTop: "12px" }}>{error}</p>
      )}
    </>
  );
}

export default TesterPage;