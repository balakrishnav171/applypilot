# ApplyPilot — AI-Powered Job Hunting Application

ApplyPilot is a full-stack AI-powered job application assistant. Upload your resume, paste any job description, and get a tailored resume, personalized cover letter, and ATS score in seconds — all powered by Groq AI.

## Project Structure

```
jobhuntingwithai/
├── frontend/          # React + Vite app (landing page + dashboard)
├── backend/           # FastAPI backend (AI, auth, applications)
├── src/               # Original landing page (standalone)
└── docker-compose.yml
```

## Quick Start

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your GROQ_API_KEY (get one free at console.groq.com)
python main.py
# API running at http://localhost:8000
# Docs at http://localhost:8000/docs
```

### Frontend (new full app with dashboard)

```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:5173
```

### Original Landing Page (existing)

```bash
# From root directory
npm install
npm run dev
# Landing page at http://localhost:5173
```

### Docker (both services)

```bash
cp backend/.env.example backend/.env
# Add GROQ_API_KEY to backend/.env
docker-compose up --build
```

## Features

- **AI Resume Rewriter** — tailors your resume to each job description using Groq LLaMA3
- **Cover Letter Generator** — personalized cover letter per application
- **ATS Scorer** — scores resume match 0-100 with missing keywords
- **Application Tracker** — track status: applied, viewed, responded, interview, rejected
- **JWT Authentication** — secure user accounts with bcrypt passwords
- **PDF Resume Parser** — upload PDF, extract text automatically

## Environment Variables

Create `backend/.env`:

```env
GROQ_API_KEY=your-groq-api-key-here
GROQ_MODEL=llama3-70b-8192
SECRET_KEY=your-secret-key-change-in-production
DATABASE_URL=sqlite:///./applypilot.db
```

Get a free Groq API key at [console.groq.com](https://console.groq.com)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login, get JWT token |
| GET | /api/auth/me | Get current user |
| POST | /api/resume/upload | Upload PDF resume |
| GET | /api/resume | Get current resume |
| POST | /api/applications | Create application (runs AI) |
| GET | /api/applications | List all applications |
| PATCH | /api/applications/{id}/status | Update application status |
| DELETE | /api/applications/{id} | Delete application |
| GET | /api/stats | Get dashboard stats |
