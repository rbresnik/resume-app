import re


def extract_keywords(job_description: str):
  """Return up to 25 distinct keywords (>=4 letters) from the job description."""
  words = re.findall(r"\b[a-zA-Z]{4,}\b", (job_description or "").lower())

  stopwords = {
      "with", "this", "that", "from", "have", "will", "your", "role", "team",
      "work", "must", "should", "ability", "experience"
  }

  keywords = [w for w in words if w not in stopwords]

  # Deduplicate while preserving order
  seen = set()
  ordered = []
  for w in keywords:
    if w not in seen:
      ordered.append(w)
      seen.add(w)

  return ordered[:25]
