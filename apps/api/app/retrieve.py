from sqlalchemy import text
from sqlalchemy.orm import Session

from app.redact import redact

def retrieve(session: Session, question: str, limit: int = 4) -> list[dict]:
    query = _query_text(question)
    core = session.execute(
        text(
            """
            SELECT slug, title, body, source_type, source_ref
            FROM documents
            WHERE visibility = 'public'
              AND slug IN (
                'knowledge-about',
                'knowledge-experience',
                'knowledge-contact',
                'knowledge-education'
              )
            ORDER BY slug ASC
            """
        )
    ).mappings().all()
    found = [_row(row) for row in core]
    slugs = {item["slug"] for item in found}
    try:
        rows = session.execute(
            text(
                """
                SELECT slug, title, body, source_type, source_ref,
                       ts_rank(search_vector, plainto_tsquery('english', :query)) AS rank
                FROM documents
                WHERE visibility = 'public'
                  AND search_vector @@ plainto_tsquery('english', :query)
                ORDER BY rank DESC, slug ASC
                LIMIT :limit
                """
            ),
            {"query": query, "limit": limit},
        ).mappings().all()
    except Exception:
        session.rollback()
        rows = []
    for row in rows:
        if row["slug"] not in slugs:
            found.append(_row(row))
            slugs.add(row["slug"])
    if "knowledge-skills" not in slugs and any(
        word in query for word in ("skill", "language", "award", "python", "fastapi")
    ):
        extra = session.execute(
            text(
                """
                SELECT slug, title, body, source_type, source_ref
                FROM documents
                WHERE visibility = 'public' AND slug = 'knowledge-skills'
                """
            )
        ).mappings().first()
        if extra:
            found.append(_row(extra))
    return found


def _row(row) -> dict:
    return {
        "slug": row["slug"],
        "title": row["title"],
        "body": row["body"],
        "source_type": row["source_type"],
        "source_ref": row["source_ref"],
    }


def _query_text(question: str) -> str:
    cleaned = redact(question, 400)
    words = []
    for raw in cleaned.replace("?", " ").replace("'", " ").split():
        word = "".join(ch for ch in raw if ch.isalnum() or ch in "-_")
        if len(word) > 1:
            words.append(word.lower())
    return " ".join(words[:24]) or "projects"


def context_block(docs: list[dict]) -> str:
    parts = []
    for doc in docs:
        parts.append(
            f"<source ref=\"{doc['source_ref']}\" title=\"{doc['title']}\">\n"
            f"{doc['body']}\n"
            f"</source>"
        )
    return "\n\n".join(parts)
