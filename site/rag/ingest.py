"""Indexação do acervo da pasta no RAG-Anything.

Uso (na pasta site/rag):
    .venv\\Scripts\\python.exe ingest.py                 # PDF + 5 vídeos (curados)
    .venv\\Scripts\\python.exe ingest.py --videos 3      # só 3 vídeos
    .venv\\Scripts\\python.exe ingest.py --numbers 57,45 --skip-pdf
    .venv\\Scripts\\python.exe ingest.py --pdf-only
    .venv\\Scripts\\python.exe ingest.py --all          # os 54 vídeos

O PDF é lido com PyMuPDF (texto real, página a página) e inserido via
`insert_content_list`. Os vídeos entram como conteúdo multimodal "video":
o RAG-Anything detecta cenas, descreve keyframes com o modelo de visão e
transcreve o áudio com faster-whisper — tudo local, exceto a descrição visual.
"""

from __future__ import annotations

import argparse
import asyncio
import os
import re
import sys
from pathlib import Path

import pymupdf

from ragcore import WORKING_DIR, build_rag

BASE = Path(__file__).resolve().parents[2]  # .../Auditoria
VIDEOS_DIR = BASE / "Guia Fácil"
DEFAULT_PDF = BASE / "Guia_Rapido_e-Auditoria_atualizado 1.pdf"
DEFAULT_NUMBERS = "57,45,46,44,28"
IMG_DIR = Path(WORKING_DIR) / "_pdf_pages"


def parse_guides() -> list[dict]:
    guides = []
    for f in sorted(VIDEOS_DIR.glob("*.mp4")):
        m = re.match(r"^(\d+)\s*[-–—]\s*(.*?)\s*[-–—]\s*Guia F[áa]cil #(\d+)(.*)$", f.stem)
        if m:
            guides.append(
                {
                    "order": int(m.group(1)),
                    "title": m.group(2).strip(),
                    "numero": int(m.group(3)),
                    "part": m.group(4).strip(),
                    "path": f,
                }
            )
    return guides


def pdf_content_list(pdf_path: Path) -> list[dict]:
    doc = pymupdf.open(pdf_path)
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    items: list[dict] = []

    # capa como imagem (o restante do PDF é texto)
    page = doc[0]
    pix = page.get_pixmap(dpi=140)
    cover = IMG_DIR / "capa-guia-rapido.png"
    pix.save(cover)
    items.append(
        {
            "type": "image",
            "img_path": str(cover.resolve()),
            "image_caption": ["Capa do Guia Rápido e-Auditoria — os 14 módulos da plataforma"],
            "image_footnote": [],
            "page_idx": 0,
        }
    )

    for i, page in enumerate(doc):
        text = page.get_text().strip()
        if text:
            items.append({"type": "text", "text": text, "page_idx": i})

    size = doc.page_count
    doc.close()
    print(f"[pdf] {pdf_path.name}: {size} páginas, {len(items)} blocos")
    return items


async def ingest_pdf(rag) -> None:
    pdf_path = Path(os.getenv("RAG_PDF", DEFAULT_PDF))
    if not pdf_path.exists():
        print(f"[pdf] não encontrado: {pdf_path}")
        return
    content = pdf_content_list(pdf_path)
    print("[pdf] indexando no LightRAG (extração de entidades + embeddings)...")
    await rag.insert_content_list(
        content_list=content,
        file_path=str(pdf_path.resolve()),
        display_stats=True,
    )
    print("[pdf] concluído")


async def ingest_video(rag, guide: dict) -> None:
    path = guide["path"].resolve()
    caption = f"Guia Fácil #{guide['numero']} — {guide['title']}"
    if guide.get("part"):
        caption += f" ({guide['part']})"
    content = [
        {
            "type": "video",
            "video_path": str(path),
            "video_caption": [caption],
            "page_idx": 0,
        }
    ]
    print(f"[video] {path.name}")
    await rag.insert_content_list(
        content_list=content,
        file_path=str(path),
        display_stats=True,
    )
    print(f"[video] concluído: Guia Fácil #{guide['numero']}")


async def main() -> int:
    ap = argparse.ArgumentParser(description="Indexa o Guia Rápido e os Guias Fáceis no RAG-Anything")
    ap.add_argument("--numbers", default=DEFAULT_NUMBERS, help="números dos Guias Fáceis separados por vírgula")
    ap.add_argument("--videos", type=int, default=0, help="quantidade de vídeos (0 = usar --numbers)")
    ap.add_argument("--all", action="store_true", help="todos os 54 vídeos")
    ap.add_argument("--skip-pdf", action="store_true")
    ap.add_argument("--pdf-only", action="store_true")
    args = ap.parse_args()

    guides = parse_guides()
    if args.all:
        chosen = guides
    elif args.videos:
        chosen = guides[: args.videos]
    else:
        nums = {int(x) for x in args.numbers.split(",") if x.strip()}
        chosen = [g for g in guides if g["numero"] in nums]

    print(f"Acervo: {len(guides)} vídeos na pasta")
    if not args.pdf_only:
        for g in chosen:
            print(f"  · #{g['numero']} — {g['title'][:70]}")

    rag = build_rag()
    await rag._ensure_lightrag_initialized()

    errors = 0
    try:
        if not args.skip_pdf:
            try:
                await ingest_pdf(rag)
            except Exception as exc:  # noqa: BLE001
                errors += 1
                print(f"[pdf] ERRO: {type(exc).__name__}: {exc}")

        if not args.pdf_only:
            for g in chosen:
                try:
                    await ingest_video(rag, g)
                except Exception as exc:  # noqa: BLE001
                    errors += 1
                    print(f"[video] ERRO em #{g['numero']}: {type(exc).__name__}: {exc}")
    finally:
        try:
            await rag.finalize_storages()
        except Exception as exc:  # noqa: BLE001
            print(f"[storage] aviso ao finalizar: {exc}")

    print(f"Fim. Erros: {errors}")
    print(f"Índice em: {WORKING_DIR}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
