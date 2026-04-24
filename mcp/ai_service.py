import json
import os
from openai import OpenAI

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openai/gpt-oss-120b:free")
OPENROUTER_BASE_URL = os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1")

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434/v1")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "orca-mini")


def _get_client() -> tuple[OpenAI | None, OpenAI]:
    openrouter = None
    if OPENROUTER_API_KEY:
        openrouter = OpenAI(api_key=OPENROUTER_API_KEY, base_url=OPENROUTER_BASE_URL)
    ollama = OpenAI(api_key="ollama", base_url=OLLAMA_BASE_URL)
    return openrouter, ollama


def _chat(system_prompt: str, user_message: str, max_tokens: int = 2048) -> str:
    openrouter, ollama = _get_client()
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_message},
    ]
    if openrouter:
        try:
            r = openrouter.chat.completions.create(
                model=OPENROUTER_MODEL,
                messages=messages,
                max_tokens=max_tokens,
                temperature=0.7,
            )
            return r.choices[0].message.content.strip()
        except Exception:
            pass
    r = ollama.chat.completions.create(
        model=OLLAMA_MODEL,
        messages=messages,
        max_tokens=max_tokens,
        temperature=0.7,
    )
    return r.choices[0].message.content.strip()


def score_ats(resume_text: str, job_description: str) -> dict:
    system_prompt = (
        "You are an ATS expert. Analyze resume vs job description. "
        'Return ONLY valid JSON: {"score":<0-100>,"missing_keywords":[...],"found_keywords":[...],"message":"<1 sentence>"}'
    )
    user_message = f"RESUME:\n{resume_text}\n\nJOB DESCRIPTION:\n{job_description}\n\nReturn JSON only."
    try:
        result = _chat(system_prompt, user_message, max_tokens=800)
        start, end = result.find("{"), result.rfind("}") + 1
        if start != -1 and end > start:
            data = json.loads(result[start:end])
            return {
                "score": int(data.get("score", 0)),
                "missing_keywords": data.get("missing_keywords", []),
                "found_keywords": data.get("found_keywords", []),
                "message": data.get("message", ""),
            }
    except (json.JSONDecodeError, ValueError, KeyError):
        pass
    return {"score": 0, "missing_keywords": [], "found_keywords": [], "message": "Could not parse ATS score."}


def rewrite_resume(resume_text: str, job_description: str, missing_keywords: list | None = None) -> str:
    system_prompt = (
        "You are an expert resume writer. Rewrite the resume to match the job description.\n"
        "Rules:\n"
        "1. Keep all facts accurate — never invent experience the candidate does not have\n"
        "2. Incorporate keywords from the job description naturally\n"
        "3. If REQUIRED_KEYWORDS given, weave every term in naturally where truthful\n"
        "4. Quantify achievements with numbers\n"
        "5. Use strong action verbs\n"
        "6. Output clean plain text resume — no preamble"
    )
    kw_block = ""
    if missing_keywords:
        seen, cleaned = set(), []
        for k in missing_keywords:
            k = str(k).strip()
            if k and k.lower() not in seen:
                seen.add(k.lower())
                cleaned.append(k)
        if cleaned:
            kw_block = "\nREQUIRED_KEYWORDS:\n- " + "\n- ".join(cleaned) + "\n"
    user_message = (
        f"ORIGINAL RESUME:\n{resume_text}\n\nJOB DESCRIPTION:\n{job_description}\n"
        f"{kw_block}\nRewrite the resume. Output only the rewritten resume."
    )
    return _chat(system_prompt, user_message, max_tokens=3000)


def generate_cover_letter(resume_text: str, job_description: str, company: str, role: str) -> str:
    system_prompt = (
        "You are an expert career coach writing compelling cover letters.\n"
        "Rules:\n"
        "1. Open with a strong hook — why this company, why this role\n"
        "2. Connect 2-3 achievements to job requirements\n"
        "3. Close with confidence and a call to action\n"
        "4. Keep it to 3-4 paragraphs, ~300-400 words"
    )
    user_message = (
        f"COMPANY: {company}\nROLE: {role}\n\n"
        f"RESUME:\n{resume_text}\n\nJOB DESCRIPTION:\n{job_description}\n\n"
        "Write a compelling cover letter."
    )
    return _chat(system_prompt, user_message, max_tokens=1000)


def tailor_and_score(resume_text: str, job_description: str, company: str, role: str) -> dict:
    """Full pipeline: ATS score → rewrite with gap keywords → cover letter → final ATS score."""
    initial_ats = score_ats(resume_text, job_description)
    missing = initial_ats.get("missing_keywords", [])
    rewritten = rewrite_resume(resume_text, job_description, missing)
    cover = generate_cover_letter(rewritten, job_description, company, role)
    final_ats = score_ats(rewritten, job_description)
    return {
        "original_score": initial_ats["score"],
        "final_score": final_ats["score"],
        "missing_keywords": final_ats.get("missing_keywords", []),
        "found_keywords": final_ats.get("found_keywords", []),
        "rewritten_resume": rewritten,
        "cover_letter": cover,
        "ats_message": final_ats.get("message", ""),
    }
