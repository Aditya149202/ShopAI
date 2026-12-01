from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.services import auth_service

# auto_error=False lets us return our own 401 with the standard {"detail": ...} body.
bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Return the logged-in user from the Authorization header, or raise 401."""
    if credentials is None:
        raise auth_service.unauthorized("Not authenticated")

    user_id = auth_service.decode_access_token(credentials.credentials)
    user = auth_service.get_user_by_id(db, user_id)
    if user is None:
        raise auth_service.unauthorized("User not found")
    return user
