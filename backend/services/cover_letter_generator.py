from openai import OpenAI
import os

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def generate_cover_letter(job_title: str, job_description: str, resume: str) -> str:
    if not client.api_key:
        raise RuntimeError("OPENAI_API_KEY is not set")

    prompt = f"""
You are an expert career writer.

Write a professional cover letter tailored to the job title and job description.

Requirements
- Keep the letter 3 to 4 paragraphs
- Use professional tone
- Reference relevant experience from the resume
- Align wording with the job description
- Do not invent experience
- Focus on impact and achievements

Job Title:
{job_title}

Job Description:
{job_description}

Candidate Resume:
{resume}

Return only the cover letter text.
"""

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
    )

    return response.choices[0].message.content
