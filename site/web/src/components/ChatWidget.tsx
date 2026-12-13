import { useEffect, useRef, useState } from "react";
import { Bot, ChevronDown, Loader2, Send, Sparkles, X, RefreshCw } from "lucide-react";

function saveChatHistory(messages: any[]) {
  try {
    const history = messages
      .filter((m) => m.role === "user")
      .map((userMsg) => {
        const assistantMsg = messages.find((m, i) => m.role === "assistant" && i > messages.indexOf(userMsg));
        return {
          id: crypto.randomUUID(),
          question: userMsg.content,
          answer: assistantMsg?.content || "",
          sources: assistantMsg?.sources?.map((s: any) => s.title) || [],
          timestamp: Date.now(),
        };
      });
    const existing = JSON.parse(localStorage.getItem("chatHistory") || "[]");
    const merged = [...history, ...existing].slice(0, 50);
    localStorage.setItem("chatHistory", JSON.stringify(merged));
  } catch {}
}

function showToast(message: string, type: "error" | "info" = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `fixed bottom-6 left-1/2 z-[60] w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 rounded-lg px-4 py-3 text-center text-[12.5px] font-medium shadow-2xl fade-up ${
    type === "error" ? "bg-red-600 text-white" : "bg-[#1f2b57] text-white"
  }`;
  toast.innerHTML = `<div class="flex items-center justify-center gap-2">${type === "error" ? '<span class="size-5 grid place-items-center"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></span>' : ""}${message}</div>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translate(-50%, 10px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

type Source = { title: string; snippet: string; score?: number };
type Msg = {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  mode?: "rag" | "local";
};

const suggestions = [
  "O que é o e-Recuperador e quais teses ele cobre?",
  "Como auditar o LMC para postos de combustíveis?",
  "Como funciona a segregação de receitas no Simples?",
  "Quais são os 14 módulos da plataforma?",
];

const fallback =
  "O assistente ainda não está conectado à base. Rode a indexação do RAG (`rag/ingest.py`) com a sua chave Gemini para eu responder com a legislação e a documentação técnica da plataforma.";

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function Markdown({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="chat-md text-[13px] leading-relaxed text-[#39404d]">
      {blocks.map((block, bi) => {
        const lines = block.split("\n");
        const isList = lines.every((l) => /^\s*[-•]\s+/.test(l));
        if (isList) {
          return (
            <ul key={bi}>
              {lines.map((l, li) => (
                <li key={li}>{renderInline(l.replace(/^\s*[-•]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <span key={li}>
                {renderInline(l)}
                {li < lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [showSources, setShowSources] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy, open]);

  const [lastQuestion, setLastQuestion] = useState<string>("");

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setLastQuestion(q);
    setMessages((m) => [...m, { role: "user", content: q }]);
    setInput("");
    setBusy(true);
    const apiBase = import.meta.env.VITE_API_URL || "";
    try {
      const res = await fetch(`${apiBase}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const newAssistantMsg = {
        role: "assistant" as const,
        content: data.answer || fallback,
        sources: data.sources,
        mode: (data.mode === "local" ? "local" : "rag") as "local" | "rag",
      };
      setMessages((m) => {
        const updated = [...m, newAssistantMsg];
        saveChatHistory(updated);
        return updated;
      });
    } catch {
      showToast("Erro ao conectar com o backend. Usando busca local.", "error");
      setMessages((m) => [...m, { role: "assistant", content: fallback }]);
    } finally {
      setBusy(false);
    }
  }

  function retryLast() {
    if (lastQuestion) ask(lastQuestion);
  }

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[560px] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_70px_-12px_rgba(20,30,80,0.45)] ring-1 ring-black/5 fade-up">
          <div className="flex items-center gap-3 bg-gradient-to-r from-[#3a50bf] via-[#4057c7] to-[#5d89e8] px-4 py-3.5 text-white">
            <div className="grid size-9 place-items-center rounded-full bg-white/15">
              <Sparkles size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-[13.5px] font-semibold leading-tight">
                Assistente e-Auditoria
              </div>
              <div className="truncate text-[11px] text-white/75">
                Legislação e base técnica da plataforma
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
              aria-label="Fechar assistente"
            >
              <X size={17} />
            </button>
          </div>

          <div ref={scroller} className="thin-scroll flex-1 space-y-3 overflow-y-auto bg-[#f6f7fb] px-3.5 py-4">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-[#4057c7]/10 text-[#4057c7]">
                    <Bot size={15} />
                  </div>
                  <div className="rounded-xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-[#39404d] shadow-sm">
                    Olá! Sou o assistente da plataforma. Pergunte sobre os módulos, a apuração
                    de tributos ou a análise de arquivos — e respondo com o que está na base.
                  </div>
                </div>
                <div className="ml-9 flex flex-wrap gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => ask(s)}
                      className="rounded-full border border-[#cdd6ee] bg-white px-3 py-1.5 text-left text-[11.5px] text-[#3f4a68] transition hover:border-[#7d95e0] hover:bg-[#eef2ff]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex items-start gap-2.5"}>
                {m.role === "assistant" && (
                  <div className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-[#4057c7]/10 text-[#4057c7]">
                    <Bot size={15} />
                  </div>
                )}
                <div className={`max-w-[86%] ${m.role === "user" ? "" : "space-y-1.5"}`}>
                  <div
                    className={
                      m.role === "user"
                        ? "rounded-xl rounded-tr-sm bg-[#4057c7] px-3.5 py-2.5 text-[13px] leading-relaxed text-white shadow-sm"
                        : "rounded-xl rounded-tl-sm bg-white px-3.5 py-2.5 shadow-sm"
                    }
                  >
                    {m.role === "user" ? m.content : <Markdown text={m.content} />}
                  </div>
                  {m.role === "assistant" && m.mode === "local" && (
                    <div className="flex justify-start">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#fff6e0] px-2 py-0.5 text-[10px] font-semibold text-[#9a6b12]">
                        <span className="size-1.5 rounded-full bg-[#d9a72a]" />
                        Busca local · sem IA
                      </span>
                    </div>
                  )}
                  {!!m.sources?.length && (
                    <div>
                      <button
                        onClick={() => setShowSources(showSources === i ? null : i)}
                        className="flex items-center gap-1 text-[11px] font-medium text-[#5c6b99] hover:text-[#4057c7]"
                      >
                        <ChevronDown
                          size={12}
                          className={showSources === i ? "rotate-180 transition" : "transition"}
                        />
                        {m.sources.length} fonte{m.sources.length > 1 ? "s" : ""} da base
                      </button>
                      {showSources === i && (
                        <div className="mt-1.5 space-y-1.5">
                          {m.sources.map((s, si) => (
                            <div
                              key={si}
                              className="rounded-lg border border-[#e0e5f1] bg-white px-2.5 py-2 text-[11px] text-[#5a6480]"
                            >
                              <div className="mb-0.5 font-semibold text-[#39415e]">{s.title}</div>
                              <div className="line-clamp-3">{s.snippet}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {m.content === fallback && i === messages.length - 1 && (
                    <div className="flex justify-start mt-1.5">
                      <button
                        onClick={retryLast}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#4057c7] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#4057c7] transition hover:bg-[#4057c7] hover:text-white"
                      >
                        <RefreshCw size={12} />
                        Tentar novamente
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {busy && (
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 grid size-7 place-items-center rounded-full bg-[#4057c7]/10 text-[#4057c7]">
                  <Bot size={15} />
                </div>
                <div className="flex items-center gap-1.5 rounded-xl rounded-tl-sm bg-white px-4 py-3 shadow-sm">
                  <span className="typing-dot size-1.5 rounded-full bg-[#7d8db8]" />
                  <span className="typing-dot size-1.5 rounded-full bg-[#7d8db8]" />
                  <span className="typing-dot size-1.5 rounded-full bg-[#7d8db8]" />
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2 border-t border-[#e8ebf3] bg-white px-3 py-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre a plataforma..."
              className="h-9 flex-1 rounded-full border border-[#dde2ee] bg-[#f8f9fc] px-3.5 text-[12.5px] outline-none transition focus:border-[#8a9fe0] focus:bg-white"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="grid size-9 shrink-0 place-items-center rounded-full bg-[#4057c7] text-white transition hover:bg-[#3246ad] disabled:opacity-40"
              aria-label="Enviar"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-4 z-50 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[12.5px] font-semibold text-[#2c3f9f] shadow-[0_12px_34px_-8px_rgba(20,30,80,0.5)] ring-1 ring-[#dfe4f3] transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-8px_rgba(20,30,80,0.55)]"
      >
        <span className="grid size-6 place-items-center rounded-full bg-[#4057c7] text-white">
          <Sparkles size={13} />
        </span>
        {open ? "Fechar assistente" : "Assistente IA"}
      </button>
      <div id="toast-container" className="fixed bottom-6 left-1/2 z-[60] w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 flex flex-col gap-2 items-center pointer-events-none" />
    </>
  );
}
