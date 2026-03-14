#!/usr/bin/env bash
set -euo pipefail

# Resolve repo root (directory containing this script)
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$ROOT"

# Refresh base_resume.txt from the source PDF
"$ROOT/backend/.venv/Scripts/python" "$ROOT/backend/load_base_resume.py"

# Activate virtual environment for subsequent commands
source "$ROOT/backend/.venv/Scripts/activate"

# Run the Flask app
cd "$ROOT/backend"
python app.py
