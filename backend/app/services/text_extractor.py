"""
Extract text from uploaded blood test files (PDF or image).
Dependencies: pip install pdfplumber pillow pytesseract
Also requires: tesseract-ocr system package for image OCR.
"""
import io
from pathlib import Path


def extract_text(file_bytes: bytes, filename: str) -> str:
    """
    Extract raw text from a PDF or image file.
    Returns the extracted text string.
    """
    ext = Path(filename).suffix.lower()

    if ext == ".pdf":
        return _extract_from_pdf(file_bytes)
    elif ext in (".png", ".jpg", ".jpeg", ".tiff", ".bmp", ".webp"):
        return _extract_from_image(file_bytes)
    else:
        raise ValueError(f"Unsupported file type: {ext}. Use PDF or image files.")


def _extract_from_pdf(file_bytes: bytes) -> str:
    try:
        import pdfplumber
    except ImportError:
        raise RuntimeError("pdfplumber not installed. Run: pip install pdfplumber")

    text_parts = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            # Extract text
            page_text = page.extract_text()
            if page_text:
                text_parts.append(page_text)

            # Also try to extract tables (common in lab reports)
            tables = page.extract_tables()
            for table in tables:
                for row in table:
                    if row:
                        cleaned = [str(cell).strip() if cell else "" for cell in row]
                        text_parts.append(" | ".join(cleaned))

    result = "\n".join(text_parts).strip()
    if not result:
        # PDF might be scanned — try OCR
        return _pdf_ocr_fallback(file_bytes)
    return result


def _pdf_ocr_fallback(file_bytes: bytes) -> str:
    """Convert PDF pages to images and OCR them (for scanned PDFs)."""
    try:
        from PIL import Image
        import pytesseract
    except ImportError:
        raise RuntimeError(
            "OCR fallback requires: pip install pillow pytesseract "
            "and tesseract-ocr system package"
        )

    try:
        import fitz  # PyMuPDF
    except ImportError:
        raise RuntimeError(
            "Scanned PDF support requires: pip install pymupdf"
        )

    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text_parts = []
    for page in doc:
        pix = page.get_pixmap(dpi=300)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        text = pytesseract.image_to_string(img)
        text_parts.append(text)

    return "\n".join(text_parts).strip()


def _extract_from_image(file_bytes: bytes) -> str:
    try:
        from PIL import Image
        import pytesseract
    except ImportError:
        raise RuntimeError(
            "Image OCR requires: pip install pillow pytesseract "
            "and tesseract-ocr system package"
        )

    img = Image.open(io.BytesIO(file_bytes))
    return pytesseract.image_to_string(img).strip()
