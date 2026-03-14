import os
from services.pdf_reader import read_resume_pdf

# Absolute path so it works when run from backend/ or repo root
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

pdf_filename = "Resume November 2025.pdf"
pdf_path = os.path.join(ROOT, pdf_filename)
txt_path = os.path.join(ROOT, "base_resume.txt")

print(f"Reading PDF from: {pdf_path}")
print(f"Writing TXT to: {txt_path}")

if not os.path.exists(pdf_path):
    raise FileNotFoundError(f"PDF not found: {pdf_path}")

text = read_resume_pdf(pdf_path)

if os.path.exists(txt_path):
    os.remove(txt_path)

with open(txt_path, "w", encoding="utf-8") as f:
    f.write(text)

print("Base resume created successfully.")
print("Preview:")
print(text[:500])
