from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.models.user import User
from app.schemas.auth import LoginResponse, RegisterRequest, UserResponse


class AuthService:
    @staticmethod
    def _hash_password(password: str) -> str:
        return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    @staticmethod
    def _verify_password(password: str, password_hash: str) -> bool:
        try:
            return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
        except (ValueError, TypeError):
            return False

    @staticmethod
    def _create_access_token(user: User) -> str:
        now = datetime.now(timezone.utc)
        payload = {
            "sub": str(user.Id),
            "email": user.Email,
            "iat": now,
            "exp": now + timedelta(minutes=settings.jwt_expire_minutes),
        }
        return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)

    @staticmethod
    def decode_access_token(token: str) -> dict[str, object]:
        try:
            payload = jwt.decode(
                token,
                settings.jwt_secret_key,
                algorithms=[settings.jwt_algorithm],
            )
            if payload.get("sub") is None:
                raise jwt.InvalidTokenError
            return payload
        except jwt.PyJWTError as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            ) from exc

    @staticmethod
    def _to_user_response(user: User) -> UserResponse:
        return UserResponse(
            id=user.Id,
            name=user.Name,
            email=user.Email,
            created_at=user.CreatedAt,
        )

    def register(self, db: Session, request: RegisterRequest) -> UserResponse:
        name = request.name.strip()
        if not name:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Name is required",
            )

        email = str(request.email).lower()
        existing_user = db.scalar(select(User).where(User.Email == email))
        if existing_user is not None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is already registered",
            )

        user = User(
            Name=name,
            Email=email,
            PasswordHash=self._hash_password(request.password),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return self._to_user_response(user)

    def login(self, db: Session, email: str, password: str) -> LoginResponse:
        normalized_email = email.lower()
        user = db.scalar(select(User).where(User.Email == normalized_email))
        if user is None or not self._verify_password(password, user.PasswordHash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        return LoginResponse(
            access_token=self._create_access_token(user),
            token_type="bearer",
            user=self._to_user_response(user),
        )
