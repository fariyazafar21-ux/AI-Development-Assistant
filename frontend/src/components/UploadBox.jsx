import { useState, useRef } from "react";

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function IconUpload() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12" />
      <path d="M7 8l5-5 5 5" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </svg>
  );
}

function IconFile() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

function UploadBox({ title, subtitle, onFileSelect }) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const inputRef = useRef(null);

  function selectFile(file) {
    if (!file) return;
    setSelectedFile(file);
    onFileSelect(file);
  }

  function handleFileChange(event) {
    selectFile(event.target.files[0]);
  }

  function handleDragOver(event) {
    event.preventDefault();
    setIsDragActive(true);
  }

  function handleDragLeave(event) {
    event.preventDefault();
    setIsDragActive(false);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragActive(false);
    const file = event.dataTransfer.files?.[0];
    selectFile(file);
  }

  function handleRemove(event) {
    event.stopPropagation();
    setSelectedFile(null);
    if (inputRef.current) inputRef.current.value = "";
    onFileSelect(null);
  }

  return (
    <div
      className={`upload-box ${isDragActive ? "drag-active" : ""} ${selectedFile ? "has-file" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="upload-icon-wrap">
        <IconUpload />
      </div>
      <h3>{title}</h3>
      <p className="upload-subtitle">{subtitle}</p>

      {selectedFile ? (
        <div className="file-chip">
          <IconFile />
          <span className="file-name">{selectedFile.name}</span>
          <span className="file-size">{formatFileSize(selectedFile.size)}</span>
          <button type="button" className="remove-file" onClick={handleRemove} aria-label="Remove file">
            ✕
          </button>
        </div>
      ) : (
        <label className="browse-button">
          Browse files
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            onChange={handleFileChange}
          />
        </label>
      )}

      <p className="drop-hint"> drag a .pdf, .docx or .txt file here</p>
    </div>
  );
}

export default UploadBox;