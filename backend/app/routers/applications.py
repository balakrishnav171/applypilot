import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.models import User, Application, Resume, ApplicationStatus
from app.schemas.schemas import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationListResponse,
    ApplicationStatusUpdate,
)
from app.services.ai_service import ai_service

router = APIRouter(prefix="/api/applications", tags=["applications"])


@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def create_application(
    app_data: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Get user's current resume
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.created_at.desc())
        .first()
    )

    original_resume = resume.content if resume else ""

    # Run AI services
    rewritten_resume = ""
    cover_letter = ""
    ats_score = None
    ats_missing_keywords = None

    if original_resume:
        # 1) Score the ORIGINAL resume to discover the keyword gap
        initial_ats = ai_service.score_ats(original_resume, app_data.job_description)
        initial_missing = initial_ats.get("missing_keywords", []) or []

        # 2) Rewrite and explicitly weave the missing keywords into the new resume
        rewritten_resume = ai_service.rewrite_resume(
            original_resume,
            app_data.job_description,
            missing_keywords=initial_missing,
        )

        # 3) Cover letter based on the rewritten resume (tighter alignment with JD)
        cover_letter = ai_service.generate_cover_letter(
            rewritten_resume, app_data.job_description, app_data.company, app_data.role
        )

        # 4) Final ATS score on the REWRITTEN resume — this is what the user sees
        final_ats = ai_service.score_ats(rewritten_resume, app_data.job_description)
        ats_score = final_ats.get("score", 0)
        final_missing = final_ats.get("missing_keywords", []) or []
        ats_missing_keywords = json.dumps(final_missing)
    else:
        rewritten_resume = (
            "No resume uploaded yet. Please upload your resume first to get AI-tailored content."
        )
        cover_letter = (
            "No resume uploaded yet. Please upload your resume first to get a personalized cover letter."
        )

    application = Application(
        user_id=current_user.id,
        company=app_data.company,
        role=app_data.role,
        job_url=app_data.job_url,
        job_description=app_data.job_description,
        original_resume=original_resume,
        rewritten_resume=rewritten_resume,
        cover_letter=cover_letter,
        ats_score=ats_score,
        ats_missing_keywords=ats_missing_keywords,
        status=ApplicationStatus.applied,
        notes=app_data.notes,
    )
    db.add(application)
    db.commit()
    db.refresh(application)

    return ApplicationResponse.model_validate(application)


@router.get("", response_model=ApplicationListResponse)
def list_applications(
    status_filter: str = None,
    limit: int = 100,
    offset: int = 0,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Application).filter(Application.user_id == current_user.id)

    if status_filter and status_filter != "all":
        try:
            status_enum = ApplicationStatus(status_filter)
            query = query.filter(Application.status == status_enum)
        except ValueError:
            pass

    total = query.count()
    applications = (
        query.order_by(Application.applied_at.desc()).offset(offset).limit(limit).all()
    )

    return ApplicationListResponse(
        applications=[ApplicationResponse.model_validate(a) for a in applications],
        total=total,
    )


@router.get("/{application_id}", response_model=ApplicationResponse)
def get_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    application = (
        db.query(Application)
        .filter(Application.id == application_id, Application.user_id == current_user.id)
        .first()
    )
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )
    return ApplicationResponse.model_validate(application)


@router.patch("/{application_id}/status", response_model=ApplicationResponse)
def update_application_status(
    application_id: int,
    status_update: ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    application = (
        db.query(Application)
        .filter(Application.id == application_id, Application.user_id == current_user.id)
        .first()
    )
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )
    application.status = status_update.status
    application.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(application)
    return ApplicationResponse.model_validate(application)


@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    application = (
        db.query(Application)
        .filter(Application.id == application_id, Application.user_id == current_user.id)
        .first()
    )
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )
    db.delete(application)
    db.commit()
