from typing import List
from sqlalchemy.orm import Session
from app.db.models.note import Note
from app.schemas.note import NoteCreate

def get_notes(db: Session, skip: int = 0, limit: int = 100, user_id: int = 0):
    return db.query(Note).filter(Note.user_id == user_id).offset(skip).limit(limit).all()

def create_user_note(db: Session, note: NoteCreate, user_id: int, file_path: str):
    db_note = Note(**note.dict(), user_id=user_id, file_path=file_path)
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note
