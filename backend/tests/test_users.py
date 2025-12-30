import json
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.main import app
from app.db.base import Base
from app.api import deps
from app.db.session import SessionLocal
from app.db.models.user import User
from app.core import security

# Create an in-memory SQLite database for testing
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[deps.get_db] = override_get_db


def setup_module(module):
    # create tables
    Base.metadata.create_all(bind=engine)


def teardown_module(module):
    Base.metadata.drop_all(bind=engine)


client = TestClient(app)


def test_create_user_password_too_long():
    long_password = "a" * 100  # 100 chars, definitely > 72 bytes
    payload = {"email": "longpass@example.com", "password": long_password, "full_name": "Long Pass"}

    response = client.post("/api/v1/users/", json=payload)
    assert response.status_code == 400
    data = response.json()
    assert data["detail"] == "Password must be 72 bytes or fewer"


def test_create_user_hashes_password_only():
    password = "safepass123"
    payload = {"email": "safe@example.com", "password": password, "full_name": "Safe User"}

    response = client.post("/api/v1/users/", json=payload)
    assert response.status_code == 200

    # verify user exists in DB and password is hashed
    db = TestingSessionLocal()
    user = db.query(User).filter(User.email == payload["email"]).first()
    assert user is not None
    assert user.email == payload["email"]
    assert user.full_name == payload["full_name"]
    # hashed_password should not equal raw password
    assert user.hashed_password != password
    # verify hash matches the password using security.verify_password
    assert security.verify_password(password, user.hashed_password)
    db.close()