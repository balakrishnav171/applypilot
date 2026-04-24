"""
Job Hunting MCP Server
Exposes tools for LinkedIn Easy Apply, resume tailoring, ATS scoring,
cover letter generation, and application tracking.
"""
import asyncio
import json
import os
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env")

from mcp.server.fastmcp import FastMCP
import database as db
import ai_service as ai
from linkedin import get_session, reset_session

db.init_db()
mcp = FastMCP("job-hunting")

# ── LinkedIn Authentication ──────────────────────────────────────────────────

@mcp.tool()
async def linkedin_login(email: str, password: str) -> str:
    """
    Log in to LinkedIn. Must be called before any LinkedIn job search or apply tools.
    Credentials are stored locally for the session.

    Args:
        email: LinkedIn account email
        password: LinkedIn account password
    """
    db.save_linkedin_creds(email, password)
    await reset_session()
    session = await get_session()
    result = await session.login(email, password)
    return json.dumps(result)


@mcp.tool()
async def linkedin_login_saved() -> str:
    """
    Log in to LinkedIn using previously saved credentials.
    Use this if you have already called linkedin_login before.
    """
    creds = db.get_linkedin_creds()
    if not creds:
        return json.dumps({"success": False, "message": "No saved credentials. Use linkedin_login first."})
    email, password = creds
    await reset_session()
    session = await get_session()
    result = await session.login(email, password)
    return json.dumps(result)


# ── LinkedIn Job Search ──────────────────────────────────────────────────────

@mcp.tool()
async def search_linkedin_easy_apply(
    keywords: str,
    location: str = "United States",
    remote: bool = True,
    limit: int = 20,
) -> str:
    """
    Search LinkedIn for Easy Apply jobs. Returns a list of jobs with IDs and titles.
    Must be logged in first with linkedin_login.

    Args:
        keywords: Job title or keywords to search (e.g. "DevOps Engineer", "SRE Kubernetes")
        location: Location to search in (default: "United States")
        remote: If True, filter for remote jobs only
        limit: Max number of results to return (default: 20)
    """
    session = await get_session()
    jobs = await session.search_easy_apply_jobs(keywords, location, remote, limit)
    return json.dumps({"jobs": jobs, "total": len(jobs)})


@mcp.tool()
async def get_linkedin_job_details(job_id: str) -> str:
    """
    Get full job details and description for a LinkedIn job by its ID.
    Must be logged in first.

    Args:
        job_id: LinkedIn job ID (from search_linkedin_easy_apply results)
    """
    session = await get_session()
    details = await session.get_job_description(job_id)
    return json.dumps(details)


# ── LinkedIn Easy Apply ──────────────────────────────────────────────────────

@mcp.tool()
async def apply_linkedin_easy_apply(
    job_id: str,
    resume_path: Optional[str] = None,
    phone: str = "",
    extra_answers: Optional[str] = None,
) -> str:
    """
    Apply to a LinkedIn Easy Apply job automatically using browser automation.
    Must be logged in first. Handles multi-step forms, uploads resume, fills common fields.

    Args:
        job_id: LinkedIn job ID to apply to
        resume_path: Absolute path to your resume PDF file (optional, uses LinkedIn's stored resume if omitted)
        phone: Phone number to fill in if required (e.g. "+1 555-123-4567")
        extra_answers: JSON string of label→answer pairs for custom questions (e.g. '{"Years of experience": "5"}')
    """
    answers = {}
    if extra_answers:
        try:
            answers = json.loads(extra_answers)
        except json.JSONDecodeError:
            pass

    session = await get_session()
    result = await session.easy_apply(
        job_id=job_id,
        resume_path=resume_path,
        phone=phone,
        extra_answers=answers,
    )

    if result.get("success"):
        # Get job details to track the application
        details = await session.get_job_description(job_id)
        if not details.get("error"):
            db.save_application(
                company=details.get("company", "Unknown"),
                role=details.get("title", "Unknown"),
                job_url=f"https://www.linkedin.com/jobs/view/{job_id}/",
                job_description=details.get("description", ""),
                status="applied",
                source="linkedin_easy_apply",
            )

    return json.dumps(result)


@mcp.tool()
async def bulk_apply_linkedin(
    keywords: str,
    location: str = "United States",
    remote: bool = True,
    max_applications: int = 5,
    resume_path: Optional[str] = None,
    phone: str = "",
) -> str:
    """
    Search LinkedIn for Easy Apply jobs and automatically apply to multiple jobs at once.
    Logs results for each application attempt. Must be logged in first.

    Args:
        keywords: Job title or keywords (e.g. "SRE Kubernetes", "DevOps Engineer")
        location: Location to search
        remote: Filter for remote jobs only
        max_applications: Maximum number of jobs to apply to (default: 5, max: 20)
        resume_path: Path to your resume PDF file
        phone: Phone number for application forms
    """
    max_applications = min(max_applications, 20)
    session = await get_session()

    jobs = await session.search_easy_apply_jobs(keywords, location, remote, max_applications + 5)
    results = []

    applied_count = 0
    for job in jobs:
        if applied_count >= max_applications:
            break
        job_id = job.get("job_id", "")
        if not job_id:
            continue
        result = await session.easy_apply(job_id=job_id, resume_path=resume_path, phone=phone)
        entry = {
            "job_id": job_id,
            "title": job.get("title"),
            "company": job.get("company"),
            "success": result.get("success"),
            "message": result.get("message") or result.get("error"),
        }
        if result.get("success"):
            db.save_application(
                company=job.get("company", "Unknown"),
                role=job.get("title", "Unknown"),
                job_url=job.get("url", ""),
                status="applied",
                source="linkedin_easy_apply",
            )
            applied_count += 1
        results.append(entry)
        await asyncio.sleep(3)  # polite delay between applications

    return json.dumps({"applied": applied_count, "results": results})


# ── AI Resume & Cover Letter Tools ───────────────────────────────────────────

@mcp.tool()
def score_resume_ats(resume_text: str, job_description: str) -> str:
    """
    Score a resume against a job description using AI. Returns ATS score,
    missing keywords, and found keywords.

    Args:
        resume_text: Full text of the resume
        job_description: Full job description text
    """
    result = ai.score_ats(resume_text, job_description)
    return json.dumps(result)


@mcp.tool()
def tailor_resume(
    resume_text: str,
    job_description: str,
    company: str,
    role: str,
    track: bool = True,
) -> str:
    """
    Full AI pipeline: score resume → rewrite to close keyword gaps → generate cover letter → final ATS score.
    Optionally tracks the application in local database.

    Args:
        resume_text: Full text of the resume
        job_description: Full job description
        company: Company name
        role: Job title/role
        track: If True, save application to local tracker database
    """
    result = ai.tailor_and_score(resume_text, job_description, company, role)
    if track:
        app_id = db.save_application(
            company=company,
            role=role,
            job_description=job_description,
            original_resume=resume_text,
            rewritten_resume=result["rewritten_resume"],
            cover_letter=result["cover_letter"],
            ats_score=result["final_score"],
            missing_keywords=result["missing_keywords"],
            status="applied",
            source="manual",
        )
        result["application_id"] = app_id
    return json.dumps(result)


@mcp.tool()
def generate_cover_letter(
    resume_text: str,
    job_description: str,
    company: str,
    role: str,
) -> str:
    """
    Generate a compelling cover letter tailored to the specific company and role.

    Args:
        resume_text: Full text of the resume
        job_description: Full job description
        company: Company name
        role: Job title/role
    """
    letter = ai.generate_cover_letter(resume_text, job_description, company, role)
    return json.dumps({"cover_letter": letter})


@mcp.tool()
def rewrite_resume_for_job(
    resume_text: str,
    job_description: str,
) -> str:
    """
    Rewrite a resume to match a job description, incorporating missing keywords.

    Args:
        resume_text: Full text of the original resume
        job_description: Full job description
    """
    initial_ats = ai.score_ats(resume_text, job_description)
    missing = initial_ats.get("missing_keywords", [])
    rewritten = ai.rewrite_resume(resume_text, job_description, missing)
    return json.dumps({
        "rewritten_resume": rewritten,
        "keywords_added": missing,
        "original_score": initial_ats["score"],
    })


# ── Application Tracking ─────────────────────────────────────────────────────

@mcp.tool()
def track_application(
    company: str,
    role: str,
    job_url: str = "",
    status: str = "applied",
    notes: str = "",
) -> str:
    """
    Manually track a job application in the local database.

    Args:
        company: Company name
        role: Job title
        job_url: URL to the job posting
        status: Application status (applied, viewed, responded, interview, rejected, offer)
        notes: Any notes about this application
    """
    app_id = db.save_application(
        company=company,
        role=role,
        job_url=job_url,
        status=status,
        notes=notes,
        source="manual",
    )
    return json.dumps({"success": True, "application_id": app_id})


@mcp.tool()
def update_application_status(application_id: int, status: str, notes: str = "") -> str:
    """
    Update the status of a tracked application.

    Args:
        application_id: ID of the application (from list_applications)
        status: New status (applied, viewed, responded, interview, rejected, offer)
        notes: Optional notes to add
    """
    success = db.update_status(application_id, status, notes)
    return json.dumps({"success": success})


@mcp.tool()
def list_applications(status_filter: str = "all", limit: int = 50) -> str:
    """
    List all tracked job applications with their status.

    Args:
        status_filter: Filter by status: "all", "applied", "interview", "rejected", "offer", etc.
        limit: Maximum number of applications to return
    """
    apps = db.list_applications(status_filter, limit)
    return json.dumps({"applications": apps, "total": len(apps)})


@mcp.tool()
def get_application_stats() -> str:
    """
    Get statistics on all job applications: total applied, response rate, interviews, etc.
    """
    stats = db.get_stats()
    return json.dumps(stats)


# ── Entry Point ──────────────────────────────────────────────────────────────

if __name__ == "__main__":
    mcp.run(transport="stdio")
