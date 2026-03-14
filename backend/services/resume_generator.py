from typing import Generator
import os
from openai import OpenAI
from .resume_history import save_resume
from .keyword_extractor import extract_keywords

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def generate_resume_stream(base_resume: str, job_title: str, job_description: str) -> Generator[str, None, None]:
    if not client.api_key:
        raise RuntimeError("OPENAI_API_KEY is not set")

    job_description = job_description or ""
    prompt = f"""
You are a professional resume writer.

Generate a resume formatted in clean HTML.

Rules:

Use proper HTML structure.

Section titles must use <h2>

Bullet lists must use:

<ul>
<li>item</li>
</ul>

Use <strong> for emphasis.

Do NOT use the bullet character "•".

Do NOT output Markdown.

Return valid HTML only.

Job Description:
{job_description if job_description.strip() else "N/A"}

Candidate Resume:
{base_resume}
"""

    try:
        stream = client.responses.create(
            model="gpt-4.1",
            stream=True,
            input=[
                {"role": "system", "content": "You are a professional resume tailoring engine. Follow the user's prompt exactly."},
                {"role": "user", "content": prompt},
            ],
        )
    except Exception as exc:
        raise RuntimeError(f"OpenAI request failed: {exc}")

    collected = []
    any_chunk = False
    for event in stream:
        if event.type == "response.output_text.delta":
            delta = event.delta
            any_chunk = True
            if delta:
                collected.append(delta)
                yield delta

    if not any_chunk:
        raise RuntimeError("Empty response from model")

    full_resume = "".join(collected)
    save_resume(job_title, full_resume)


def generate_resume(base_resume: str, job_title: str, job_description: str) -> str:
    if not client.api_key:
        raise RuntimeError("OPENAI_API_KEY is not set")

    job_description = job_description or ""
    prompt = f"""
You are a professional resume writer.

Generate a resume formatted in clean HTML.

Rules:

Use proper HTML structure.

Section titles must use <h2>

Bullet lists must use:

<ul>
<li>item</li>
</ul>

Use <strong> for emphasis.

Do NOT use the bullet character "•".

Do NOT output Markdown.

Return valid HTML only.

Job Description:
{job_description if job_description.strip() else "N/A"}

Candidate Resume:
{base_resume}
"""

    try:
        response = client.responses.create(
            model="gpt-4.1",
            input=[
                {"role": "system", "content": "You are a professional resume tailoring engine. Follow the user's prompt exactly."},
                {"role": "user", "content": prompt},
            ],
        )
        full_resume = response.output_text
    except Exception as exc:
        raise RuntimeError(f"OpenAI request failed: {exc}")

    if not full_resume:
        raise RuntimeError("Empty response from model")

    save_resume(job_title, full_resume)
    return full_resume
