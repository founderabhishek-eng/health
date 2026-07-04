# Health Monitor

Personal & family blood test analysis powered by AI (Claude or MedGemma).

## What it does

1. Add family members with basic health info
2. Upload a blood test report (PDF or image)
3. AI extracts all biomarkers and analyses them
4. Interactive dashboard shows: normal/high/low status, reference ranges, AI summary, and recommendations

---

## Setup

### 1. Backend

```bash
cd backend

# Create and activate venv
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Copy env file and fill in your API key
copy .env.example .env
# Edit .env — set ANTHROPIC_API_KEY=sk-ant-...

# Start server
uvicorn app.main:app --reload
# Runs on http://localhost:8000
```

### 2. Frontend

```bash
cd web
npm install
npm run dev
# Runs on http://localhost:3000
```

---

## Using MedGemma (local, free, private)

See [MEDGEMMA.md](./MEDGEMMA.md) for full setup.

Quick version:
1. Install Ollama → `ollama pull medgemma`
2. In `backend/.env` set `LLM_PROVIDER=medgemma`
3. Done — no API key needed, runs 100% locally

---

## Project structure

```
backend/
  app/
    main.py                    # FastAPI app entry point
    routes/
      auth.py                  # /auth/signup, /auth/login
      family.py                # /family/ CRUD
      reports.py               # /reports/upload, /reports/{id}
    models/
      user.py
      family.py
      medical_report.py
    services/
      text_extractor.py        # PDF + image → text
      llm/
        base.py                # Abstract LLMAnalyzer + prompt
        claude_analyzer.py     # Claude (Anthropic API)
        medgemma_analyzer.py   # MedGemma (Ollama or HuggingFace)
        factory.py             # get_analyzer() based on LLM_PROVIDER env var

web/
  app/
    page.tsx                   # Landing (login / signup)
    dashboard/page.tsx         # Main dashboard after login
    family/page.tsx            # Family member management
    family/[id]/page.tsx       # Member profile + organ sections
    family/[id]/reports/page.tsx          # Upload form + past reports
    family/[id]/reports/[reportId]/page.tsx  # Blood test analysis dashboard
```
Author 
Abhishek Dala 
Abhishek Aggarwal
