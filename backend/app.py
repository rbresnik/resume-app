import os
from flask import Flask, jsonify, request, Response
from flask_cors import CORS
from dotenv import load_dotenv

from routes.base_resume import base_resume_bp
from services.jd_parser import parse_job
from services.resume_generator import generate_resume_stream, generate_resume
from services.cover_letter_generator import generate_cover_letter
from services.ats_analyzer import score_resume
from services.pdf_exporter import export_resume_pdf
from services.resume_history import load_history

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Register blueprints
app.register_blueprint(base_resume_bp)


def error_response(message: str, code: int = 400):
    return jsonify({"error": message}), code


@app.route("/api/parse_job", methods=["POST"])
def parse_job_route():
    payload = request.get_json(force=True, silent=True) or {}
    job_title = (payload.get("job_title") or "").strip()
    job_description = payload.get("job_description") or ""

    if not job_title:
        return error_response("Job title is required", 400)

    try:
        parsed = parse_job(job_title, job_description)
    except Exception as exc:
        return error_response(str(exc), 500)

    return jsonify(parsed)


@app.route("/api/generate_resume_stream", methods=["POST"])
def generate_resume_stream_route():
    payload = request.get_json(force=True, silent=True) or {}
    job_title = (payload.get("job_title") or "").strip()
    base_resume = payload.get("base_resume") or ""
    job_description = payload.get("job_description") or ""

    if not job_title:
        return error_response("Job title is required", 400)
    if not base_resume.strip():
        return error_response("Base resume is required", 400)

    print("GENERATOR RECEIVED RESUME PREVIEW:")
    print(base_resume[:200])

    def generate():
        try:
            for chunk in generate_resume_stream(base_resume, job_title, job_description):
                yield chunk
        except Exception as exc:
            yield f"[ERROR] {exc}"

    return Response(generate(), mimetype="text/plain")


@app.route("/api/generate_resume", methods=["POST"])
def generate_resume_route():
    payload = request.get_json(force=True, silent=True) or {}
    job_title = (payload.get("job_title") or "").strip()
    base_resume = payload.get("base_resume") or ""
    job_description = payload.get("job_description") or ""

    if not job_title:
        return error_response("Job title is required", 400)
    if not base_resume.strip():
        return error_response("Base resume is required", 400)

    print("GENERATOR RECEIVED RESUME PREVIEW:")
    print(base_resume[:200])

    try:
        full_resume = generate_resume(base_resume, job_title, job_description)
    except Exception as exc:
        return error_response(str(exc), 500)

    return jsonify({"resume": full_resume, "text": full_resume})


@app.route("/api/cover_letter", methods=["POST"])
def cover_letter_route():
    data = request.get_json(force=True, silent=True) or {}
    job_title = data.get("job_title") or ""
    job_description = data.get("job_description") or ""
    resume = data.get("resume") or ""

    if not job_title.strip():
        return error_response("Job title is required", 400)
    if not resume.strip():
        return error_response("Resume text is required", 400)

    try:
        letter = generate_cover_letter(job_title, job_description, resume)
    except Exception as exc:
        return error_response(str(exc), 500)

    return jsonify({"cover_letter": letter})


@app.route("/api/ats_score", methods=["POST"])
def ats_score_route():
    data = request.get_json(force=True, silent=True) or {}
    resume_text = data.get("resume", "")
    job_description = data.get("job_description", "")

    print("ATS DEBUG RESUME LENGTH:", len(resume_text))
    print("ATS DEBUG JD LENGTH:", len(job_description))

    try:
        result = score_resume(resume_text, job_description)
    except Exception as exc:
        return error_response(str(exc), 500)

    return jsonify(result)


@app.route("/api/resume_history", methods=["GET"])
def resume_history_route():
    try:
        history = load_history()
    except Exception as exc:
        return error_response(str(exc), 500)
    return jsonify(history)


@app.route("/api/export_pdf", methods=["POST"])
def export_pdf():
    data = request.get_json(force=True, silent=True) or {}
    html = data.get("html") or ""

    if not isinstance(html, str) or not html.strip():
        return error_response("HTML content is required for PDF export", 400)

    try:
        pdf_bytes = export_resume_pdf(html)
    except Exception as exc:
        return error_response(str(exc), 500)

    return Response(
        pdf_bytes,
        mimetype="application/pdf",
        headers={
            "Content-Disposition": "attachment; filename=resume.pdf"
        }
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
