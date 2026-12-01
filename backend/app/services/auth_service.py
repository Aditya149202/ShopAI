from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.models import User
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)

# bcrypt only uses the first 72 bytes of a password, so longer ones are rejected.
MAX_PASSWORD_BYTES = 72


def unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def to_user_response(user: User) -> UserResponse:
    return UserResponse(id=user.Id, name=user.Name, email=user.Email)


# ---------- Passwords ----------

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except ValueError:
        return False


# ---------- JWT (HS256) ----------

def create_access_token(user: User) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user.Id),
        "email": user.Email,
        "iat": now,
        "exp": now + timedelta(minutes=settings.jwt_expire_minutes),
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> int:
    """Return the user id stored in the token, or raise 401."""
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
            options={"require": ["sub", "iat", "exp"]},
        )
        return int(payload["sub"])
    except jwt.ExpiredSignatureError:
        raise unauthorized("Token has expired")
    except (jwt.PyJWTError, ValueError, KeyError):
        raise unauthorized("Invalid token")


# ---------- Users ----------

def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.get(User, user_id)


def register_user(db: Session, data: RegisterRequest) -> UserResponse:
    email = data.email.strip().lower()

    if len(data.password.encode("utf-8")) > MAX_PASSWORD_BYTES:
        raise HTTPException(status_code=400, detail="Password is too long")

    duplicate_error = HTTPException(
        status_code=400, detail="An account with this email already exists"
    )
    if db.scalar(select(User).where(User.Email == email)) is not None:
        raise duplicate_error

    user = User(Name=data.name, Email=email, PasswordHash=hash_password(data.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        # Two requests registered the same email at the same moment.
        db.rollback()
        raise duplicate_error
    db.refresh(user)
    return to_user_response(user)


def login_user(db: Session, data: LoginRequest) -> TokenResponse:
    email = data.email.strip().lower()
    user = db.scalar(select(User).where(User.Email == email))

    if user is None or not verify_password(data.password, user.PasswordHash):
        raise unauthorized("Invalid email or password")

    return TokenResponse(
        access_token=create_access_token(user),
        user=to_user_response(user),
    )
