from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, extract

from app.database import get_db
from app.models.count import CountEntry
from app.models.user import User
from app.routes.counts import get_current_user
from app.utils.auth import hash_password, verify_password


router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


# ---------------------------------------------------------
# ADMIN ACCESS CHECK
# ---------------------------------------------------------

def check_admin(current_user: User):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )


# ---------------------------------------------------------
# 1. EXISTING MONTHLY TOTAL
# ---------------------------------------------------------

@router.get("/monthly-total")
def admin_monthly_total(
    month: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_admin(current_user)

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
        "total_durood": durood_total,
        "total_kalma": kalma_total,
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
# 2. ADMIN USERS
# ---------------------------------------------------------

@router.get("/users")
def admin_users(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_admin(current_user)

    users = (
        db.query(User)
        .order_by(User.created_at.desc())
        .all()
    )

    user_data = []

    for user in users:

        durood_total = (
            db.query(
                func.coalesce(func.sum(CountEntry.count), 0)
            )
            .filter(
                CountEntry.user_id == user.id,
                CountEntry.count_type == "durood"
            )
            .scalar()
        )

        kalma_total = (
            db.query(
                func.coalesce(func.sum(CountEntry.count), 0)
            )
            .filter(
                CountEntry.user_id == user.id,
                CountEntry.count_type == "kalma"
            )
            .scalar()
        )

        durood_total = int(durood_total or 0)
        kalma_total = int(kalma_total or 0)

        user_data.append({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "created_at": user.created_at,

            "durood": durood_total,
            "kalma": kalma_total,
            "total": durood_total + kalma_total
        })

    return {
        "total_users": len(users),
        "users": user_data
    }


# ---------------------------------------------------------
# 3. ADMIN DAILY RECORDS
# ---------------------------------------------------------

@router.get("/daily-records")
def admin_daily_records(
    date: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_admin(current_user)

    results = (
        db.query(
            User.id.label("user_id"),
            User.name,
            User.email,
            CountEntry.count_type,
            func.sum(CountEntry.count).label("total")
        )
        .join(
            CountEntry,
            CountEntry.user_id == User.id
        )
        .filter(
            CountEntry.date == date
        )
        .group_by(
            User.id,
            User.name,
            User.email,
            CountEntry.count_type
        )
        .order_by(User.name)
        .all()
    )

    users_data = {}

    for row in results:

        if row.user_id not in users_data:
            users_data[row.user_id] = {
                "user_id": row.user_id,
                "name": row.name,
                "email": row.email,
                "durood": 0,
                "kalma": 0,
                "daily_total": 0
            }

        total = int(row.total)

        if row.count_type == "durood":
            users_data[row.user_id]["durood"] = total

        elif row.count_type == "kalma":
            users_data[row.user_id]["kalma"] = total

        users_data[row.user_id]["daily_total"] += total

    records = list(users_data.values())

    return {
        "date": date,
        "total_durood": sum(item["durood"] for item in records),
        "total_kalma": sum(item["kalma"] for item in records),
        "grand_total": sum(item["daily_total"] for item in records),
        "records": records
    }


# ---------------------------------------------------------
# 4. ADMIN MONTHLY REPORTS
# ---------------------------------------------------------

@router.get("/monthly-reports")
def admin_monthly_reports(
    month: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_admin(current_user)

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
            User.id.label("user_id"),
            User.name,
            User.email,
            CountEntry.count_type,
            func.sum(CountEntry.count).label("total")
        )
        .join(
            CountEntry,
            CountEntry.user_id == User.id
        )
        .filter(
            extract("year", CountEntry.date) == year,
            extract("month", CountEntry.date) == month_number
        )
        .group_by(
            User.id,
            User.name,
            User.email,
            CountEntry.count_type
        )
        .order_by(User.name)
        .all()
    )

    users_data = {}

    for row in results:

        if row.user_id not in users_data:
            users_data[row.user_id] = {
                "user_id": row.user_id,
                "name": row.name,
                "email": row.email,
                "durood": 0,
                "kalma": 0,
                "monthly_total": 0
            }

        total = int(row.total)

        if row.count_type == "durood":
            users_data[row.user_id]["durood"] = total

        elif row.count_type == "kalma":
            users_data[row.user_id]["kalma"] = total

        users_data[row.user_id]["monthly_total"] += total

    reports = list(users_data.values())

    return {
        "month": month,
        "total_durood": sum(item["durood"] for item in reports),
        "total_kalma": sum(item["kalma"] for item in reports),
        "grand_total": sum(item["monthly_total"] for item in reports),
        "reports": reports
    }


# ---------------------------------------------------------
# 5. ADMIN DASHBOARD
# ---------------------------------------------------------

@router.get("/dashboard")
def admin_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_admin(current_user)

    total_users = db.query(User).count()

    total_durood = (
        db.query(func.coalesce(func.sum(CountEntry.count), 0))
        .filter(CountEntry.count_type == "durood")
        .scalar()
    )

    total_kalma = (
        db.query(func.coalesce(func.sum(CountEntry.count), 0))
        .filter(CountEntry.count_type == "kalma")
        .scalar()
    )

    return {
        "total_users": total_users,
        "total_durood": int(total_durood),
        "total_kalma": int(total_kalma),
        "grand_total": int(total_durood) + int(total_kalma)
    }
# ---------------------------------------------------------
# 6. ADMIN PROFILE
# ---------------------------------------------------------

@router.get("/profile")
def admin_profile(
    current_user: User = Depends(get_current_user)
):
    check_admin(current_user)

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
        "created_at": current_user.created_at
    }


# ---------------------------------------------------------
# 7. UPDATE ADMIN PROFILE
# ---------------------------------------------------------

@router.put("/profile")
def update_admin_profile(
    name: str,
    email: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_admin(current_user)

    name = name.strip()
    email = email.strip().lower()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name is required"
        )

    if not email:
        raise HTTPException(
            status_code=400,
            detail="Email is required"
        )

    existing_user = (
        db.query(User)
        .filter(
            User.email == email,
            User.id != current_user.id
        )
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered by another user"
        )

    current_user.name = name
    current_user.email = email

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Admin profile updated successfully",
        "user": {
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email,
            "role": current_user.role
        }
    }


# ---------------------------------------------------------
# 8. CHANGE ADMIN PASSWORD
# ---------------------------------------------------------

@router.put("/change-password")
def change_admin_password(
    current_password: str,
    new_password: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_admin(current_user)

    if not verify_password(
        current_password,
        current_user.password_hash
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    if len(new_password) < 6:
        raise HTTPException(
            status_code=400,
            detail="New password must be at least 6 characters"
        )

    current_user.password_hash = hash_password(new_password)

    db.commit()

    return {
        "message": "Admin password changed successfully"
    }