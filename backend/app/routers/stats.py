from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.models import User, Application, ApplicationStatus
from app.schemas.schemas import StatsResponse

router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("", response_model=StatsResponse)
def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    applications = db.query(Application).filter(Application.user_id == current_user.id).all()

    total_applied = len(applications)

    # Count by status
    status_counts = {}
    for status in ApplicationStatus:
        status_counts[status.value] = sum(1 for a in applications if a.status == status)

    # Responses = responded + interview (excludes just applied/viewed/rejected)
    responses = status_counts.get("responded", 0) + status_counts.get("interview", 0)
    interviews = status_counts.get("interview", 0)

    response_rate = round((responses / total_applied * 100), 1) if total_applied > 0 else 0.0

    return StatsResponse(
        total_applied=total_applied,
        responses=responses,
        interviews=interviews,
        response_rate=response_rate,
        applications_by_status=status_counts,
    )
