import easyocr
from sqlalchemy.orm import Session
from app.db.models.note import Note

# Initialize reader once (it loads the model)
# Using CPU for now to avoid CUDA complexity in this environment, but GPU is recommended for prod
reader = easyocr.Reader(['en']) 

def process_note_ocr(db: Session, note_id: int):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        return
    
    try:
        # Detail=0 for simple paragraph output
        result = reader.readtext(note.file_path, detail=0) 
        text = "\n".join(result)
        
        note.recognized_text = text
        db.add(note)
        db.commit()
    except Exception as e:
        print(f"OCR Failed for note {note_id}: {e}")
