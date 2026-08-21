"""
Gemini prompt construction and the AI test-generation call, with quota/failure fallback.
Mirrors the pattern in ai_service.py (M1) for consistency.
"""
import os
import json
from dotenv import load_dotenv
import google.generativeai as genai
from google.api_core.exceptions import ResourceExhausted, GoogleAPICallError
from fastapi import HTTPException

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

GEMINI_MODEL_NAME = "gemini-3.5-flash-lite"
FALLBACK_TEST_SUITE = {
    "functionalTests": [],
    "negativeTests": [],
    "boundaryTests": [],
    "apiTests": [],
    "securityTests": [],
    "sqlValidationChecks": [],
    "performanceChecklist": [],
    "regressionChecklist": [],
}


def build_test_prompt(document_text: str) -> str:
    return f"""
You are a QA test engineer analyzing a software requirement document. Based on the text below, return a JSON object with exactly these eight fields:

- "functionalTests": an array of objects, each with "id" (e.g. "FT-01"), "title", "steps" (array of strings), and "expectedResult" — core happy-path functional test cases
- "negativeTests": an array of objects with the same shape as functionalTests ("id" e.g. "NT-01"), covering invalid inputs, missing required fields, and failure scenarios
- "boundaryTests": an array of objects with the same shape ("id" e.g. "BT-01"), covering edge values (min/max length, zero, empty, off-by-one, limits)
- "apiTests": an array of objects, each with "method", "endpoint", "description", and "expectedStatus" (HTTP status code), describing API-level test scenarios
- "securityTests": an array of strings describing security checks relevant to this requirement (e.g. auth bypass attempts, injection risks, authorization checks)
- "sqlValidationChecks": an array of strings describing database-level validation checks (constraints, data integrity, referential integrity)
- "performanceChecklist": an array of short strings, practical performance checks relevant to this feature
- "regressionChecklist": an array of short strings, existing behaviors/flows that should be re-verified after implementing this requirement

Respond with ONLY the JSON object, no markdown formatting, no explanation, no code fences.

Document text:
\"\"\"
{document_text}
\"\"\"
"""


def run_test_generation(document_text: str) -> dict:
    """
    Calls Gemini to generate a full test suite from the document text.
    Raises HTTPException(503, ...) with a structured, frontend-friendly detail
    if the AI call fails (quota exceeded or any other API/service error),
    instead of letting the raw exception bubble up as a 500.
    """
    try:
        model = genai.GenerativeModel(GEMINI_MODEL_NAME)
        prompt = build_test_prompt(document_text)
        response = model.generate_content(prompt)
        raw_reply = response.text.strip()
        raw_reply = raw_reply.replace("```json", "").replace("```", "").strip()

        try:
            return json.loads(raw_reply)
        except json.JSONDecodeError:
            return FALLBACK_TEST_SUITE

    except ResourceExhausted:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ai_quota_exceeded",
                "message": "The AI service has hit its usage quota for now. Please try again in a few minutes."
            }
        )
    except GoogleAPICallError:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ai_unavailable",
                "message": "The AI service is temporarily unavailable. Please try again shortly."
            }
        )
    except Exception:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "ai_unavailable",
                "message": "Something went wrong while generating tests. Please try again."
            }
        )