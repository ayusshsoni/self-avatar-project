from gtts import gTTS
from sqlalchemy.orm import Session
from app.db.models.note import Note
import os

def process_note_audio(db: Session, note_id: int):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note or not note.recognized_text:
        return
    
    try:
        # Generate audio
        tts = gTTS(text=note.recognized_text, lang='en')
        
        # Save file
        filename = f"audio_{note_id}.mp3"
        file_path = f"uploads/{filename}"
        tts.save(file_path)
        
        note.audio_path = file_path
        db.add(note)
        db.commit()
    except Exception as e:
        print(f"TTS Failed for note {note_id}: {e}")
