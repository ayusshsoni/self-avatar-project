from typing import Optional
from datetime import datetime
from pydantic import BaseModel

class NoteBase(BaseModel):
    title: Optional[str] = None

class NoteCreate(NoteBase):
    title: str

class NoteUpdate(NoteBase):
    pass

class NoteInDBBase(NoteBase):
    id: int
    file_path: str
    recognized_text: Optional[str] = None
    audio_path: Optional[str] = None
    video_path: Optional[str] = None
    created_at: datetime
    user_id: int

    class Config:
        from_attributes = True

class Note(NoteInDBBase):
    pass
