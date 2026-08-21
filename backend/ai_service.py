"""
Gemini prompt construction and the AI analysis call, with quota/failure fallback.
"""
import os
import json
from dotenv import load_dotenv
import google.generativeai as genai
from google.api_core.exceptions import ResourceExhausted, GoogleAPICallError
from fastapi import HTTPException

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))


class AnalyzerService:
    def __init__(self):
        self.model_name = "gemini-flash-latest"
        self.model = genai.GenerativeModel(self.model_name)

        # Dev-only escape hatch: set USE_MOCK_AI=true in .env to skip real
        # Gemini calls and get canned data back instantly, without using quota.
        self.use_mock = os.getenv("USE_MOCK_AI", "false").lower() == "true"

        self.mock_analysis = {
            "summary": "This is mock data (USE_MOCK_AI=true in .env) â€” an e-commerce platform allowing "
                       "users to browse products, manage a cart, place orders, and track deliveries.",
            "acceptanceCriteria": [
                "User can register and log in with email/password",
                "User can add and remove items from a shopping cart",
                "User can complete checkout and place an order",
                "User can view order status and tracking history",
            ],
            "apis": [
                {"method": "POST", "path": "/login", "description": "Authenticate a user and issue a session token"},
                {"method": "GET", "path": "/products", "description": "List available products"},
                {"method": "POST", "path": "/cart", "description": "Add an item to the cart"},
                {"method": "POST", "path": "/orders", "description": "Place a new order from the current cart"},
            ],
            "dbTables": [
                {"name": "users", "attributes": ["id: uuid [PK]", "email: string", "password_hash: string", "created_at: timestamp"]},
                {"name": "products", "attributes": ["id: uuid [PK]", "name: string", "price: decimal", "stock: integer"]},
                {"name": "orders", "attributes": ["id: uuid [PK]", "user_id: uuid [FK -> users.id]", "status: string", "created_at: timestamp"]},
            ],
            "tasks": [
                "Frontend: Build product listing and cart UI",
                "Backend: Implement checkout and order-status endpoints",
                "Database: Design orders/order_items schema with foreign keys",
            ],
            "missingRequirements": [
                "No mention of payment failure handling",
                "Unclear whether guest checkout (no account) is supported",
            ],
            "diagram": "sequenceDiagram\n    participant U as User\n    participant F as Frontend\n    participant B as Backend\n    U->>F: Add item to cart\n    F->>B: POST /cart\n    B-->>F: Cart updated\n    U->>F: Checkout\n    F->>B: POST /orders\n    B-->>F: Order confirmed",
            "complexity": {"level": "Medium", "reasoning": "Mock data â€” standard CRUD with auth and order workflow."}
        }

        self.fallback_analysis = {
            "summary": "Could not parse AI response.",
            "acceptanceCriteria": [],
            "apis": [],
            "dbTables": [],
            "tasks": [],
            "missingRequirements": [],
            "diagram": "",
            "complexity": {"level": "Unknown", "reasoning": "AI response could not be parsed."}
        }

    def build_prompt(self, document_text: str) -> str:
        return f"""
You are analyzing a software requirement document for a development team. Based on the text below, return a JSON object with exactly these eight fields:

- "summary": a concise 2-3 sentence summary of what the requirement is asking for
- "acceptanceCriteria": an array of specific, testable acceptance criteria derived directly from the requirement
- "apis": an array of objects, each with "method", "path", and "description" fields, describing the API endpoints needed to implement this
- "dbTables": an array of objects representing the required database entities, properly normalized. Each object must have exactly two fields:
    - "name": the table/collection name in plural lowercase snake_case (e.g., "users", "login_attempts")
    - "attributes": an array of strings detailing the schema in the format "field_name: type [Constraints]". You MUST include:
        - A primary key (e.g., "id: uuid [PK]")
        - Necessary foreign keys to establish relationships (e.g., "user_id: uuid [FK -> users.id]")
        - Core data fields inferred from the requirement
        - Standard audit timestamps (e.g., "created_at: timestamp", "updated_at: timestamp")
- "tasks": an array of concrete, step-by-step development tasks (Frontend, Backend, and Database) required to build this
- "missingRequirements": an array of edge cases, security risks, or missing logical flows in the requirement that need clarification
- "diagram": a valid Mermaid.js "sequenceDiagram" string showing the main user flow implied by this requirement (start the string with "sequenceDiagram" on its own line, use simple participant names, no markdown fences around it)
- "complexity": an object with exactly two fields: "level" (one of "Low", "Medium", "High") and "reasoning" (one short sentence explaining why)

Respond with ONLY the JSON object, no markdown formatting, no explanation, no code fences.

Document text:
\"\"\"
{document_text}
\"\"\"
"""

    def run_analysis(self, document_text: str) -> dict:
        """
        Calls Gemini to analyze the document text and returns a parsed analysis dict.
        Raises HTTPException(503, ...) with a structured, frontend-friendly detail
        if the AI call fails (quota exceeded or any other API/service error).
        """
        if self.use_mock:
            return self.mock_analysis

        try:
            prompt = self.build_prompt(document_text)
            response = self.model.generate_content(prompt)
            raw_reply = response.text.strip()
            raw_reply = raw_reply.replace("```json", "").replace("```", "").strip()

            try:
                return json.loads(raw_reply)
            except json.JSONDecodeError:
                return self.fallback_analysis

        except ResourceExhausted:
            raise HTTPException(
                status_code=503,
                detail={
                    "error": "ai_quota_exceeded",
                    "message": "The AI service has hit its usage quota for now. Please try again in a few minutes."                }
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
                    "message": "Something went wrong while analyzing this document. Please try again."
                }
            )