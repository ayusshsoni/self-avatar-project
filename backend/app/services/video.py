import ffmpeg
from sqlalchemy.orm import Session
from app.db.models.note import Note
import os

def process_note_video(db: Session, note_id: int):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note or not note.audio_path:
        return
    
    try:
        # Inputs
        audio_input = ffmpeg.input(note.audio_path)
        # Use a default avatar if none provided (for MVP, we just use the note image itself or a placeholder)
        # Let's use the note image itself as the "video" background for now to keep it simple
        image_input = ffmpeg.input(note.file_path, loop=1)
        
        # Output filename
        filename = f"video_{note_id}.mp4"
        output_path = f"uploads/{filename}"
        
        # Stitch
        # -shortest: finish encoding when the shortest input stream ends (audio)
        # -c:v libx264: video codec
        # -c:a aac: audio codec
        # -pix_fmt yuv420p: standard pixel format for compatibility
        (
            ffmpeg
            .output(image_input, audio_input, output_path, vcodec='libx264', acodec='aac', shortest=None, pix_fmt='yuv420p', t=get_audio_duration(note.audio_path))
            .overwrite_output()
            .run(quiet=True)
        )
        
        note.video_path = output_path
        db.add(note)
        db.commit()
    except Exception as e:
        print(f"Video Generation Failed for note {note_id}: {e}")

def get_audio_duration(file_path):
    try:
        probe = ffmpeg.probe(file_path)
        return float(probe['format']['duration'])
    except:
        return 10 # Default fallback
