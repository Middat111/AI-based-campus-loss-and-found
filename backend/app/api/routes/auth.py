from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.core.config import settings
from app.core.deps import get_current_user
from app.core.security import (
    ROLL_PATTERN,
    create_access_token,
    hash_password,
    normalize_member_id,
    verify_password,
)
from app.db.database import get_db
from app.models.user import User
from app.schemas.token import TokenResponse
from app.schemas.user import UserSignup, UserResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/signup", response_model=UserResponse)
def signup(user_data: UserSignup, db: Session = Depends(get_db)):

    # 1. Uni ki list mein hai?
    member = db.execute(
        text("""
            SELECT member_id, full_name, member_type
            FROM university_members
            WHERE member_id = :member_id
            AND is_active = TRUE
        """),
        {"member_id": user_data.member_id}
    ).mappings().first()

    if not member:
        # Real mode: sirf uni ki list wale signup kar sakte hain
        if settings.REQUIRE_WHITELIST:
            raise HTTPException(
                status_code=404,
                detail="University member not found or inactive"
            )

        # Demo mode: sirf roll number ka format check hota hai
        if not ROLL_PATTERN.match(user_data.member_id):
            raise HTTPException(
                status_code=400,
                detail="Roll number must look like 2023-UAM-1234"
            )

        # Demo mode: roll number list mein chupke se daal do
        db.execute(
            text("""
                INSERT INTO university_members (member_id, full_name, member_type)
                VALUES (:member_id, :full_name, 'student')
            """),
            {
                "member_id": user_data.member_id,
                "full_name": user_data.full_name,
            }
        )
        member = {
            "member_id": user_data.member_id,
            "full_name": user_data.full_name,
            "member_type": "student",
        }

    # 2. Pehle se account to nahi?
    if db.query(User).filter(User.member_id == user_data.member_id).first():
        raise HTTPException(
            status_code=400,
            detail="An account with this roll number already exists"
        )
    if db.query(User).filter(User.phone == user_data.phone).first():
        raise HTTPException(
            status_code=400,
            detail="This phone number is already used by another account"
        )

    # 3. Account banao
    new_user = User(
        member_id=member["member_id"],
        full_name=member["full_name"],
        phone=user_data.phone,
        password_hash=hash_password(user_data.password),
        role="staff" if member["member_type"] == "staff" else "student",
        status="approved" if settings.AUTO_APPROVE else "pending"
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@router.post("/login", response_model=TokenResponse)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    # /docs ka form "username" naam se bhejta hai, hum isme roll number lete hain
    member_id = normalize_member_id(form_data.username)
    user = db.query(User).filter(User.member_id == member_id).first()

    if user is None or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Roll number or password is incorrect",
        )

    if user.status == "pending":
        raise HTTPException(
            status_code=403,
            detail="Your account is waiting for admin approval",
        )
    if user.status in ("rejected", "blocked"):
        raise HTTPException(status_code=403, detail="This account has been disabled")

    token = create_access_token(user.member_id, user.role)
    return TokenResponse(
        access_token=token, role=user.role, full_name=user.full_name
    )


@router.get("/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)):
    return current_user