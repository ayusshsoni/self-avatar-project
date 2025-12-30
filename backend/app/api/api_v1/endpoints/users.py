from typing import Any, List
import logging
from fastapi import APIRouter, Body, Depends, HTTPException
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session
from app.crud import user as crud_user
from app.api import deps
from app.schemas.user import User, UserCreate, UserUpdate

logger = logging.getLogger(__name__)
router = APIRouter()

@router.post("/", response_model=User)
def create_user(
    *,
    db: Session = Depends(deps.get_db),
    user_in: UserCreate,
) -> Any:
    user = crud_user.get_user_by_email(db, email=user_in.email)
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this username already exists in the system.",
        )

    # Validate password before hashing (trim + enforce byte-length limit)
    pwd = user_in.password
    if not isinstance(pwd, str) or len(pwd) == 0:
        logger.warning("Create user failed: invalid password type or empty")
        raise HTTPException(status_code=400, detail="Password is required and must be a non-empty string")

    # Trim whitespace and then check byte length to avoid bcrypt errors
    trimmed = pwd.strip()
    byte_len = len(trimmed.encode('utf-8'))
    logger.debug("Password length (chars=%d, bytes=%d) for user=%s", len(trimmed), byte_len, user_in.email)
    if byte_len > 72:
        logger.warning("Password too long: %d bytes", byte_len)
        raise HTTPException(
            status_code=400,
            detail="Password must be 72 bytes or fewer",
        )

    # assign trimmed password back to model (safe with pydantic model)
    user_in.password = trimmed

    try:
        user = crud_user.create_user(db, user=user_in)
    except ValueError as e:
        # validation or hashing-related errors
        logger.exception("Error creating user: %s", e)
        raise HTTPException(status_code=400, detail=str(e))
    return user

@router.get("/me", response_model=User)
def read_user_me(
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    return current_user
