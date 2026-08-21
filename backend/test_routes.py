"""
Routes for M2 — AI Test Engineer: requirement intake and test-suite generation.
"""
import os
from datetime import datetime, timezone
from fastapi import APIRouter, UploadFile, HTTPException, Depends

from db import test_suites_collection
from document_utils import (
    is_allowed_extension,
    get_extension,
    extract_text,
    UnreadableFileError,
    UPLOAD_DIR,
    MAX_FILE_SIZE_BYTES,
)
from test_service import run_test_generation
from auth import require_role

router = APIRouter()


@router.post("/generate-tests")
async def generate_tests(file: UploadFile, user: dict = Depends(require_role(["qa"]))):
    # --- Reject unsupported file types cleanly ---
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file selected.")

    if not is_allowed_extension(file.filename):
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{get_extension(file.filename) or 'unknown'}'. "
                   f"Please upload a .pdf, .docx, or .txt file."
        )

    # --- Read + size/empty checks before touching disk ---
    contents = await file.read()

    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="This file is empty. Please upload a file with content.")

    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400,
            detail=f"File is too large ({len(contents) / 1_000_000:.1f} MB). Max size is "
                   f"{MAX_FILE_SIZE_BYTES / 1_000_000:.0f} MB."
        )

    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        buffer.write(contents)

    # --- Handle empty/corrupted files gracefully during parsing ---
    try:
        extracted_text = extract_text(file_path)
    except UnreadableFileError as e:
        raise HTTPException(status_code=422, detail=str(e))

    if not extracted_text or not extracted_text.strip():
        raise HTTPException(
            status_code=422,
            detail="No readable text could be found in this file. It may be a scanned/image-only document."
        )

    # --- Gemini call with graceful fallback ---
    test_suite = run_test_generation(extracted_text)  # raises HTTPException(503, ...) on AI failure

    test_suites_collection.insert_one({
        "filename": file.filename,
        "extracted_text": extracted_text,
        "test_suite": test_suite,
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    return {
        "filename": file.filename,
        "test_suite": test_suite
    }


@router.get("/test-suites")
def get_test_suites(user: dict = Depends(require_role(["qa", "manager"]))):
    results = list(test_suites_collection.find({}, {"_id": 0}))
    return {"test_suites": results}