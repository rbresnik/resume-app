from pdfminer.high_level import extract_text

def read_resume_pdf(path: str) -> str:
    return extract_text(path)
