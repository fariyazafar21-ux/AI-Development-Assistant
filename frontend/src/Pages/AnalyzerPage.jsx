import { useState } from "react";
import { useNavigate } from "react-router-dom";
import UploadBox from "../components/UploadBox";

const recentUploads = [
  { id: 1, filename: "Login_UserStory.docx", status: "analyzed" },
  { id: 2, filename: "Checkout_Flow.pdf", status: "analyzed" }
];

function AnalyzerPage() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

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
      const response = await fetch("http://127.0.0.1:8000/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed. Please try again.");
      }

      const data = await response.json();

      navigate("/analysis", {
  state: {
    filename: data.filename,
    analysis: data.analysis,
  },
});
        
    } catch (err) {
      setError(err.message);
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

      {uploadedFile && <p>Selected file: {uploadedFile.name}</p>}

      <button className="analyze-button" onClick={handleAnalyze}>
        Analyze with AI
      </button>

      {isLoading && <p>Analyzing document...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="results-panel" style={{ marginTop: "30px" }}>
        <h3>Recently uploaded</h3>
        <ul>
          {recentUploads.map((item) => (
            <li key={item.id}>
              {item.filename} <span style={{ color: "#6c63ff" }}>({item.status})</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default AnalyzerPage;