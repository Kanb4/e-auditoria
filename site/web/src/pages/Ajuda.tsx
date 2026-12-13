import { Link } from "react-router-dom";
import { ShieldCheck, LayoutGrid, Search, Keyboard, BookOpen, MessageSquare, ArrowRight, AlertTriangle, Zap, Database, FileText, Upload, History } from "lucide-react";
import Logo from "../components/Logo";

const shortcuts = [
  { keys: ["⌘", "K"], desc: "Buscar ferramentas" },
  { keys: ["⌘", "Shift", "K"], desc: "Abrir chat IA" },
  { keys: ["⌘", "/"], desc: "Ajuda / Atalhos" },
  { keys: ["Esc"], desc: "Fechar modais / Voltar" },
];

const faqs = [
  {
    q: "Como uso as ferramentas?",
    a: "Acesse <strong>Ferramentas</strong> no header ou vá para <code>/tarefas</code>. Clique em qualquer card para abrir o runner com presets, métricas, tabelas e downloads.",
  },
  {
    q: "O chat IA funciona sem backend?",
    a: "Sim. Usa busca local (BM25) nos 54 Guias Fáceis + Guia Rápido. Responde com trechos relevantes. Com backend ativo, usa RAG semântico + Gemini.",
  },
  {
    q: "Como importo arquivos no e-Drive?",
    a: "Arraste XMLs de NF-e/CT-e ou ZIPs para a área de upload. O parser extrai dados, valida chaves e permite exportar CSV+BOM (abre no Excel) e visualizar DANFE.",
  },
  {
    q: "O analisador SPED lê arquivos reais?",
    a: "Sim. Lê <code>.txt</code> do SPED Fiscal/Contribuições, conta blocos, extrai empresa/período/notas e gera achados de inconsistência.",
  },
  {
    q: "As calculadoras estão validadas?",
    a: "15 calculadoras implementadas. ICMS-ST usa MVA ajustada interestadual corrigida. Outras: DIFAL, FCP, Redução BC, Crédito Presumido, etc.",
  },
  {
    q: "Dados são salvos?",
    a: "Histórico de chats, ferramentas recentes e preferências ficam no <code>localStorage</code>. No futuro: banco de dados persistente por usuário.",
  },
];

const productGroups = [
  { name: "e-Auditor", icon: ShieldCheck, color: "text-emerald-400", tools: 8, desc: "SPED, cruzamentos, plano de contas, monitoramento" },
  { name: "e-Drive", icon: Upload, color: "text-blue-400", tools: 6, desc: "Import XML NF-e/CT-e, DANFE, export CSV" },
  { name: "e-Recuperador", icon: Database, color: "text-amber-400", tools: 7, desc: "Créditos ICMS, revisão tributária, restituição" },
  { name: "e-Multiplicador", icon: Zap, color: "text-violet-400", tools: 5, desc: "Cálculos em lote, simulações, projeções" },
  { name: "e-Calculador", icon: Database, color: "text-cyan-400", tools: 15, desc: "ICMS-ST, DIFAL, FCP, Redução BC, Crédito Presumido" },
  { name: "Monitoramento", icon: History, color: "text-orange-400", tools: 4, desc: "Obrigações, prazos, alertas, conformidade" },
  { name: "e-Capturador", icon: FileText, color: "text-pink-400", tools: 3, desc: "Captura de docs fiscais, OCR, arquivamento" },
  { name: "e-Consulta", icon: Search, color: "text-indigo-400", tools: 3, desc: "Consulta CNPJ, NCM, CFOP, CST/CSOSN" },
  { name: "e-Atendimento", icon: MessageSquare, color: "text-rose-400", tools: 3, desc: "Templates, respostas padronizadas, SLA" },
];

export default function Ajuda() {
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
            Central de Ajuda
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-[13.5px] leading-relaxed text-white/75">
            Documentação, atalhos e respostas rápidas para usar o e-Auditoria.
          </p>
        </div>

        <section className="mx-auto mt-10 max-w-4xl">
          <h2 className="font-display text-[17px] font-bold text-white flex items-center gap-2">
            <Keyboard size={20} className="text-emerald-400" />
            Atalhos de Teclado
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {shortcuts.map((s, i) => (
              <div key={i} className="rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  {s.keys.map((k, ki) => (
                    <kbd key={ki} className="inline-flex items-center justify-center rounded bg-white/10 px-2 py-0.5 text-[10px] font-mono font-medium text-white/90 border border-white/10">
                      {k}
                    </kbd>
                  ))}
                </div>
                <p className="text-[11px] text-white/70">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-4xl">
          <h2 className="font-display text-[17px] font-bold text-white flex items-center gap-2">
            <MessageSquare size={20} className="text-emerald-400" />
            Perguntas Frequentes
          </h2>
          <div className="mt-4 space-y-3">
            {faqs.map((faq, i) => (
              <details key={i} className="group rounded-lg bg-white/5 ring-1 ring-white/10 open:ring-emerald-500/30">
                <summary className="flex items-center justify-between p-4 cursor-pointer list-none">
                  <span className="font-semibold text-white">{faq.q}</span>
                  <ArrowRight size={16} className="text-white/50 transition group-open:rotate-90" />
                </summary>
                <div className="px-4 pb-4 border-t border-white/10 text-[12px] text-white/75">
                  <p dangerouslySetInnerHTML={{ __html: faq.a }} />
                </div>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-4xl">
          <h2 className="font-display text-[17px] font-bold text-white flex items-center gap-2">
            <LayoutGrid size={20} className="text-emerald-400" />
            Produtos & Ferramentas (54 total)
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {productGroups.map((g, i) => (
              <Link
                key={i}
                to="/tarefas"
                className="group rounded-lg bg-white/5 p-4 ring-1 ring-white/10 transition hover:ring-emerald-500/30 hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`flex size-10 items-center justify-center rounded-lg bg-white/10 ${g.color}`}>
                    <g.icon size={18} />
                  </div>
                  <div>
                    <p className="font-display text-[15px] font-bold text-white">{g.name}</p>
                    <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-white/60">{g.tools} ferramentas</p>
                  </div>
                </div>
                <p className="text-[11px] text-white/60">{g.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-4xl">
          <h2 className="font-display text-[17px] font-bold text-white flex items-center gap-2">
            <BookOpen size={20} className="text-emerald-400" />
            Recursos Principais
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Search, title: "Busca Local", desc: "BM25 nos 54 Guias + Guia Rápido. Funciona offline, sem quota." },
              { icon: Zap, title: "RAG + Gemini", desc: "Com backend ativo: embeddings vetoriais + LLM com contexto do PDF/vídeos." },
              { icon: FileText, title: "Export Excel Ready", desc: "CSV com BOM UTF-8 e separador ; — abre direto no Excel BR." },
              { icon: Database, title: "Calculadoras Validadas", desc: "15 cálculos tributários com fórmulas oficiais (ICMS-ST, DIFAL, FCP...)." },
              { icon: Upload, title: "Parsers Reais", desc: "SPED (blocos/registros), XML NF-e/CT-e (chaves, emitente, dest, itens)." },
              { icon: History, title: "Histórico Local", desc: "Chats, ferramentas recentes, preferências no localStorage." },
            ].map((f, i) => (
              <div key={i} className="rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
                <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 mb-3">
                  <f.icon size={20} className="text-emerald-400" />
                </div>
                <h3 className="font-semibold text-white mb-1">{f.title}</h3>
                <p className="text-[11px] text-white/60">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-4xl">
          <h2 className="font-display text-[17px] font-bold text-white flex items-center gap-2">
            <AlertTriangle size={20} className="text-amber-400" />
            Limitações Conhecidas (Demo)
          </h2>
          <div className="mt-4 space-y-2">
            {[
              "Backend RAG no Render free tier pode hibernar (cold start ~30-60s)",
              "Quota Gemini free: 20 req/dia (generateContent) — RAG completo travado",
              "Sem persistência multi-usuário (localStorage apenas)",
              "Sem autenticação real — contas criadas manualmente via Clerk Dashboard",
              "Bug menor: exportação selecionados no e-Drive inverte CNPJ/Razão Social",
              "DANFE é prévia simplificada — não substitui DANFE oficial",
            ].map((lim, i) => (
              <div key={i} className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-3 ring-1 ring-amber-500/20">
                <AlertTriangle size={14} className="text-amber-400 mt-0.5 flex-shrink-0" />
                <span className="text-[11px] text-amber-300">{lim}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="mx-auto mt-12 max-w-4xl text-center">
          <Link
            to="/tarefas"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2.5 text-[11.5px] font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <LayoutGrid size={14} />
            Explorar todas as 54 ferramentas
          </Link>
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