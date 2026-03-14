import json
from typing import Dict
from openai import OpenAI
from .prompt_loader import load_prompt
import os

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def parse_job(job_title: str, job_description: str) -> Dict:
    if not job_title:
        raise ValueError("Job title is required")
    if not client.api_key:
        raise RuntimeError("OPENAI_API_KEY is not set")

    template = load_prompt("job_parser_prompt_v1.txt")
    prompt = template.format(job_title=job_title, job_description=job_description or "N/A")

    response = client.responses.create(
        model="gpt-4.1",
        input=prompt,
        temperature=0.1,
    )

    try:
        text = response.output_text
    except Exception as exc:  # pragma: no cover
        raise RuntimeError(f"Invalid parser response format: {exc}")

    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"Parser did not return valid JSON: {exc}")

    return {
        "keywords": data.get("keywords", []) or [],
        "focus_areas": data.get("focus_areas", []) or [],
        "seniority": data.get("seniority", ""),
        "role_type": data.get("role_type", ""),
        "summary": data.get("summary", ""),
    }
