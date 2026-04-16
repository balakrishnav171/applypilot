import json
from app.core.config import settings


class AIService:
    def __init__(self):
        from openai import OpenAI

        # Primary: OpenRouter
        self.openrouter_client = None
        if settings.OPENROUTER_API_KEY:
            self.openrouter_client = OpenAI(
                api_key=settings.OPENROUTER_API_KEY,
                base_url=settings.OPENROUTER_BASE_URL,
            )

        # Fallback: Ollama (local, always available)
        self.ollama_client = OpenAI(
            api_key="ollama",
            base_url=settings.OLLAMA_BASE_URL,
        )

    def _chat(self, system_prompt: str, user_message: str, max_tokens: int = 2048) -> str:
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message},
        ]
        # Try OpenRouter first
        if self.openrouter_client:
            try:
                r = self.openrouter_client.chat.completions.create(
                    model=settings.OPENROUTER_MODEL,
                    messages=messages,
                    max_tokens=max_tokens,
                    temperature=0.7,
                )
                return r.choices[0].message.content.strip()
            except Exception:
                pass  # fall through to Ollama

        # Fallback: Ollama
        r = self.ollama_client.chat.completions.create(
            model=settings.OLLAMA_MODEL,
            messages=messages,
            max_tokens=max_tokens,
            temperature=0.7,
        )
        return r.choices[0].message.content.strip()

    def rewrite_resume(
        self,
        resume_text: str,
        job_description: str,
        missing_keywords: list | None = None,
    ) -> str:
        system_prompt = (
            "You are an expert resume writer helping engineers land jobs at top tech companies. "
            "Rewrite the resume to perfectly match the job description.\n\n"
            "Rules:\n"
            "1. Keep all facts accurate — never invent experience or skills the candidate does not have\n"
            "2. Incorporate keywords from the job description naturally into bullets, summary, and skills\n"
            "3. If a REQUIRED_KEYWORDS list is provided, weave EVERY one of those terms into the resume "
            "(in the summary, core competencies, or relevant bullet points) — but only where it is truthful "
            "given the candidate's actual experience. Do not fabricate new jobs or projects.\n"
            "4. Quantify achievements (numbers, percentages, scale)\n"
            "5. Use strong action verbs (led, built, scaled, reduced, automated)\n"
            "6. Output clean plain text resume — no preamble, no closing commentary"
        )

        kw_block = ""
        if missing_keywords:
            # Normalize + dedupe while preserving order
            seen = set()
            cleaned = []
            for k in missing_keywords:
                k = str(k).strip()
                if k and k.lower() not in seen:
                    seen.add(k.lower())
                    cleaned.append(k)
            if cleaned:
                kw_block = (
                    "\nREQUIRED_KEYWORDS (currently missing from the resume — "
                    "work these in naturally wherever truthful):\n- "
                    + "\n- ".join(cleaned)
                    + "\n"
                )

        user_message = (
            f"ORIGINAL RESUME:\n{resume_text}\n\n"
            f"JOB DESCRIPTION:\n{job_description}\n"
            f"{kw_block}\n"
            "Rewrite the resume to best match this job description. "
            "Output only the rewritten resume text."
        )
        return self._chat(system_prompt, user_message, max_tokens=3000)

    def generate_cover_letter(self, resume_text: str, job_description: str, company: str, role: str) -> str:
        system_prompt = (
            "You are an expert career coach writing compelling cover letters for engineers. "
            "Write professional, personalized letters specific to the company and role.\n\n"
            "Rules:\n"
            "1. Open with a strong hook — why this company, why this role\n"
            "2. Connect 2-3 achievements from the resume to the job requirements\n"
            "3. Close with confidence and a call to action\n"
            "4. Keep it to 3-4 paragraphs, around 300-400 words"
        )
        user_message = (
            f"COMPANY: {company}\nROLE: {role}\n\n"
            f"RESUME:\n{resume_text}\n\n"
            f"JOB DESCRIPTION:\n{job_description}\n\n"
            "Write a compelling cover letter."
        )
        return self._chat(system_prompt, user_message, max_tokens=1000)

    def score_ats(self, resume_text: str, job_description: str) -> dict:
        system_prompt = (
            "You are an ATS expert. Analyze how well a resume matches a job description.\n"
            "Return ONLY valid JSON: "
            '{"score": <0-100>, "missing_keywords": [<list>], "found_keywords": [<list>], "message": "<1-sentence>"}'
        )
        user_message = (
            f"RESUME:\n{resume_text}\n\nJOB DESCRIPTION:\n{job_description}\n\nReturn JSON only."
        )
        try:
            result = self._chat(system_prompt, user_message, max_tokens=800)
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


ai_service = AIService()
