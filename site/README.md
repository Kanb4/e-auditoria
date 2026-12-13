# e-Auditoria · demonstração + assistente RAG

Réplica navegável do sistema de auditoria e-Auditoria, com as ferramentas fiscais funcionando
(cálculo, conferência de arquivos, cruzamento de obrigações e geração de relatórios) e um
assistente de IA que responde usando **RAG-Anything (LightRAG)** e **Gemini**.

A documentação da plataforma (Guia Rápido e vídeos "Guia Fácil") é usada apenas como
especificação interna: define o comportamento e os resultados esperados de cada ferramenta,
e alimenta a base do assistente. Nada dela é exibido como conteúdo do site.

## Estrutura

```
site/
  web/                 frontend Vite + React + TypeScript + Tailwind
  rag/
    ragcore.py         LLM / visão / embeddings Gemini + configuração do RAG-Anything
    ingest.py          indexação do PDF e dos vídeos
    server.py          FastAPI: /api/chat, /api/stats, /api/health e o site compilado
    storage/           índice do LightRAG (gerado na ingestão)
```

## 1. Chave do Gemini

Crie `site/rag/.env` (modelo em `.env.example`):

```
GEMINI_API_KEY=sua_chave
```

A chave é obtida em <https://aistudio.google.com/apikey>. Alternativamente, defina a
variável de ambiente `GEMINI_API_KEY`.

## 2. Indexar o acervo

```powershell
cd site\rag
.\.venv\Scripts\python.exe ingest.py --pdf-only          # só o Guia Rápido
.\.venv\Scripts\python.exe ingest.py                     # PDF + 5 vídeos de validação
.\.venv\Scripts\python.exe ingest.py --videos 3          # PDF + 3 primeiros vídeos
.\.venv\Scripts\python.exe ingest.py --numbers 57,45,46  # guias específicos
.\.venv\Scripts\python.exe ingest.py --all --skip-pdf    # os 54 vídeos
```

O PDF é lido com PyMuPDF (texto por página) e inserido via `insert_content_list`.
Cada vídeo passa por: detecção de cenas → descrição dos quadros com Gemini → transcrição
do áudio com faster-whisper (`small`, português). Tudo local, exceto a descrição visual.

> A ingestão é incremental: rodar de novo não reindexa o que já está no `storage/`.
> Para começar do zero, apague `site/rag/storage/`.

## 3. Subir o site

```powershell
cd site\rag
.\.venv\Scripts\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8000
```

Abra <http://127.0.0.1:8000>. O servidor entrega `site/web/dist` e a API.
Durante o desenvolvimento do frontend: `cd site\web; npm run dev` (proxy `/api` para a
porta 8000).

## Status

- [x] Frontend (telas, modais, filtros, chat)
- [x] Backend FastAPI + busca local no PDF (funciona **sem** chave)
- [x] Ingestão de PDF/vídeos implementada
- [ ] `GEMINI_API_KEY` no `site/rag/.env` — **pendente** (usuário vai adicionar depois)
- [ ] Ingestão do PDF + 5 vídeos e teste do `/api/chat` com RAG
- [ ] Ingestão dos 54 vídeos

## Endpoints

| Rota | Descrição |
| --- | --- |
| `GET /api/health` | estado do RAG e do índice |
| `GET /api/stats` | documentos e chunks indexados |
| `POST /api/chat` | `{ "question": "..." }` → `{ answer, sources }` |
| `POST /api/search` | trechos da base para uma pergunta |

## Telas

`/` portal · `/drive` e-Drive · `/auditor` e-Auditor · `/recuperador` e-Recuperador ·
`/calculador` Calculador · `/monitoramento` Monitoramento Fiscal · `/tarefas` índice das
ferramentas · `/tarefas/:slug` ferramenta em execução (calculadora, conferência de arquivo,
cruzamento, geração de arquivo ou lista operável).

O e-Auditor faz auditoria real de arquivos SPED: o analisador em `web/src/lib/sped.ts` lê o
arquivo, conta registros por bloco, extrai empresa/período/notas e gera achados estruturais e
fiscais (0000/9999, C100 x C170, C190, E110, chave de acesso, duplicidades, CST/CFOP, bloco M).
Sem arquivo, a tela usa a amostra de demonstração. Os mesmos achados alimentam o relatório e o
CSV exportado.

O catálogo de ferramentas fica em `web/src/lib/rotinas.ts` e as calculadoras fiscais em
`web/src/lib/calcTools.ts`.
