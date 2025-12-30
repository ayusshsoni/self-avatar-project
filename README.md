# Study From Yourself

A platform to generate personalized study lectures using your own voice and avatar.

## Prerequisites

- **Python 3.8+**
- **Node.js 18+**
- **FFMPEG**: Required for video generation.
  - Windows: `winget install -e --id Gyan.FFmpeg` (Restart terminal after install)
  - Mac: `brew install ffmpeg`
  - Linux: `sudo apt install ffmpeg`

## Quick Start

### 1. Backend (FastAPI)

Open a terminal in the `backend` directory:

```bash
cd backend
python -m venv venv
# Windows
.\venv\Scripts\activate
# Mac/Linux
# source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

The API will be available at `http://localhost:8001`.
Docs: `http://localhost:8001/docs` (OpenAPI JSON is at `http://localhost:8001/api/v1/openapi.json`)

To quickly verify the backend is reachable add a health check:
- GET `http://localhost:8001/health` should return `{"status":"ok"}`

If you want to start both servers in one step on Windows, run the PowerShell script from the repo root (adjust venv path if needed):

```powershell
.\run-dev.ps1
```

This will open two PowerShell windows: one for the backend (Uvicorn) and one for the frontend (Next.js).

### 2. Frontend (Next.js)

Open a **new** terminal in the `frontend` directory:

```bash
cd frontend
npm install
npm run dev -- -p 3001
```

The app will be available at `http://localhost:3001`.

## Features

1.  **Authentication**: Register and Login.
2.  **Notes**: Upload handwritten notes (Image/PDF).
3.  **OCR**: Automatically extracts text from notes.
4.  **Audio**: Generates audio lectures from text.
5.  **Video**: Creates video lectures.
6.  **Playback**: Dedicated lecture player.
