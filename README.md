# Resume Tailor App
Full-stack resume tailoring tool with a Vite/React front end and Flask backend. It keeps a fixed base resume (root `base_resume.txt`), parses a job description, streams a tailored resume with OpenAI Responses API, and exports PDFs with ReportLab.

## Project Structure
```
resume_tailor_app/
  base_resume.txt
  .env.example
  README.md
  backend/
    app.py
    requirements.txt
    services/
      prompt_builder.py
      resume_generator.py
      jd_parser.py
      pdf_exporter.py
      resume_rules.py
  frontend/
    package.json
    vite.config.js
    index.html
    src/
      main.jsx
      App.jsx
      api.js
      styles.css
      components/
        Toolbar.jsx
        ResumePane.jsx
        StatusBar.jsx
```

## Setup
1) Clone or copy this folder.
2) Duplicate `.env.example` to `.env` in `backend/` or project root and set `OPENAI_API_KEY`.

### Backend
```bash
cd resume_tailor_app/backend
python -m venv .venv
. .venv/Scripts/activate  # Windows
pip install -r requirements.txt
python app.py
```
The API runs on http://localhost:5000.

### Frontend
```bash
cd resume_tailor_app/frontend
npm install
npm run dev
```
The dev server runs on http://localhost:5173 and proxies /api to the Flask backend.

## Quick Start (Windows PowerShell)
```powershell
# backend
cd resume_tailor_app/backend
python -m venv .venv
. .venv/Scripts/activate
pip install -r requirements.txt
$env:OPENAI_API_KEY="sk-..."   # set your key
python app.py                  # starts on http://localhost:5000

# new terminal for frontend
cd ../frontend
npm install
npm run dev                    # opens http://localhost:5173
```

## Quick Start (macOS/Linux)
```bash
cd resume_tailor_app/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export OPENAI_API_KEY="sk-..."
python app.py  # http://localhost:5000

# new terminal
cd ../frontend
npm install
npm run dev    # http://localhost:5173
```

## Using the App
1. The left pane auto-loads `base_resume.txt` (source of truth). You can edit it for this session; the file on disk is unchanged.
2. Enter a job title (required), optionally paste a job description, and choose a resume type (WordPress, Manager, Lead, Freelance, General).
3. Click **Generate Resume**. The app parses the job, shows signals in the status bar, then streams the tailored resume into the middle pane.
4. Click **Cover Letter** to produce a matching letter in the third pane.
5. Click **ATS Score** to see keyword match %, matched, and missing terms under the panes.
6. Export PDF downloads `tailored_resume.pdf` (falls back to base resume if none generated). Copy copies the generated resume text.

## Prompt Rules Location
- `backend/services/resume_rules.py`: Allowed/forbidden changes, required section order, resume type focus cues.
- `backend/services/prompt_builder.py`: Builds messages for parsing, resume generation (with resume type), and cover letter prompts.

## Streaming Details
- Frontend uses Fetch streaming with `ReadableStream` + `TextDecoder` to append chunks to the right pane as they arrive.
- Backend uses OpenAI Responses API with `stream=True` and forwards `response.output_text.delta` chunks as plain text.

## PDF Export
- Implemented in `backend/services/pdf_exporter.py` using ReportLab.
- Preserves line breaks; detects bullet lines and applies hanging bullet indentation for wrapped lines.

## Notes on Data Integrity
- Base resume is the factual source; no new companies, dates, or education are added.
- Section order and headings are preserved.
- Only wording/emphasis is tailored to the target role.

## New API routes
- `POST /api/generate_cover_letter`
- `POST /api/ats_score`

## Troubleshooting
- If you see `[ERROR] ...` in the stream, check `OPENAI_API_KEY` and network connectivity.
- Empty job title returns HTTP 400.
- PDF export with empty text returns a clear JSON error.
