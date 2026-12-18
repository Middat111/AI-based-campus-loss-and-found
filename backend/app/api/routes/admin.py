from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import require_admin
from app.db.database import get_db
from app.models.user import User
from app.schemas.user import UserResponse

router = APIRouter(prefix="/admin", tags=["Admin"])


def change_status(user_id: int, new_status: str, db: Session) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User nahi mila")
    if user.role in ("security_admin", "super_admin"):
        raise HTTPException(
            status_code=400, detail="Admin account ka status nahi badla ja sakta"
        )
    user.status = new_status
    db.commit()
    db.refresh(user)
    return user


@router.get("/users/pending", response_model=list[UserResponse])
def pending_users(
    db: Session = Depends(get_db), admin: User = Depends(require_admin)
):
    return (
        db.query(User)
        .filter(User.status == "pending")
        .order_by(User.created_at)
        .all()
    )


@router.patch("/users/{user_id}/approve", response_model=UserResponse)
def approve_user(
    user_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)
):
    return change_status(user_id, "approved", db)


@router.patch("/users/{user_id}/reject", response_model=UserResponse)
def reject_user(
    user_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)
):
    return change_status(user_id, "rejected", db)


@router.patch("/users/{user_id}/block", response_model=UserResponse)
def block_user(
    user_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)
):
    return change_status(user_id, "blocked", db)