import re
from typing import List, Set


STOP_WORDS = {
    "with",
    "that",
    "this",
    "from",
    "have",
    "will",
    "your",
    "about",
    "their",
    "they",
    "them",
    "into",
    "within",
    "ensure",
    "ensuring",
    "must",
    "should",
    "ability",
    "experience",
    "work",
    "role",
    "team",
}


def tokenize(text: str) -> List[str]:
    return re.findall(r"[a-zA-Z]{4,}", (text or "").lower())


def extract_keywords(text: str) -> Set[str]:
    return {w for w in tokenize(text) if w not in STOP_WORDS}


def extract_phrases(words: List[str]) -> Set[str]:
    """Return bigrams and trigrams (>=4 chars each token) as space-joined phrases."""
    phrases = set()
    for n in (2, 3):
        for i in range(len(words) - n + 1):
            chunk = words[i : i + n]
            if all(len(w) >= 4 for w in chunk):
                phrases.add(" ".join(chunk))
    return phrases


def score_resume(resume, job_description):
    resume_text = (resume or "").lower()
    job_text = (job_description or "").lower()

    jd_words_list = tokenize(job_text)
    jd_words = {w for w in jd_words_list if w not in STOP_WORDS}
    jd_phrases = extract_phrases(jd_words_list)

    resume_words = extract_keywords(resume_text)
    matched_words = resume_words.intersection(jd_words)
    missing_words = jd_words - matched_words

    matched_phrases = {p for p in jd_phrases if p in resume_text}
    missing_phrases = jd_phrases - matched_phrases

    total_targets = len(jd_words) + len(jd_phrases)
    total_matched = len(matched_words) + len(matched_phrases)
    score = 0 if total_targets == 0 else (total_matched / total_targets) * 100

    matched = sorted(list(matched_words.union(matched_phrases)))
    missing = sorted(list(missing_words.union(missing_phrases)))[:20]

    return {
        "score": round(score, 2),
        "matched": matched,
        "missing": missing,
    }
