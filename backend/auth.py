"""
Auth: registration, login, password hashing, and JWT issuing.
"""
import os
from datetime import datetime, timedelta
from dotenv import load_dotenv
from fastapi import APIRouter
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import jwt
from fastapi import Header, HTTPException, Depends
from jose import JWTError

from db import users_collection

load_dotenv()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
JWT_SECRET = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = "HS256"

router = APIRouter()


class RegisterRequest(BaseModel):
    email: str
    password: str
    role: str = "developer"


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/register")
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


@router.post("/login")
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



def get_current_user(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")

    token = authorization.replace("Bearer ", "")

    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def require_role(allowed_roles: list):
    def role_checker(user: dict = Depends(get_current_user)):
        if user.get("role") not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail=f"Access denied. This resource requires one of these roles: {', '.join(allowed_roles)}."
            )
        return user
    return role_checker