from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import create_tables
from app.routers import auth, resume, applications, stats, jobs


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create database tables
    create_tables()
    yield
    # Shutdown: nothing to clean up for SQLite


app = FastAPI(
    title="ApplyPilot API",
    description="AI-powered job application assistant",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(resume.router)
app.include_router(applications.router)
app.include_router(stats.router)
app.include_router(jobs.router)


@app.get("/")
def root():
    return {"message": "ApplyPilot API is running", "docs": "/docs"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
