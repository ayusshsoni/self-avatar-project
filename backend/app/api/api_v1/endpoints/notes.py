import shutil
import os
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.orm import Session
from app.crud import note as crud_note
from app.api import deps
from app.schemas.note import Note, NoteCreate
from app.services.ocr import process_note_ocr

router = APIRouter()

UPLOAD_DIR = "uploads"

@router.post("/upload", response_model=Note)
def upload_note(
    *,
    db: Session = Depends(deps.get_db),
    title: str = Form(...),
    file: UploadFile = File(...),
    current_user = Depends(deps.get_current_active_user),
    background_tasks: BackgroundTasks,
) -> Any:
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)
    
    file_location = f"{UPLOAD_DIR}/{file.filename}"
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    note_in = NoteCreate(title=title)
    note = crud_note.create_user_note(db=db, note=note_in, user_id=current_user.id, file_path=file_location)
    
    background_tasks.add_task(process_note_ocr, db, note.id)
    
    return note

@router.post("/{note_id}/generate_audio", response_model=Note)
def generate_note_audio(
    note_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_active_user),
) -> Any:
    from app.services.tts import process_note_audio
    
    note = crud_note.get_notes(db, user_id=current_user.id) # Ideally get specific note
    # Simple check if note belongs to user
    found_note = db.query(crud_note.Note).filter(crud_note.Note.id == note_id, crud_note.Note.user_id == current_user.id).first()
    
    if not found_note:
        raise HTTPException(status_code=404, detail="Note not found")
        
    if not found_note.recognized_text:
        raise HTTPException(status_code=400, detail="No text found for this note. Please wait for OCR to complete.")

    background_tasks.add_task(process_note_audio, db, note_id)
    return found_note

@router.post("/{note_id}/generate_video", response_model=Note)
def generate_note_video(
    note_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_active_user),
) -> Any:
    from app.services.video import process_note_video
    
    # Simple check if note belongs to user
    found_note = db.query(crud_note.Note).filter(crud_note.Note.id == note_id, crud_note.Note.user_id == current_user.id).first()
    
    if not found_note:
        raise HTTPException(status_code=404, detail="Note not found")
        
    if not found_note.audio_path:
        raise HTTPException(status_code=400, detail="No audio found for this note. Please generate audio first.")

    background_tasks.add_task(process_note_video, db, note_id)
    return found_note

@router.get("/", response_model=List[Note])
def read_notes(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user = Depends(deps.get_current_active_user),
) -> Any:
    notes = crud_note.get_notes(db, skip=skip, limit=limit, user_id=current_user.id)
    return notes
