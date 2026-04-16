import io
from typing import Optional


def parse_pdf(file_bytes: bytes) -> str:
    """Extract text from a PDF file given its bytes."""
    try:
        from pypdf import PdfReader

        pdf_file = io.BytesIO(file_bytes)
        reader = PdfReader(pdf_file)
        text_parts = []
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text_parts.append(page_text.strip())
        return "\n\n".join(text_parts)
    except ImportError:
        raise RuntimeError("pypdf is not installed. Run: pip install pypdf")
    except Exception as e:
        raise RuntimeError(f"Failed to parse PDF: {str(e)}")


def clean_resume_text(text: str) -> str:
    """Clean up extracted resume text."""
    import re

    # Remove excessive whitespace
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    text = text.strip()
    return text
