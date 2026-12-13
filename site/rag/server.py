"""Servidor do site + API do assistente (RAG-Anything / LightRAG + Gemini).

Rodar:
    cd site/rag
    .venv\\Scripts\\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8000

Se web/dist existir, o servidor também entrega o site compilado em http://127.0.0.1:8000
"""

from __future__ import annotations

import asyncio
import json
import re
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from ragcore import API_KEY, LLM_MODEL, WORKING_DIR, build_rag
import localsearch

DIST = Path(__file__).resolve().parents[1] / "web" / "dist"

rag = None
init_error: str | None = None
lock = asyncio.Lock()


@asynccontextmanager
async def lifespan(app: FastAPI):
    global rag, init_error
    try:
        rag = build_rag()
        await rag._ensure_lightrag_initialized()
        print("[server] LightRAG inicializado")
    except Exception as exc:  # noqa: BLE001
        init_error = f"{type(exc).__name__}: {exc}"
        print(f"[server] RAG indisponível: {init_error}")
    yield
    if rag is not None:
        try:
            await rag.finalize_storages()
        except Exception:
            pass


app = FastAPI(title="e-Auditoria · Assistente RAG", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatIn(BaseModel):
    question: str = Field(min_length=2, max_length=2000)


def stats() -> dict:
    status_file = Path(WORKING_DIR) / "kv_store_doc_status.json"
    chunks_file = Path(WORKING_DIR) / "kv_store_text_chunks.json"
    docs = 0
    processed = 0
    chunks = 0
    try:
        if status_file.exists():
            data = json.loads(status_file.read_text(encoding="utf-8"))
            docs = len(data)
            processed = sum(1 for d in data.values() if d.get("status") == "processed")
    except Exception:
        pass
    try:
        if chunks_file.exists():
            chunks = len(json.loads(chunks_file.read_text(encoding="utf-8")))
    except Exception:
        pass
    return {
        "indexed": processed > 0,
        "documents": processed or docs,
        "total_documents": docs,
        "chunks": chunks,
        "model": LLM_MODEL,
        "error": init_error,
        "has_key": bool(API_KEY),
        "local": localsearch.summary(),
    }


@app.get("/api/health")
async def health():
    ok = rag is not None
    return {"ok": ok, "error": init_error, **stats()}


@app.get("/api/stats")
async def get_stats():
    return stats()


def parse_sources(context: str, limit: int = 3) -> list[dict]:
    if not context:
        return []
    parts = re.split(r"\n-{2,}\s*New Chunk\s*-{2,}\n", context)
    if len(parts) == 1:
        parts = [p for p in re.split(r"\n\n+", context) if len(p) > 60]
    out = []
    seen = set()
    for p in parts:
        text = p.strip()
        if len(text) < 40:
            continue
        key = text[:80]
        if key in seen:
            continue
        seen.add(key)
        title = "Trecho da base"
        m = re.search(r"(Guia Fácil #\d+[^\n]*)", text)
        if m:
            title = m.group(1)[:120]
        elif "Guia Rápido" in text:
            title = "Guia Rápido e-Auditoria"
        out.append({"title": title, "snippet": text[:420]})
        if len(out) >= limit:
            break
    return out


@app.post("/api/chat")
async def chat(body: ChatIn):
    question = body.question.strip()
    if rag is None or not API_KEY:
        return localsearch.answer(question)
    async with lock:
        try:
            answer = await rag.aquery(question, mode="hybrid", vlm_enhanced=False)
            sources: list[dict] = []
            try:
                ctx = await rag.lightrag.aquery(question, mode="naive", only_need_context=True)
                if isinstance(ctx, str):
                    sources = parse_sources(ctx)
            except Exception as exc:  # noqa: BLE001
                print(f"[chat] fontes indisponíveis: {exc}")
            # Fallback to local if RAG returns no useful content
            if not answer or "no-context" in answer.lower() or "not able" in answer.lower() or "sorry" in answer.lower():
                print("[chat] RAG sem contexto, usando busca local")
                result = localsearch.answer(question)
                result["warning"] = "Índice RAG vazio; respondi com a busca local (BM25)."
                return result
            return {"answer": answer, "sources": sources, "mode": "rag"}
        except Exception as exc:  # noqa: BLE001
            print(f"[chat] Gemini falhou, usando busca local: {type(exc).__name__}: {exc}")
            result = localsearch.answer(question)
            result["warning"] = (
                f"Gemini indisponível ({type(exc).__name__}); respondi com a busca local."
            )
            return result


@app.post("/api/search")
async def search(body: ChatIn):
    question = body.question.strip()
    if rag is None or not API_KEY:
        return {"sources": localsearch.answer(question)["sources"], "mode": "local"}
    async with lock:
        ctx = await rag.lightrag.aquery(question, mode="naive", only_need_context=True)
    return {"sources": parse_sources(ctx if isinstance(ctx, str) else str(ctx), limit=6)}


if DIST.exists():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/favicon.svg")
    async def favicon():
        return FileResponse(DIST / "favicon.svg")

    @app.get("/{full_path:path}")
    async def spa(full_path: str):
        target = DIST / full_path
        if full_path and target.is_file():
            return FileResponse(target)
        return FileResponse(DIST / "index.html")
