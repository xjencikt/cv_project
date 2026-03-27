import io
from typing import Optional


def generate_docx(optimization_result: dict, resume_data: dict) -> bytes:
    """Generate a Word document with the rewritten resume.

    Args:
        optimization_result: Dict from optimize_resume service containing
            rewritten_experience, matched_keywords, etc.
        resume_data: Parsed resume dict with name, email, phone, summary,
            skills, education fields.

    Returns:
        DOCX file as bytes.
    """
    try:
        from docx import Document
        from docx.shared import Pt, RGBColor
        from docx.enum.text import WD_ALIGN_PARAGRAPH
    except ImportError as exc:
        raise ImportError(
            "python-docx is required for DOCX export. "
            "Install it with: pip install python-docx"
        ) from exc

    doc = Document()

    # --- Header / Contact Info ---
    name = resume_data.get("name", "")
    email = resume_data.get("email", "")
    phone = resume_data.get("phone", "")
    summary = resume_data.get("summary", "")

    if name:
        heading = doc.add_heading(name, level=1)
        heading.alignment = WD_ALIGN_PARAGRAPH.CENTER

    if email or phone:
        contact_para = doc.add_paragraph()
        contact_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        contact_parts = [p for p in [email, phone] if p]
        contact_para.add_run(" | ".join(contact_parts))

    if summary:
        doc.add_heading("Summary", level=2)
        doc.add_paragraph(summary)

    # --- Rewritten Experience ---
    rewritten_experience = optimization_result.get("rewritten_experience", [])
    if rewritten_experience:
        doc.add_heading("Experience", level=2)
        for job in rewritten_experience:
            title = job.get("title", "")
            company = job.get("company", "")
            dates = job.get("dates", "")
            bullets = job.get("bullets", [])

            # Job title + company on one line
            job_para = doc.add_paragraph()
            run_title = job_para.add_run(title)
            run_title.bold = True
            if company:
                job_para.add_run(f" — {company}")
            if dates:
                dates_para = doc.add_paragraph(dates)
                dates_para.runs[0].italic = True

            for bullet in bullets:
                doc.add_paragraph(bullet, style="List Bullet")

    # --- Skills ---
    skills = resume_data.get("skills", [])
    if skills:
        doc.add_heading("Skills", level=2)
        doc.add_paragraph(", ".join(skills))

    # --- Education ---
    education = resume_data.get("education", [])
    if education:
        doc.add_heading("Education", level=2)
        for edu_item in education:
            doc.add_paragraph(edu_item, style="List Bullet")

    # --- ATS Score Summary ---
    ats_before = optimization_result.get("ats_score_before")
    ats_after = optimization_result.get("ats_score_after")
    matched = optimization_result.get("matched_keywords", [])

    if ats_before is not None or ats_after is not None:
        doc.add_heading("ATS Optimization Summary", level=2)
        if ats_before is not None:
            doc.add_paragraph(f"ATS Score Before: {ats_before:.0f}/100")
        if ats_after is not None:
            doc.add_paragraph(f"ATS Score After: {ats_after:.0f}/100")
        if matched:
            doc.add_paragraph(f"Matched Keywords: {', '.join(matched)}")

    buffer = io.BytesIO()
    doc.save(buffer)
    return buffer.getvalue()


def generate_pdf_bytes(docx_bytes: bytes) -> bytes:
    """Generate a PDF from a resume optimization result.

    Attempts to use reportlab for a simple text-based PDF.
    Falls back to returning the original DOCX bytes if reportlab is unavailable.

    Args:
        docx_bytes: DOCX file bytes (used as fallback).

    Returns:
        PDF bytes if reportlab is available, otherwise DOCX bytes.
    """
    try:
        from reportlab.lib.pagesizes import letter
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
        from reportlab.lib.enums import TA_CENTER
    except ImportError:
        # reportlab not available — return docx bytes with a note logged
        return docx_bytes

    try:
        # Extract text from docx to rebuild PDF
        from docx import Document as DocxDocument

        doc_in = DocxDocument(io.BytesIO(docx_bytes))
        paragraphs_text = [p.text for p in doc_in.paragraphs if p.text.strip()]
    except ImportError:
        return docx_bytes

    buffer = io.BytesIO()
    pdf_doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=inch,
        leftMargin=inch,
        topMargin=inch,
        bottomMargin=inch,
    )

    styles = getSampleStyleSheet()
    story = []

    for text in paragraphs_text:
        story.append(Paragraph(text, styles["Normal"]))
        story.append(Spacer(1, 6))

    pdf_doc.build(story)
    return buffer.getvalue()
