import os

PROMPT_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(__file__))),
    "prompt_templates"
)


def load_prompt(name: str) -> str:
    path = os.path.join(PROMPT_DIR, name)
    if not os.path.exists(path):
        raise FileNotFoundError(f"Prompt template not found: {name}")
    with open(path, "r", encoding="utf-8") as f:
        return f.read()
