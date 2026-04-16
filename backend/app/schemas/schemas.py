from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import datetime
from app.models.models import ApplicationStatus


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ── Resume ────────────────────────────────────────────────────────────────────

class ResumeResponse(BaseModel):
    id: int
    user_id: int
    filename: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Applications ──────────────────────────────────────────────────────────────

class ApplicationCreate(BaseModel):
    company: str
    role: str
    job_url: Optional[str] = None
    job_description: str
    notes: Optional[str] = None


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus


class ATSResult(BaseModel):
    score: int
    missing_keywords: List[str]
    message: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: int
    user_id: int
    company: str
    role: str
    job_url: Optional[str]
    job_description: str
    original_resume: Optional[str]
    rewritten_resume: Optional[str]
    cover_letter: Optional[str]
    ats_score: Optional[int]
    ats_missing_keywords: Optional[str]
    status: ApplicationStatus
    applied_at: datetime
    updated_at: datetime
    notes: Optional[str]

    model_config = {"from_attributes": True}


class ApplicationListResponse(BaseModel):
    applications: List[ApplicationResponse]
    total: int


# ── Stats ─────────────────────────────────────────────────────────────────────

class StatsResponse(BaseModel):
    total_applied: int
    responses: int
    interviews: int
    response_rate: float
    applications_by_status: dict
