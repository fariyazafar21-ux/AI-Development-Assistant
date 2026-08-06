function UploadBox({ title, subtitle, onFileSelect }) {
  function handleFileChange(event) {
    const file = event.target.files[0];
    if (file) {
      onFileSelect(file);
    }
  }

  return (
    <div className="upload-box">
      <h3>{title}</h3>
      <p>{subtitle}</p>
      <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleFileChange} />
    </div>
  );
}

export default UploadBox;