import re

NAME_RE = re.compile(r"^[A-Za-z0-9._-]{1,100}$")

_SECRET_PATTERNS = [
    re.compile(r"ghp_[A-Za-z0-9]{20,}"),
    re.compile(r"github_pat_[A-Za-z0-9_]{20,}"),
    re.compile(r"gho_[A-Za-z0-9]{20,}"),
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"xox[baprs]-[A-Za-z0-9-]{10,}"),
    re.compile(r"sk-[A-Za-z0-9]{20,}"),
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----"),
    re.compile(
        r"(?i)(api[_-]?key|secret|token|password|authorization)\s*[:=]\s*['\"]?[A-Za-z0-9_\-\.]{8,}"
    ),
]

_TAG_RE = re.compile(r"</?(public_context|question|source)\b[^>]*>", re.IGNORECASE)


def redact(text: str, limit: int = 8000) -> str:
    cleaned = text.replace("\x00", "")
    for pattern in _SECRET_PATTERNS:
        cleaned = pattern.sub("[redacted]", cleaned)
    cleaned = _TAG_RE.sub("", cleaned)
    cleaned = cleaned.replace("```", "'''")
    if len(cleaned) > limit:
        cleaned = cleaned[:limit].rstrip() + "\n…"
    return cleaned


def safe_http_url(value: str | None) -> str | None:
    if not value:
        return None
    url = value.strip()
    if len(url) > 300:
        return None
    if url.startswith("https://") or url.startswith("http://"):
        return url
    return None


def accept_repo(repo: dict, username: str) -> bool:
    """Public repos owned by the configured account. Private is never stored."""
    if repo.get("private") is not False:
        return False
    owner = ((repo.get("owner") or {}).get("login") or "").lower()
    if owner != username.lower():
        return False
    name = repo.get("name") or ""
    if not NAME_RE.match(name):
        return False
    return True


def github_repo_url(username: str, name: str) -> str:
    if not NAME_RE.match(username) or not NAME_RE.match(name):
        raise ValueError("unsafe github name")
    return f"https://github.com/{username}/{name}"
