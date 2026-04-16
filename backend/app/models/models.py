from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum
from app.core.database import Base


class ApplicationStatus(str, enum.Enum):
    applied = "applied"
    viewed = "viewed"
    responded = "responded"
    interview = "interview"
    rejected = "rejected"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="user", cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="resumes")


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    company = Column(String(255), nullable=False)
    role = Column(String(255), nullable=False)
    job_url = Column(String(1000), nullable=True)
    job_description = Column(Text, nullable=False)
    original_resume = Column(Text, nullable=True)
    rewritten_resume = Column(Text, nullable=True)
    cover_letter = Column(Text, nullable=True)
    ats_score = Column(Integer, nullable=True)
    ats_missing_keywords = Column(Text, nullable=True)  # JSON string
    status = Column(
        Enum(ApplicationStatus),
        default=ApplicationStatus.applied,
        nullable=False,
    )
    applied_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
    notes = Column(Text, nullable=True)

    user = relationship("User", back_populates="applications")
