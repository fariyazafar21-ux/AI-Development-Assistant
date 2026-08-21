"""
File validation and text extraction for uploaded documents (.pdf, .docx, .txt).
"""
import os
from pypdf import PdfReader
from pypdf.errors import PdfReadError
from docx import Document
from docx.opc.exceptions import PackageNotFoundError

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB
UPLOAD_DIR = "uploads"

os.makedirs(UPLOAD_DIR, exist_ok=True)


class UnreadableFileError(Exception):
    """Raised when a file has a supported extension but its contents can't be parsed."""
    pass


def is_allowed_extension(filename: str) -> bool:
    _, ext = os.path.splitext(filename.lower())
    return ext in ALLOWED_EXTENSIONS


def get_extension(filename: str) -> str:
    _, ext = os.path.splitext(filename.lower())
    return ext


def extract_text(file_path: str) -> str:
    """
    Extract text from a .txt/.pdf/.docx file.
    Raises UnreadableFileError for empty/corrupted files instead of crashing
    the request with a raw library exception.
    """
    if file_path.endswith(".txt"):
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                return f.read()
        except UnicodeDecodeError:
            raise UnreadableFileError("This .txt file isn't valid UTF-8 text.")

    elif file_path.endswith(".pdf"):
        try:
            reader = PdfReader(file_path)
            if len(reader.pages) == 0:
                raise UnreadableFileError("This PDF has no pages.")
            text = ""
            for page in reader.pages:
                text += page.extract_text() or ""
            return text
        except PdfReadError:
            raise UnreadableFileError("This PDF appears to be corrupted or unreadable.")

    elif file_path.endswith(".docx"):
        try:
            doc = Document(file_path)
            return "\n".join([para.text for para in doc.paragraphs])
        except PackageNotFoundError:
            raise UnreadableFileError("This .docx file appears to be corrupted.")

    # Should never hit this because the route validates extensions first,
    # but keep it as a defensive fallback.
    raise UnreadableFileError("Unsupported file type for text extraction.")