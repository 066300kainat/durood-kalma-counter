from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, extract

from app.database import get_db
from app.models.count import CountEntry
from app.models.user import User
from app.schemas.count import CountCreate, CountResponse
from app.utils.auth import decode_access_token

from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials


router = APIRouter(
    prefix="/counts",
    tags=["Counts"]
)

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    payload = decode_access_token(token)

    if not payload:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )

    user = db.query(User).filter(
        User.id == int(user_id)
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return user


@router.post(
    "",
    response_model=CountResponse
)
def add_count(
    count_data: CountCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if count_data.count_type not in ["durood", "kalma"]:
        raise HTTPException(
            status_code=400,
            detail="count_type must be durood or kalma"
        )

    if count_data.count <= 0:
        raise HTTPException(
            status_code=400,
            detail="Count must be greater than 0"
        )

    entry = CountEntry(
        user_id=current_user.id,
        count_type=count_data.count_type,
        count=count_data.count,
        date=count_data.date
    )

    db.add(entry)
    db.commit()
    db.refresh(entry)

    return entry


@router.get("/monthly")
def monthly_counts(
    month: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        year, month_number = map(
            int,
            month.split("-")
        )
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Month must be in YYYY-MM format"
        )

    results = (
        db.query(
            CountEntry.date,
            CountEntry.count_type,
            func.sum(CountEntry.count).label("total")
        )
        .filter(
            CountEntry.user_id == current_user.id,
            extract("year", CountEntry.date) == year,
            extract("month", CountEntry.date) == month_number
        )
        .group_by(
            CountEntry.date,
            CountEntry.count_type
        )
        .order_by(
            CountEntry.date.desc()
        )
        .all()
    )

    daily_data = {}

    durood_total = 0
    kalma_total = 0

    for row in results:

        date_key = str(row.date)

        if date_key not in daily_data:
            daily_data[date_key] = {
                "durood": 0,
                "kalma": 0,
                "daily_total": 0
            }

        total = int(row.total)

        daily_data[date_key][row.count_type] = total
        daily_data[date_key]["daily_total"] += total

        if row.count_type == "durood":
            durood_total += total

        elif row.count_type == "kalma":
            kalma_total += total

    return {
        "month": month,
        "monthly_durood": durood_total,
        "monthly_kalma": kalma_total,
        "grand_total": durood_total + kalma_total,
        "daily_breakdown": [
            {
                "date": day,
                **data
            }
            for day, data in daily_data.items()
        ]
    }
# ---------------------------------------------------------
# DAILY COUNTS
# ---------------------------------------------------------

@router.get("/daily")
def daily_counts(
    record_date: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        selected_date = date.fromisoformat(record_date)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Date must be in YYYY-MM-DD format"
        )

    results = (
        db.query(
            CountEntry.count_type,
            func.sum(CountEntry.count).label("total")
        )
        .filter(
            CountEntry.user_id == current_user.id,
            CountEntry.date == selected_date
        )
        .group_by(
            CountEntry.count_type
        )
        .all()
    )

    durood = 0
    kalma = 0

    for row in results:

        if row.count_type == "durood":
            durood = int(row.total)

        elif row.count_type == "kalma":
            kalma = int(row.total)

    return {
        "date": record_date,
        "durood": durood,
        "kalma": kalma,
        "total": durood + kalma
    }