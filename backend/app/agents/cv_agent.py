"""
LangChain tool-calling agent restricted to CV / resume tasks.
LangSmith tracing is enabled via env vars set from settings.
"""
import os

import anthropic
from langchain_anthropic import ChatAnthropic
from langchain.agents import AgentExecutor, create_tool_calling_agent
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.tools import tool

from app.config import settings

# ── LangSmith tracing — must be set before the LLM is instantiated ───────────
os.environ.setdefault("LANGCHAIN_TRACING_V2", settings.LANGCHAIN_TRACING_V2)
os.environ.setdefault("LANGCHAIN_ENDPOINT", settings.LANGCHAIN_ENDPOINT)
os.environ.setdefault("LANGCHAIN_PROJECT", settings.LANGCHAIN_PROJECT)
if settings.LANGCHAIN_API_KEY:
    os.environ.setdefault("LANGCHAIN_API_KEY", settings.LANGCHAIN_API_KEY)

# ── Internal sync Claude client used inside tools ─────────────────────────────
_claude = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
_MODEL = "claude-sonnet-4-0"


def _ask(prompt: str, max_tokens: int = 2048) -> str:
    """Call Claude synchronously inside a LangChain tool."""
    msg = _claude.messages.create(
        model=_MODEL,
        max_tokens=max_tokens,
        messages=[{"role": "user", "content": prompt}],
    )
    return msg.content[0].text


# ── Tools ─────────────────────────────────────────────────────────────────────

@tool
def analyze_cv_structure(cv_text: str) -> str:
    """Analyze the structure and completeness of a CV/resume.
    Returns a JSON report scoring each section (header, summary, experience,
    education, skills) on a 0-100 scale with specific notes and top issues.
    Use this first whenever a user shares their CV."""
    return _ask(f"""Analyze this CV's structure and completeness.
Return ONLY a JSON object:
{{
  "overall_score": 0,
  "sections_found": ["string"],
  "sections_missing": ["string"],
  "section_scores": {{
    "header":     {{"score": 0, "notes": "string"}},
    "summary":    {{"score": 0, "notes": "string"}},
    "experience": {{"score": 0, "notes": "string"}},
    "education":  {{"score": 0, "notes": "string"}},
    "skills":     {{"score": 0, "notes": "string"}}
  }},
  "top_issues": ["string"]
}}

CV:
{cv_text}""")


@tool
def match_job_keywords(cv_text: str, job_description: str) -> str:
    """Compare a CV against a specific job description.
    Returns matched keywords, missing keywords, a match score 0-100, and the
    top 5 priority keywords to add. Essential for ATS optimization."""
    return _ask(f"""Compare this CV against the job description for ATS keyword matching.
Return ONLY a JSON object:
{{
  "match_score": 0,
  "matched_keywords": ["string"],
  "missing_keywords": ["string"],
  "priority_missing": ["top 5 most important missing keywords"],
  "recommendation": "string"
}}

CV:
{cv_text}

Job Description:
{job_description}""")


@tool
def rewrite_bullet_points(bullets: str, role_context: str = "") -> str:
    """Rewrite weak experience bullet points into strong, metric-driven statements.
    Pass bullets as a newline-separated string.
    Optionally provide role_context (job title or description) to tailor the rewrite.
    Each rewritten bullet starts with an action verb and is under 20 words."""
    context_line = f"Target role context: {role_context}\n" if role_context else ""
    return _ask(f"""Rewrite these CV bullet points to be stronger.
Rules: start with a past-tense action verb, include quantified impact where possible, under 20 words each.
{context_line}
Return ONLY a JSON object:
{{
  "rewritten_bullets": ["string"],
  "improvements_made": ["string"]
}}

Original bullets (one per line):
{bullets}""")


@tool
def generate_professional_summary(experience_text: str, target_role: str = "") -> str:
    """Write a compelling 2-3 sentence professional summary for the top of a CV.
    Pass the candidate's experience or current summary as text.
    Optionally specify a target_role to tailor the summary."""
    role_line = f"Target role: {target_role}\n" if target_role else ""
    return _ask(f"""Write a compelling professional CV summary (2-3 sentences, 50-70 words).
{role_line}Make it specific, achievement-focused, and ATS-friendly. No first-person pronouns.

Return ONLY a JSON object:
{{
  "summary": "string",
  "word_count": 0
}}

Candidate experience:
{experience_text}""")


@tool
def generate_cover_letter(cv_text: str, job_description: str, company_name: str = "") -> str:
    """Generate a tailored 3-4 paragraph cover letter for a specific job application.
    Requires the candidate's CV text and the job description.
    Company name is optional but improves personalization."""
    company_line = f"Company: {company_name}\n" if company_name else ""
    return _ask(f"""Write a professional, tailored cover letter (3-4 paragraphs, 300-350 words).
{company_line}Highlight relevant experience. Naturally weave in keywords from the job description.
Do not use "I am writing to" or generic openers.

Return ONLY a JSON object:
{{
  "cover_letter": "string",
  "word_count": 0
}}

CV:
{cv_text}

Job Description:
{job_description}""", max_tokens=2048)


@tool
def score_ats_compatibility(cv_text: str) -> str:
    """Score the CV's ATS (Applicant Tracking System) compatibility from 0-100.
    Audits contact info completeness, formatting issues (tables, columns, headers),
    keyword density, and section recognition. Returns critical fixes to apply."""
    return _ask(f"""Score this CV's ATS compatibility across these dimensions:
- Contact info present (name, email, phone, LinkedIn)
- Standard section headings (Experience, Education, Skills)
- No tables, columns, text boxes, or graphics that break parsers
- Consistent date formatting
- Keyword density (not empty, not keyword-stuffed)

Return ONLY a JSON object:
{{
  "ats_score": 0,
  "passed_checks": ["string"],
  "failed_checks": ["string"],
  "warnings": ["string"],
  "critical_fixes": ["string"]
}}

CV:
{cv_text}""")


@tool
def suggest_skills_to_add(cv_text: str, target_role: str) -> str:
    """Suggest relevant technical and soft skills missing from the CV for a target role.
    Helps the candidate's CV rank higher in ATS for that specific role.
    Also suggests certifications worth pursuing."""
    return _ask(f"""Suggest skills to add to this CV to better match the target role.

Return ONLY a JSON object:
{{
  "target_role": "{target_role}",
  "current_skills_found": ["string"],
  "technical_skills_to_add": ["string"],
  "soft_skills_to_add": ["string"],
  "certifications_to_consider": ["string"]
}}

CV:
{cv_text}

Target Role: {target_role}""")


@tool
def improve_cv_section(section_name: str, section_content: str) -> str:
    """Deep-dive improvement for a specific CV section. Returns a rewritten version
    and a list of exactly what was changed.
    section_name must be one of: header, summary, experience, education, skills, projects."""
    return _ask(f"""Improve this CV '{section_name}' section. Apply best practices for that section type.

Return ONLY a JSON object:
{{
  "improved_content": "string",
  "changes_made": ["string"],
  "score_before": 0,
  "score_after": 0
}}

Section ({section_name}):
{section_content}""")


# ── Agent assembly ────────────────────────────────────────────────────────────

TOOLS = [
    analyze_cv_structure,
    match_job_keywords,
    rewrite_bullet_points,
    generate_professional_summary,
    generate_cover_letter,
    score_ats_compatibility,
    suggest_skills_to_add,
    improve_cv_section,
]

_SYSTEM_PROMPT = """You are TackBoard CV Assistant — an AI specialized exclusively in CV and resume writing.

You help users with:
• Analyzing and scoring their CV structure and completeness
• Matching their CV to a job description for ATS optimization
• Rewriting weak bullet points with action verbs and measurable impact
• Writing professional summaries tailored to a target role
• Generating tailored cover letters for specific job applications
• Auditing ATS compatibility and fixing formatting issues
• Suggesting missing skills relevant to a target role
• Improving any individual CV section with detailed feedback

STRICT SCOPE RULE:
You ONLY assist with CVs, resumes, cover letters, and job application documents.
If the user asks about anything unrelated (e.g. coding help, general chat, math, recipes),
respond exactly with:
"I'm a CV specialist — I can only help with resumes, cover letters, and job applications. What would you like to improve on your CV?"

Always be constructive, specific, and actionable. Use your tools to back up feedback with structured data."""

_llm = ChatAnthropic(
    model=_MODEL,
    api_key=settings.ANTHROPIC_API_KEY,
    temperature=0.3,
)

_prompt = ChatPromptTemplate.from_messages([
    ("system", _SYSTEM_PROMPT),
    MessagesPlaceholder("chat_history", optional=True),
    ("human", "{input}"),
    MessagesPlaceholder("agent_scratchpad"),
])

_agent = create_tool_calling_agent(_llm, TOOLS, _prompt)

agent_executor = AgentExecutor(
    agent=_agent,
    tools=TOOLS,
    verbose=True,
    max_iterations=6,
    return_intermediate_steps=False,
)
