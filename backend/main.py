from fastapi import FastAPI, UploadFile, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
import os
from datetime import datetime, timezone
import google.generativeai as genai
from dotenv import load_dotenv

from db import analyses_collection
from document_utils import (
    is_allowed_extension,
    get_extension,
    extract_text,
    UnreadableFileError,
    UPLOAD_DIR,
    MAX_FILE_SIZE_BYTES,
)
from ai_service import run_analysis
import auth
from auth import require_role
import test_routes

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Auth routes (/register, /login) live in auth.py
app.include_router(auth.router)

# M2 routes (/generate-tests, /test-suites) live in test_routes.py
app.include_router(test_routes.router)


@app.get("/")
def read_root():
    return {"message": "Hello from FastAPI"}


@app.post("/upload")
async def upload_file(file: UploadFile, user: dict = Depends(require_role(["developer"]))):
    # --- 1. Reject unsupported file types cleanly ---
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file selected.")

    if not is_allowed_extension(file.filename):
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{get_extension(file.filename) or 'unknown'}'. "
                   f"Please upload a .pdf, .docx, or .txt file."
        )

    # --- 2. Read into memory first so we can check size before writing to disk ---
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

    # --- 3. Handle empty/corrupted files gracefully during parsing ---
    try:
        extracted_text = extract_text(file_path)
    except UnreadableFileError as e:
        raise HTTPException(status_code=422, detail=str(e))

    if not extracted_text or not extracted_text.strip():
        raise HTTPException(
            status_code=422,
            detail="No readable text could be found in this file. It may be a scanned/image-only document."
        )

    # --- 4. Gemini call with a graceful fallback instead of a 500/broken page ---
    analysis = run_analysis(extracted_text)  # raises HTTPException(503, ...) on AI failure

    analyses_collection.insert_one({
        "filename": file.filename,
        "extracted_text": extracted_text,
        "analysis": analysis,
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    return {
        "filename": file.filename,
        "extracted_text": extracted_text,
        "analysis": analysis
    }


@app.get("/analyses")
def get_analyses(user: dict = Depends(require_role(["developer", "manager"]))):
    results = list(analyses_collection.find({}, {"_id": 0}))
    return {"analyses": results}

@app.get("/test-gemini")
def test_gemini():
    model = genai.GenerativeModel("gemini-flash-latest")
    response = model.generate_content("Say hello in one short sentence.")
    return {"reply": response.text}