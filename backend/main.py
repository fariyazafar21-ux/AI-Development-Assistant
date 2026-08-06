from fastapi import FastAPI, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os
import json
from pypdf import PdfReader
from docx import Document
from dotenv import load_dotenv
from pymongo import MongoClient
import google.generativeai as genai
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta
from pydantic import BaseModel

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

mongo_client = MongoClient(os.getenv("MONGODB_URI"))
db = mongo_client["ai_dev_assistant"]
analyses_collection = db["analyses"]
users_collection = db["users"]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
JWT_SECRET = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = "HS256"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class RegisterRequest(BaseModel):
    email: str
    password: str
    role: str = "developer"

class LoginRequest(BaseModel):
    email: str
    password: str

@app.get("/")
def read_root():
    return {"message": "Hello from FastAPI"}

def extract_text(file_path: str) -> str:
    if file_path.endswith(".txt"):
        with open(file_path, "r", encoding="utf-8") as f:
            return f.read()

    elif file_path.endswith(".pdf"):
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text

    elif file_path.endswith(".docx"):
        doc = Document(file_path)
        return "\n".join([para.text for para in doc.paragraphs])

    return "Unsupported file type for text extraction."

def build_analysis_prompt(document_text: str) -> str:
    return f"""
You are a requirements analyst. Read the following document text and respond ONLY with valid JSON, no extra text, no markdown formatting, in exactly this shape:

{{
  "summary": "a short 2-3 sentence summary of what this document describes",
  "acceptanceCriteria": ["criterion 1", "criterion 2", "criterion 3"],
  "apis": [
    {{"method": "POST", "path": "/example", "description": "what this endpoint does"}}
  ],
  "dbTables": [
    {{"name": "table_name", "fields": "field1, field2, field3"}}
  ],
  "tasks": ["task 1", "task 2", "task 3"]
}}

Base the APIs, DB tables, and tasks on what this document actually implies is needed to build it.

Document text:
{document_text}
"""

@app.post("/upload")
async def upload_file(file: UploadFile):
    file_path = os.path.join("uploads", file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    extracted_text = extract_text(file_path)

    model = genai.GenerativeModel("gemini-flash-latest")
    prompt = build_analysis_prompt(extracted_text)
    response = model.generate_content(prompt)

    raw_reply = response.text.strip()
    raw_reply = raw_reply.replace("```json", "").replace("```", "").strip()

    try:
        analysis = json.loads(raw_reply)
    except json.JSONDecodeError:
        analysis = {"summary": "Could not parse AI response.", "acceptanceCriteria": []}

    analyses_collection.insert_one({
        "filename": file.filename,
        "extracted_text": extracted_text,
        "analysis": analysis
    })

    return {
        "filename": file.filename,
        "extracted_text": extracted_text,
        "analysis": analysis
    }

@app.get("/analyses")
def get_analyses():
    results = list(analyses_collection.find({}, {"_id": 0}))
    return {"analyses": results}

@app.get("/test-gemini")
def test_gemini():
    model = genai.GenerativeModel("gemini-flash-latest")
    response = model.generate_content("Say hello in one short sentence.")
    return {"reply": response.text}

@app.post("/register")
def register(request: RegisterRequest):
    existing_user = users_collection.find_one({"email": request.email})
    if existing_user:
        return {"error": "Email already registered"}

    hashed_password = pwd_context.hash(request.password)

    users_collection.insert_one({
        "email": request.email,
        "password": hashed_password,
        "role": request.role
    })

    return {"message": "User registered successfully"}

@app.post("/login")
def login(request: LoginRequest):
    user = users_collection.find_one({"email": request.email})
    if not user:
        return {"error": "Invalid email or password"}

    if not pwd_context.verify(request.password, user["password"]):
        return {"error": "Invalid email or password"}

    token_data = {
        "sub": user["email"],
        "role": user["role"],
        "exp": datetime.utcnow() + timedelta(hours=8)
    }
    token = jwt.encode(token_data, JWT_SECRET, algorithm=JWT_ALGORITHM)

    return {"access_token": token, "role": user["role"]}