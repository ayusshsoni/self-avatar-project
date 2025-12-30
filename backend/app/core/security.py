from datetime import datetime, timedelta
from typing import Any, Union
from jose import jwt
from passlib.context import CryptContext
from app.core.config import settings

# Use bcrypt_sha256 to support arbitrary-length passwords safely.
# bcrypt_sha256 hashes the password with SHA-256 first, which avoids bcrypt's 72-byte limit.
pwd_context = CryptContext(schemes=["bcrypt_sha256", "bcrypt"], deprecated="auto")


def create_access_token(subject: Union[str, Any], expires_delta: timedelta = None) -> str:
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plaintext password against a stored hash."""
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Create a password hash using bcrypt_sha256 (safe for long passwords).

    Force the scheme to `bcrypt_sha256` so hashing won't fall back to plain `bcrypt` and trigger
    the 72-byte limit errors.

    Defensive check: ensure `password` is a plain string (not an object/dict), otherwise raise
    a ValueError so upstream routes return a clear 400 instead of a 500 during hashing.
    """
    if not isinstance(password, str):
        raise ValueError("Password must be a string")
    return pwd_context.hash(password, scheme='bcrypt_sha256')
