import os
from flask import Blueprint, jsonify

# Resolve repo root from backend/routes/base_resume.py
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BASE_RESUME_PATH = os.path.join(ROOT_DIR, "base_resume.txt")


def _load_base_resume() -> str:
    with open(BASE_RESUME_PATH, "r", encoding="utf-8") as f:
        return f.read()


base_resume_bp = Blueprint("base_resume", __name__)


@base_resume_bp.route("/api/base_resume", methods=["GET"])
def get_base_resume():
    try:
        resume = _load_base_resume()
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500

    return jsonify(
        {
            "resume": resume,
            "source_path": BASE_RESUME_PATH,
            "preview": resume[:200],
        }
    )
