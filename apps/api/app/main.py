import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.chat import client_key, enforce_daily, load_snapshot, prepare, stream_answer
from app.db import get_session, init_db, session_scope
from app.github_sync import mark_sync_failed, reindex_knowledge, sync_public

log = logging.getLogger("aman")
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")


def _sync_if_empty() -> None:
    session = session_scope()
    try:
        reindex_knowledge(session)
        existing = session.execute(text("SELECT login FROM profile LIMIT 1")).first()
        if existing is None:
            sync_public(session)
    except Exception:
        log.info("initial public sync failed")
        session.rollback()
        try:
            mark_sync_failed(session, "initial")
        except Exception:
            session.rollback()
    finally:
        session.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    asyncio.create_task(asyncio.to_thread(_sync_if_empty))
    yield


app = FastAPI(title="aman.dev", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)


class HistoryItem(BaseModel):
    role: str
    content: str = Field(max_length=2000)


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=1500)
    history: list[HistoryItem] = Field(default_factory=list, max_length=6)


@app.get("/health")
def health(session: Session = Depends(get_session)):
    session.execute(text("SELECT 1"))
    return {"ok": True}


@app.get("/v1/snapshot")
def snapshot(session: Session = Depends(get_session)):
    return load_snapshot(session)


@app.post("/v1/sync")
def sync_now(request: Request, session: Session = Depends(get_session)):
    host = request.client.host if request.client else ""
    if host not in {"127.0.0.1", "::1", "localhost"}:
        raise HTTPException(status_code=403, detail="Sync is local only.")
    try:
        result = sync_public(session)
    except Exception as exc:
        log.info("sync failed")
        mark_sync_failed(session, exc.__class__.__name__)
        raise HTTPException(status_code=502, detail="GitHub sync failed.") from exc
    return result


@app.post("/v1/chat")
async def chat(body: ChatIn, request: Request, session: Session = Depends(get_session)):
    peer = request.client.host if request.client else None
    enforce_daily(session, client_key(peer, request.headers.get("x-forwarded-for")))
    messages, sources = prepare(
        session,
        body.message,
        [item.model_dump() for item in body.history],
    )

    async def events():
        yield _sse({"type": "sources", "sources": sources})
        try:
            async for token in stream_answer(messages):
                yield _sse({"type": "token", "text": token})
        except HTTPException as exc:
            yield _sse({"type": "error", "detail": str(exc.detail)})
            return
        yield _sse({"type": "done"})

    return StreamingResponse(events(), media_type="text/event-stream")


def _sse(payload: dict) -> str:
    import json

    return f"data: {json.dumps(payload, ensure_ascii=False)}\n\n"
