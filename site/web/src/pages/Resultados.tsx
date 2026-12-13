import { Link } from "react-router-dom";
import { ShieldCheck, FileText, Upload, Search, Trash2, ChevronDown, LayoutGrid, CheckCircle, MessageSquare, ChevronRight } from "lucide-react";
import Logo from "../components/Logo";
import { useState, useEffect } from "react";

type Tab = "chats" | "ferramentas" | "arquivos";

interface ChatItem {
  id: string;
  question: string;
  answer: string;
  timestamp: number;
  sources?: string[];
}

interface ToolItem {
  slug: string;
  title: string;
  grupo: string;
  short: string;
  tint: string;
  timestamp: number;
}

interface FileItem {
  name: string;
  type: string;
  size: number;
  timestamp: number;
  data?: any;
}

export default function Resultados() {
  const [activeTab, setActiveTab] = useState<Tab>("chats");
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [toolHistory, setToolHistory] = useState<ToolItem[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [search, setSearch] = useState("");
  const [expandedChat, setExpandedChat] = useState<string | null>(null);

  useEffect(() => {
    const savedChats = JSON.parse(localStorage.getItem("chatHistory") || "[]");
    setChats(savedChats.sort((a: ChatItem, b: ChatItem) => b.timestamp - a.timestamp));

    const savedTools = JSON.parse(localStorage.getItem("recentTools") || "[]");
    setToolHistory(savedTools);

    const savedFiles = JSON.parse(localStorage.getItem("uploadedFiles") || "[]");
    setFiles(savedFiles);
  }, []);

  const filteredChats = chats.filter(
    (c) => c.question.toLowerCase().includes(search.toLowerCase()) || c.answer.toLowerCase().includes(search.toLowerCase())
  );

  const filteredTools = toolHistory.filter(
    (t) => t.title.toLowerCase().includes(search.toLowerCase()) || t.grupo.toLowerCase().includes(search.toLowerCase())
  );

  const filteredFiles = files.filter(
    (f) => f.name.toLowerCase().includes(search.toLowerCase())
  );

  const clearChats = () => {
    localStorage.removeItem("chatHistory");
    setChats([]);
  };

  const clearTools = () => {
    localStorage.removeItem("recentTools");
    setToolHistory([]);
  };

  const clearFiles = () => {
    localStorage.removeItem("uploadedFiles");
    setFiles([]);
  };

  const formatDate = (ts: number) => new Date(ts).toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const tabs: { id: Tab; label: string; icon: any; count: number }[] = [
    { id: "chats", label: "Chats", icon: MessageSquare, count: chats.length },
    { id: "ferramentas", label: "Ferramentas", icon: LayoutGrid, count: toolHistory.length },
    { id: "arquivos", label: "Arquivos", icon: FileText, count: files.length },
  ];

  return (
    <div className="portal-bg flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Logo suffix="AUDITORIA" variant="light" size="sm" className="tracking-[0.14em]" />
        <div className="flex items-center gap-1.5 text-white/85">
          <Link to="/" className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/90 transition hover:bg-white/20 sm:flex">
            <ShieldCheck size={14} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-16">
        <div className="mx-auto mt-6 max-w-3xl text-center">
          <h1 className="font-display text-[27px] font-bold leading-tight text-white sm:text-[31px]">
            Histórico & Resultados
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-[13.5px] leading-relaxed text-white/75">
            Acesse seus chats, ferramentas usadas e arquivos importados.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-4xl">
          <div className="flex gap-2 mb-6 bg-white/5 rounded-lg p-1 ring-1 ring-white/10">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-[11px] font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-white/10 text-white shadow-sm"
                    : "text-white/60 hover:text-white/90"
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
                <span className="size-4 flex items-center justify-center rounded-full bg-white/10 text-[10px] font-mono text-white/70">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="mb-4 flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder={`Buscar em ${tabs.find((t) => t.id === activeTab)?.label}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg bg-white/5 border border-white/10 pl-10 pr-3 py-2 text-white placeholder-white/40 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {activeTab === "chats" && (
            <div className="space-y-3">
              {filteredChats.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-white/50">
                  <MessageSquare size={48} />
                  <p className="text-[13px]">{search ? "Nenhum chat encontrado" : "Nenhum chat ainda"}</p>
                  {search && <button onClick={() => setSearch("")} className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">Limpar busca</button>}
                </div>
              ) : (
                filteredChats.map((chat) => (
                  <details
                    key={chat.id}
                    open={expandedChat === chat.id}
                    onToggle={() => setExpandedChat(expandedChat === chat.id ? null : chat.id)}
                    className="group rounded-lg bg-white/5 ring-1 ring-white/10 open:ring-emerald-500/30"
                  >
                    <summary className="flex items-start justify-between gap-4 p-4 cursor-pointer list-none">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white/90">{chat.question}</p>
                        <p className="mt-1 text-[11px] text-white/50">{formatDate(chat.timestamp)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {chat.sources && chat.sources.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                            <CheckCircle size={10} />
                            {chat.sources.length} fontes
                          </span>
                        )}
                        <ChevronDown size={16} className="text-white/50 transition group-open:rotate-180" />
                      </div>
                    </summary>
                    <div className="px-4 pb-4 border-t border-white/10">
                      <div className="prose prose-invert max-w-none text-[12px] text-white/80 whitespace-pre-wrap">
                        {chat.answer}
                      </div>
                      {chat.sources && chat.sources.length > 0 && (
                        <div className="mt-3 space-y-1">
                          <p className="text-[10px] font-medium text-white/60">Fontes:</p>
                          {chat.sources.map((src, i) => (
                            <span key={i} className="inline-block mr-2 mb-1 rounded bg-white/5 px-2 py-0.5 text-[10px] text-white/70">
                              {src}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </details>
                ))
              )}
              {chats.length > 0 && (
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={clearChats}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-500/50 bg-red-500/10 px-3 py-1.5 text-[10.5px] font-semibold text-red-400 transition hover:bg-red-500/20"
                  >
                    <Trash2 size={12} />
                    Limpar histórico
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "ferramentas" && (
            <div className="space-y-2">
              {filteredTools.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-white/50">
                  <LayoutGrid size={48} />
                  <p className="text-[13px]">{search ? "Nenhuma ferramenta encontrada" : "Nenhuma ferramenta usada ainda"}</p>
                  {search && <button onClick={() => setSearch("")} className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">Limpar busca</button>}
                  {!search && <Link to="/tarefas" className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-[11.5px] font-bold text-white shadow-sm transition hover:bg-emerald-700"><LayoutGrid size={13} /> Explorar catálogo</Link>}
                </div>
              ) : (
                filteredTools.map((tool, i) => (
                  <Link
                    key={i}
                    to={`/tarefas/${tool.slug}`}
                    className="group flex items-center gap-3 rounded-lg bg-white/5 p-3 ring-1 ring-white/10 transition hover:ring-emerald-500/30 hover:bg-white/10"
                  >
                    <span className="font-display text-[21px] font-extrabold" style={{ color: tool.tint }}>
                      {tool.short}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white/90 truncate">{tool.title}</p>
                      <p className="text-[10px] text-white/50">{tool.grupo} • {formatDate(tool.timestamp)}</p>
                    </div>
                    <ChevronRight size={16} className="text-white/40 group-hover:text-emerald-400 transition" />
                  </Link>
                ))
              )}
              {toolHistory.length > 0 && (
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={clearTools}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-500/50 bg-red-500/10 px-3 py-1.5 text-[10.5px] font-semibold text-red-400 transition hover:bg-red-500/20"
                  >
                    <Trash2 size={12} />
                    Limpar histórico
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "arquivos" && (
            <div className="space-y-2">
              {filteredFiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-white/50">
                  <Upload size={48} />
                  <p className="text-[13px]">{search ? "Nenhum arquivo encontrado" : "Nenhum arquivo importado ainda"}</p>
                  {search && <button onClick={() => setSearch("")} className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">Limpar busca</button>}
                  {!search && <Link to="/drive" className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-[11.5px] font-bold text-white shadow-sm transition hover:bg-blue-700"><Upload size={13} /> Ir para e-Drive</Link>}
                </div>
              ) : (
                filteredFiles.map((file, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg bg-white/5 p-3 ring-1 ring-white/10">
                    <div className="flex size-12 items-center justify-center rounded-lg bg-blue-500/10">
                      <FileText size={18} className="text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white/90 truncate">{file.name}</p>
                      <p className="text-[10px] text-white/50">{file.type} • {formatSize(file.size)} • {formatDate(file.timestamp)}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                      <CheckCircle size={10} />
                      Processado
                    </span>
                  </div>
                ))
              )}
              {files.length > 0 && (
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={clearFiles}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-500/50 bg-red-500/10 px-3 py-1.5 text-[10.5px] font-semibold text-red-400 transition hover:bg-red-500/20"
                  >
                    <Trash2 size={12} />
                    Limpar lista
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-white/10 bg-black/10 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-[11px] text-white/55 sm:flex-row">
          <span>© 2024 e-Auditoria. Todos os direitos reservados. Demonstração não oficial.</span>
          <span className="flex items-center gap-3">
            <span className="size-1.5 rounded-full bg-emerald-300" />
            Ambiente de demonstração
          </span>
        </div>
      </footer>
    </div>
  );
}