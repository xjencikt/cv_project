import json
import re
from typing import Any

import anthropic
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type,
)

from app.config import settings

client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)

MODEL = "claude-sonnet-4-0"

SYSTEM_PROMPT = (
    "You are an expert resume writer and ATS optimization specialist. "
    "Always respond with valid JSON only."
)


def _extract_json(text: str) -> dict:
    """Extract and parse JSON from a text response, handling markdown code blocks."""
    # Strip markdown code fences if present
    text = text.strip()
    if text.startswith("```"):
        # Remove opening fence (```json or ```)
        text = re.sub(r"^```(?:json)?\s*", "", text)
        # Remove closing fence
        text = re.sub(r"\s*```$", "", text)
        text = text.strip()
    return json.loads(text)


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(Exception),
)
async def parse_resume(raw_text: str) -> dict:
    """Parse raw resume text into structured JSON.

    Returns a dict with keys:
        name, email, phone, summary,
        experience: [{title, company, dates, bullets[]}],
        skills[], education[]
    """
    prompt = f"""Parse the following resume text into structured JSON.

Return ONLY a JSON object with this exact schema:
{{
  "name": "string",
  "email": "string",
  "phone": "string",
  "summary": "string",
  "experience": [
    {{
      "title": "string",
      "company": "string",
      "dates": "string",
      "bullets": ["string"]
    }}
  ],
  "skills": ["string"],
  "education": ["string"]
}}

Resume text:
{raw_text}"""

    async with client.messages.stream(
        model=MODEL,
        max_tokens=4096,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    ) as stream:
        final = await stream.get_final_message()

    text_content = final.content[0].text
    return _extract_json(text_content)


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(Exception),
)
async def analyze_job(raw_text: str) -> dict:
    """Analyze a job description into structured JSON.

    Returns a dict with keys:
        title, company, required_skills[], preferred_skills[],
        keywords[], seniority, summary
    """
    prompt = f"""Analyze the following job description and extract key information.

Return ONLY a JSON object with this exact schema:
{{
  "title": "string",
  "company": "string",
  "required_skills": ["string"],
  "preferred_skills": ["string"],
  "keywords": ["string"],
  "seniority": "string",
  "summary": "string"
}}

Job description:
{raw_text}"""

    async with client.messages.stream(
        model=MODEL,
        max_tokens=2048,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    ) as stream:
        final = await stream.get_final_message()

    text_content = final.content[0].text
    return _extract_json(text_content)


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(Exception),
)
async def optimize_resume(parsed_resume: dict, parsed_job: dict) -> dict:
    """Optimize a parsed resume against a parsed job description.

    Returns a dict with keys:
        rewritten_experience: [{title, company, dates, bullets[]}],
        ats_score_before, ats_score_after,
        missing_keywords[], matched_keywords[]
    """
    prompt = f"""You are given a candidate's parsed resume and a parsed job description.
Rewrite the resume experience bullets to maximize ATS score for this specific job.
Include relevant keywords naturally. Score the resume before and after on a 0-100 scale.

Return ONLY a JSON object with this exact schema:
{{
  "rewritten_experience": [
    {{
      "title": "string",
      "company": "string",
      "dates": "string",
      "bullets": ["string"]
    }}
  ],
  "ats_score_before": 0,
  "ats_score_after": 0,
  "missing_keywords": ["string"],
  "matched_keywords": ["string"]
}}

Parsed resume:
{json.dumps(parsed_resume, indent=2)}

Parsed job description:
{json.dumps(parsed_job, indent=2)}"""

    async with client.messages.stream(
        model=MODEL,
        max_tokens=8192,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    ) as stream:
        final = await stream.get_final_message()

    text_content = final.content[0].text
    return _extract_json(text_content)


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(Exception),
)
async def generate_cover_letter(parsed_resume: dict, parsed_job: dict) -> dict:
    """Generate a tailored cover letter.

    Returns a dict with keys:
        cover_letter_text, word_count
    """
    prompt = f"""Write a professional, tailored cover letter for the candidate applying to this job.
The cover letter should be compelling, highlight relevant experience, and incorporate keywords
from the job description naturally. Keep it to 3-4 paragraphs (~300-400 words).

Return ONLY a JSON object with this exact schema:
{{
  "cover_letter_text": "string",
  "word_count": 0
}}

Parsed resume:
{json.dumps(parsed_resume, indent=2)}

Parsed job description:
{json.dumps(parsed_job, indent=2)}"""

    async with client.messages.stream(
        model=MODEL,
        max_tokens=2048,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    ) as stream:
        final = await stream.get_final_message()

    text_content = final.content[0].text
    result = _extract_json(text_content)

    # Ensure word_count is populated
    if not result.get("word_count") and result.get("cover_letter_text"):
        result["word_count"] = len(result["cover_letter_text"].split())

    return result


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(Exception),
)
async def generate_generic_cover_letter(parsed_resume: dict) -> dict:
    """Generate a general-purpose cover letter from resume alone (no job description).

    Returns a dict with keys:
        cover_letter_text, word_count
    """
    prompt = f"""Write a professional, general-purpose cover letter for the candidate below.
The letter should highlight their key skills, experience, and accomplishments.
Keep it to 3-4 paragraphs (~300-400 words). Do NOT mention a specific company or role.

Return ONLY a JSON object with this exact schema:
{{
  "cover_letter_text": "string",
  "word_count": 0
}}

Parsed resume:
{json.dumps(parsed_resume, indent=2)}"""

    async with client.messages.stream(
        model=MODEL,
        max_tokens=2048,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    ) as stream:
        final = await stream.get_final_message()

    text_content = final.content[0].text
    result = _extract_json(text_content)

    if not result.get("word_count") and result.get("cover_letter_text"):
        result["word_count"] = len(result["cover_letter_text"].split())

    return result


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(Exception),
)
async def build_cv(cv_data: dict) -> dict:
    """Polish a CV's summary and experience sections.

    Returns a dict with keys:
        polished_summary: str
        polished_experience: [{id, bullets: [str]}]
    """
    prompt = f"""You are an expert CV writer. You are given a candidate's CV data in JSON format.

Your tasks:
1. Rewrite the professional summary to be compelling and concise (2-3 sentences max).
   If the summary is empty, write one based on their experience.
2. For each experience entry, convert the description into 3-5 strong bullet points.
   Use stronger action verbs and clearer phrasing — but only rephrase what is already there.
   If description is empty, skip that entry.

STRICT RULES — violating these ruins the candidate's credibility:
- Never add tools, technologies, software, or platforms not mentioned in the original text.
- Never add metrics, percentages, or numbers unless they appear in the original text.
- Never add responsibilities, achievements, or facts that are not in the original text.
- Only improve wording and structure. Do not add new information of any kind.

Return ONLY a JSON object with this exact schema:
{{
  "polished_summary": "string",
  "polished_experience": [
    {{
      "id": "string",
      "bullets": ["string"]
    }}
  ]
}}

CV data:
{json.dumps(cv_data, indent=2)}"""

    async with client.messages.stream(
        model=MODEL,
        max_tokens=4096,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    ) as stream:
        final = await stream.get_final_message()

    text_content = final.content[0].text
    return _extract_json(text_content)
