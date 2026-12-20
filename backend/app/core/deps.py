from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import get_db
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)
) -> User:
    """Token se pehchanta hai ke request kaun bhej raha hai."""
    error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Your session is invalid or has expired",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        member_id = payload.get("sub")
        if member_id is None:
            raise error
    except JWTError:
        raise error

    user = db.query(User).filter(User.member_id == member_id).first()
    if user is None or user.status != "approved":
        raise error
    return user


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Sirf admin ke liye raaste."""
    if current_user.role not in ("security_admin", "super_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only an admin can do this action",
        )
    return current_user