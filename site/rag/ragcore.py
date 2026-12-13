"""Núcleo do RAG: RAG-Anything (LightRAG) + Gemini.

Este módulo concentra:
- funções de LLM / visão / embeddings via Google Gemini;
- a configuração do RAGAnything usada tanto na ingestão quanto no servidor.

A chave é lida de site/rag/.env (GEMINI_API_KEY) ou da variável de ambiente.
"""

from __future__ import annotations

import base64
import os
from functools import partial
from pathlib import Path
from typing import Any

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / ".env")

# Ensure venv Scripts is in PATH so `mineru` command works on Windows
venv_scripts = ROOT / ".venv" / "Scripts"
if venv_scripts.exists():
    os.environ["PATH"] = str(venv_scripts) + os.pathsep + os.environ.get("PATH", "")

# --- limites de concorrência (tier gratuito do Gemini) -----------------------
os.environ.setdefault("MAX_ASYNC", "1")
os.environ.setdefault("EMBEDDING_FUNC_MAX_ASYNC", "1")
os.environ.setdefault("MAX_PARALLEL_INSERT", "1")
os.environ.setdefault("SUMMARY_LANGUAGE", "Portuguese")
os.environ.setdefault("LLM_MODEL_MAX_ASYNC", "1")
os.environ.setdefault("EMBEDDING_BATCH_SIZE", "1")
# --- vídeo: menos cenas => menos chamadas de visão ----------------------------
os.environ.setdefault("VIDEO_MAX_SCENES", "8")
os.environ.setdefault("VIDEO_MIN_SCENE_DURATION", "6")
os.environ.setdefault("VIDEO_SCENE_THRESHOLD", "32")
# --- áudio: transcrição local em português -----------------------------------
os.environ.setdefault("WHISPER_MODEL", "small")
os.environ.setdefault("WHISPER_LANGUAGE", "pt")

API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or ""
LLM_MODEL = os.getenv("GEMINI_LLM_MODEL", "gemini-2.5-flash")
VISION_MODEL = os.getenv("GEMINI_VISION_MODEL", LLM_MODEL)
EMBED_MODEL = os.getenv("GEMINI_EMBED_MODEL", "gemini-embedding-001")
EMBED_DIM = int(os.getenv("GEMINI_EMBED_DIM", "3072"))
WORKING_DIR = os.getenv("RAG_WORKING_DIR", str(ROOT / "storage"))
os.environ.setdefault("EMBEDDING_DIM", str(EMBED_DIM))

from lightrag.llm.gemini import gemini_complete_if_cache, gemini_embed  # noqa: E402
from lightrag.utils import EmbeddingFunc  # noqa: E402
from google import genai  # noqa: E402
from google.genai import types  # noqa: E402
from raganything import RAGAnything, RAGAnythingConfig  # noqa: E402

_client: genai.Client | None = None


def _require_key() -> str:
    if not API_KEY:
        raise RuntimeError(
            "GEMINI_API_KEY não configurada. Crie site/rag/.env com GEMINI_API_KEY=... "
            "(veja .env.example)."
        )
    return API_KEY


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        _client = genai.Client(api_key=_require_key())
    return _client


def _split_data_url(url: str) -> tuple[bytes, str]:
    # data:image/jpeg;base64,....
    header, _, b64 = url.partition(",")
    mime = "image/jpeg"
    if header.startswith("data:") and ";" in header:
        mime = header[5:].split(";")[0] or mime
    return base64.b64decode(b64), mime


from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from google.genai.errors import ServerError

@retry(
    wait=wait_exponential(multiplier=2, min=4, max=60),
    stop=stop_after_attempt(5),
    retry=retry_if_exception_type(ServerError),
    reraise=True,
)
async def llm_model_func(
    prompt: str,
    system_prompt: str | None = None,
    history_messages: list[dict[str, Any]] | None = None,
    **kwargs: Any,
) -> str:
    """LLM de texto (extração de entidades/relações e respostas)."""
    return await gemini_complete_if_cache(
        LLM_MODEL,
        prompt,
        system_prompt=system_prompt,
        history_messages=history_messages or [],
        api_key=_require_key(),
        **kwargs,
    )


@retry(
    wait=wait_exponential(multiplier=2, min=4, max=60),
    stop=stop_after_attempt(5),
    retry=retry_if_exception_type(ServerError),
    reraise=True,
)
async def vision_model_func(
    prompt: str,
    system_prompt: str | None = None,
    history_messages: list[dict[str, Any]] | None = None,
    image_data: str | None = None,
    messages: list[dict[str, Any]] | None = None,
    **kwargs: Any,
) -> str:
    """Modelo de visão para frames de vídeo / páginas do PDF."""
    if not image_data and not messages:
        return await llm_model_func(prompt, system_prompt, history_messages, **kwargs)

    parts: list[types.Part] = []
    system = system_prompt

    if messages:
        for msg in messages:
            role = msg.get("role")
            content = msg.get("content")
            if role == "system" and isinstance(content, str):
                system = content
                continue
            if isinstance(content, str):
                parts.append(types.Part.from_text(text=content))
                continue
            for block in content or []:
                if block.get("type") == "text":
                    parts.append(types.Part.from_text(text=block.get("text", "")))
                elif block.get("type") == "image_url":
                    url = (block.get("image_url") or {}).get("url", "")
                    if url.startswith("data:"):
                        data, mime = _split_data_url(url)
                        parts.append(types.Part.from_bytes(data=data, mime_type=mime))
    else:
        if prompt:
            parts.append(types.Part.from_text(text=prompt))
        try:
            from raganything.image_signature import image_mime_type

            raw = base64.b64decode(image_data[:64])
            mime = image_mime_type(raw) or "image/jpeg"
        except Exception:
            mime = "image/jpeg"
        parts.append(types.Part.from_bytes(data=base64.b64decode(image_data), mime_type=mime))

    config = types.GenerateContentConfig(
        system_instruction=system or None,
        temperature=0.2,
    )
    resp = await _get_client().aio.models.generate_content(
        model=VISION_MODEL,
        contents=parts,
        config=config,
    )
    return resp.text or ""


embedding_func = EmbeddingFunc(
    embedding_dim=EMBED_DIM,
    max_token_size=2048,
    func=partial(gemini_embed.func, model=EMBED_MODEL, api_key=API_KEY),
)


def build_rag() -> RAGAnything:
    """Cria a instância do RAG-Anything usada pela ingestão e pelo servidor."""
    config = RAGAnythingConfig(
        working_dir=WORKING_DIR,
        parser="mineru",
        parse_method="auto",
        enable_image_processing=True,
        enable_table_processing=True,
        enable_equation_processing=True,
        enable_audio_processing=True,
        enable_video_processing=True,
        max_concurrent_files=1,
    )
    return RAGAnything(
        config=config,
        llm_model_func=llm_model_func,
        vision_model_func=vision_model_func,
        embedding_func=embedding_func,
    )
