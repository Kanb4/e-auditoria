"""Busca local (sem IA) sobre o Guia Rápido em PDF e os títulos dos Guias Fáceis.

Serve de fallback enquanto a chave do Gemini não está configurada e também quando a
API falha (cota, rede). É uma busca BM25 simples, sem embeddings, em português.
"""

from __future__ import annotations

import math
import os
import re
import unicodedata
from collections import Counter
from dataclasses import dataclass, field
from functools import lru_cache
from pathlib import Path

import pymupdf

BASE = Path(__file__).resolve().parents[2]
PDF = Path(os.getenv("RAG_PDF", str(BASE / "Guia_Rapido_e-Auditoria_atualizado 1.pdf")))
VIDEOS_DIR = BASE / "Guia Fácil"

STOPWORDS = {
    "a", "o", "as", "os", "um", "uma", "uns", "umas", "de", "do", "da", "dos", "das",
    "em", "no", "na", "nos", "nas", "por", "para", "pra", "com", "sem", "sob", "sobre",
    "entre", "e", "ou", "mas", "que", "se", "como", "quando", "onde", "qual", "quais",
    "quem", "cujo", "cuja", "é", "são", "ser", "estar", "está", "estão", "foi", "foram",
    "era", "eram", "tem", "têm", "ter", "havia", "há", "ao", "aos", "à", "às", "pelo",
    "pela", "pelos", "pelas", "num", "numa", "nuns", "numas", "isso", "isto", "aquilo",
    "este", "esta", "estes", "estas", "esse", "essa", "esses", "essas", "aquele",
    "aquela", "aqueles", "aquelas", "meu", "minha", "meus", "minhas", "seu", "sua",
    "seus", "suas", "nosso", "nossa", "nossos", "nossas", "eu", "tu", "ele", "ela",
    "nós", "vós", "eles", "elas", "você", "vocês", "me", "te", "lhe", "lhes", "nos",
    "vos", "mim", "ti", "si", "não", "sim", "mais", "menos", "muito", "muita", "muitos",
    "muitas", "pouco", "pouca", "todo", "toda", "todos", "todas", "cada", "outro",
    "outra", "outros", "outras", "mesmo", "mesma", "também", "só", "apenas", "já",
    "ainda", "depois", "antes", "durante", "até", "desde", "quando", "porque", "pois",
    "então", "assim", "aqui", "ali", "lá", "agora", "hoje", "dia", "vez", "bem", "mal",
    "fazer", "faz", "feito", "pode", "podem", "poder", "deve", "devem", "dever",
    "quero", "quer", "preciso", "precisa", "ajuda", "ajudar", "falar", "fala", "dizer",
    "diz", "ver", "vê", "vou", "vai", "vamos", "funciona", "funcionar", "funcionalidade",
}

BRAND = {"e-auditoria"}
PRIVATE_USE = re.compile(r"[\ue000-\uf8ff]")
GUIDE_RE = re.compile(r"^(\d+)\s*[-–—]\s*(.*?)\s*[-–—]\s*Guia F[áa]cil #(\d+)(.*)$")


def _norm(text: str) -> str:
    lowered = text.lower()
    stripped = unicodedata.normalize("NFKD", lowered)
    return "".join(ch for ch in stripped if not unicodedata.combining(ch))


def _stem(token: str) -> str:
    """Radical leve para português: recuperador/recuperação, tributos/tributária..."""
    return token[:7] if len(token) > 7 else token


def _tokens(text: str) -> list[str]:
    out = []
    for raw in re.findall(r"[a-z0-9]+", _norm(text)):
        if len(raw) < 3 and not raw.isdigit():
            continue
        if len(raw) < 2:
            continue
        if raw in STOPWORDS:
            continue
        out.append(_stem(raw))
    return out


def _clean(text: str) -> str:
    text = PRIVATE_USE.sub("•", text)
    text = text.replace("\xa0", " ")
    lines = []
    for line in text.splitlines():
        line = re.sub(r"\s+", " ", line).strip()
        if line:
            lines.append(line)
    return "\n".join(lines)


@dataclass
class Chunk:
    kind: str
    title: str
    text: str
    page: int = 0
    numero: int = 0
    tokens: list[str] = field(default_factory=list)
    tf: Counter = field(default_factory=Counter)
    title_tokens: set[str] = field(default_factory=set)

    def __post_init__(self) -> None:
        if not self.tokens:
            self.tokens = _tokens(self.text + "\n" + self.title)
        if not self.tf:
            self.tf = Counter(self.tokens)
        if not self.title_tokens:
            self.title_tokens = set(_tokens(self.title))


@dataclass
class Index:
    chunks: list[Chunk]
    idf: dict[str, float]
    avgdl: float
    modules: list[tuple[int, str]]
    guide_count: int


def _guide_files() -> list[dict]:
    guides = []
    if not VIDEOS_DIR.exists():
        return guides
    for f in sorted(VIDEOS_DIR.glob("*.mp4")):
        m = GUIDE_RE.match(f.stem)
        if not m:
            continue
        guides.append(
            {
                "order": int(m.group(1)),
                "title": m.group(2).strip().replace("：", ": ").strip(),
                "numero": int(m.group(3)),
                "part": m.group(4).strip(),
            }
        )
    return guides


def _pdf_chunks() -> tuple[list[Chunk], list[tuple[int, str]]]:
    chunks: list[Chunk] = []
    modules: list[tuple[int, str]] = []
    if not PDF.exists():
        return chunks, modules

    doc = pymupdf.open(PDF)
    current = "Guia Rápido"
    try:
        for pno, page in enumerate(doc):
            text = _clean(page.get_text("text"))
            lines = [ln for ln in text.splitlines() if ln and ln.lower() not in BRAND]
            if not lines:
                continue

            heading = current
            if pno >= 2 and re.fullmatch(r"\d{1,2}", lines[0]) and len(lines) > 1:
                num = int(lines[0])
                heading = lines[1]
                modules.append((num, heading))
            elif pno >= 3 and lines[0] and len(lines[0]) < 120:
                heading = lines[0]
            elif pno == 1:
                heading = "Sumário"
            elif pno == 0:
                heading = "Capa"
            current = heading

            buf: list[str] = []
            size = 0
            for line in lines:
                add = len(line) + 1
                if buf and size + add > 780:
                    body = "\n".join(buf)
                    chunks.append(Chunk(kind="pdf", title=heading, text=body, page=pno + 1))
                    buf, size = [], 0
                buf.append(line)
                size += add
            if buf:
                chunks.append(Chunk(kind="pdf", title=heading, text="\n".join(buf), page=pno + 1))
    finally:
        doc.close()

    # remove duplicatas de módulos mantendo a ordem
    seen = set()
    unique = []
    for num, title in modules:
        if num in seen:
            continue
        seen.add(num)
        unique.append((num, title))
    nums = {n for n, _ in unique}
    if 1 in nums and 2 not in nums and 3 in nums:
        unique.insert(1, (2, "Transmissão de SPED"))
    return chunks, unique


@lru_cache(maxsize=1)
def _index() -> Index:
    chunks, modules = _pdf_chunks()
    guides = _guide_files()
    for g in guides:
        label = g["title"] + (f" ({g['part']})" if g["part"] else "")
        text = (
            f"Guia Fácil #{g['numero']}: {label}. "
            f"Vídeo tutorial da plataforma e-Auditoria."
        )
        chunks.append(Chunk(kind="guide", title=label, text=text, numero=g["numero"]))

    df: Counter = Counter()
    for c in chunks:
        df.update(set(c.tokens))
    n = max(1, len(chunks))
    idf = {t: math.log(1 + (n - d + 0.5) / (d + 0.5)) for t, d in df.items()}
    avgdl = sum(len(c.tokens) for c in chunks) / n if chunks else 0.0
    return Index(chunks=chunks, idf=idf, avgdl=avgdl, modules=modules, guide_count=len(guides))


def _excerpt(text: str, limit: int = 460, terms: list[str] | None = None) -> str:
    text = re.sub(r"\n?•\s*", "\n", text)
    text = re.sub(r"\b(?:[A-ZÀ-Ý]\s){2,}[A-ZÀ-Ý]\b", lambda m: m.group(0).replace(" ", ""), text)
    text = re.sub(r"[ \t]+", " ", text)
    sentences = [s.strip(" -–—") for s in re.split(r"(?<=[.!?])\s+|\n+", text)]
    sentences = [s for s in sentences if len(s) > 3]
    # descarta títulos/etiquetas em caixa alta ("O QUE FAZ", "MÓDULO 12")
    readable = []
    for s in sentences:
        letters = [ch for ch in s if ch.isalpha()]
        upper_ratio = (sum(1 for ch in letters if ch.isupper()) / len(letters)) if letters else 0
        if len(s) < 25 and upper_ratio > 0.5:
            continue
        if upper_ratio > 0.75 and len(s) < 70:
            continue
        readable.append(s)
    sentences = readable or sentences

    if terms and sentences:
        qset = set(terms)
        ranked = sorted(
            ((len(set(_tokens(s)) & qset), -i, s) for i, s in enumerate(sentences)),
            reverse=True,
        )
        chosen = [s for hits, _, s in ranked[:4] if hits > 0]
        picked = [s for s in sentences if s in set(chosen)]
        if picked:
            sentences = picked

    out = " ".join(sentences).strip()
    out = re.sub(r"\s+", " ", out)
    if len(out) <= limit:
        return out
    cut = out[:limit]
    if " " in cut:
        cut = cut[: cut.rfind(" ")]
    return cut.rstrip(" ,.;:") + "…"


def _label(chunk: Chunk) -> str:
    if chunk.kind == "guide":
        return f"Guia Fácil #{chunk.numero} — {chunk.title} (vídeo)"
    return f"{chunk.title} (Guia Rápido, p. {chunk.page})"


def _page_text(chunk: Chunk) -> str:
    """Junta os blocos da mesma página para o trecho citado não começar no meio."""
    if chunk.kind == "guide":
        return chunk.text
    idx = _index()
    parts = [
        c.text
        for c in idx.chunks
        if c.kind == "pdf" and c.page == chunk.page and c.title == chunk.title
    ]
    return "\n".join(parts) if parts else chunk.text


def search(question: str, limit: int = 4) -> list[tuple[Chunk, float]]:
    idx = _index()
    exact = re.fullmatch(r"\s*(?:guia(?:\s+facil)?|video)\s*#?\s*(\d{1,2})\s*", _norm(question))
    if exact:
        numero = int(exact.group(1))
        found = [c for c in idx.chunks if c.kind == "guide" and c.numero == numero]
        return [(c, 10.0) for c in found][:limit]

    q_tokens = [t for t in _tokens(question)]
    if not q_tokens or not idx.chunks:
        return []
    q_set = list(dict.fromkeys(q_tokens))
    q_full = " ".join(_norm(question).split())
    k1, b = 1.5, 0.75
    scored: list[tuple[Chunk, float]] = []
    for chunk in idx.chunks:
        dl = max(1, len(chunk.tokens))
        score = 0.0
        for term in q_set:
            tf = chunk.tf.get(term, 0)
            if not tf:
                continue
            idf = idx.idf.get(term, 1.0)
            denom = tf + k1 * (1 - b + b * dl / (idx.avgdl or 1))
            score += idf * tf * (k1 + 1) / denom
            if term in chunk.title_tokens:
                score += idf * 1.8
        if score and q_full and len(q_full) > 8 and q_full in _norm(chunk.text):
            score += 2.5
        if chunk.kind == "guide":
            score *= 0.6
        else:
            score *= 1.15
        if score > 0:
            scored.append((chunk, score))
    scored.sort(key=lambda x: x[1], reverse=True)
    # evita repetir o mesmo módulo/página
    out: list[tuple[Chunk, float]] = []
    seen = set()
    for chunk, score in scored:
        key = (chunk.kind, chunk.title, chunk.page)
        if key in seen:
            continue
        seen.add(key)
        out.append((chunk, score))
        if len(out) >= limit:
            break
    return out


def _modules_answer() -> dict:
    idx = _index()
    lines = ["Os módulos do Guia Rápido são:", ""]
    for num, title in idx.modules:
        lines.append(f"{num:02d}. {title}")
    lines += [
        "",
        f"Além deles, a pasta traz **{idx.guide_count} Guias Fáceis em vídeo**, "
        "com o passo a passo de cada ferramenta. Pergunte por um módulo específico "
        "para eu trazer o trecho correspondente.",
    ]
    sources = [
        {
            "title": f"{num:02d}. {title}",
            "snippet": "Módulo do Guia Rápido e-Auditoria.",
        }
        for num, title in idx.modules[:6]
    ]
    return {"answer": "\n".join(lines), "sources": sources, "mode": "local"}


def answer(question: str) -> dict:
    idx = _index()
    q = _norm(question)
    if ("modulo" in q or "ferramenta" in q) and any(
        w in q for w in ("quais", "todos", "lista", "14", "quantos")
    ):
        return _modules_answer()

    hits = search(question, limit=4)
    if not hits:
        return {
            "answer": (
                "não encontrei trechos suficientes no Guia "
                "Rápido nem nos títulos dos Guias Fáceis para essa pergunta. Tente "
                "usar termos da plataforma (e-Drive, e-Auditor, e-Recuperador, SPED, "
                "NCM/CEST, Simples Nacional...). Com a chave do Gemini configurada, o "
                "assistente também consulta as transcrições dos 54 vídeos."
            ),
            "sources": [],
            "mode": "local",
        }

    best = hits[0][0]
    if best.kind == "guide":
        intro = (
            "Encontrei este Guia Fácil em vídeo. A transcrição completa entra no "
            "assistente quando a chave do Gemini for configurada."
        )
    else:
        intro = (
            "A chave do Gemini ainda não está configurada, então respondi com busca "
            "por palavras-chave no Guia Rápido e nos títulos dos Guias Fáceis."
        )

    blocks = [intro]
    q_terms = _tokens(question)
    sources = []
    for chunk, score in hits[:3]:
        body = _excerpt(_page_text(chunk), 460, q_terms)
        blocks.append(f"**{_label(chunk)}**\n{body}")
        sources.append(
            {
                "title": _label(chunk),
                "snippet": _excerpt(_page_text(chunk), 300, q_terms),
                "score": round(score, 2),
            }
        )

    if len(hits) > 1:
        blocks.append(
            f"_Encontrei {len(hits)} trechos relacionados. Refine a pergunta ou abra a "
            "Base de conhecimento para ver os 14 módulos e os 54 guias._"
        )

    return {"answer": "\n\n".join(blocks), "sources": sources, "mode": "local"}


def summary() -> dict:
    idx = _index()
    return {
        "pdf_chunks": sum(1 for c in idx.chunks if c.kind == "pdf"),
        "guides": idx.guide_count,
        "modules": len(idx.modules),
    }
