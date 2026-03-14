import os
import subprocess
from typing import Union


def export_resume_pdf(html: str) -> bytes:
    """Render provided HTML to PDF using Puppeteer (Node) and return PDF bytes."""
    script_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "pdf_generator.js"))

    try:
        result = subprocess.run(
            ["node", script_path],
            input=html.encode("utf-8"),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            check=True,
        )
    except subprocess.CalledProcessError as exc:
        stderr = exc.stderr.decode("utf-8", errors="ignore")
        raise RuntimeError(f"Puppeteer render failed: {stderr}") from exc

    return result.stdout
