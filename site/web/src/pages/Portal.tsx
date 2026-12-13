import { Link } from "react-router-dom";
import { HelpCircle, LayoutGrid, LogOut, ShieldCheck } from "lucide-react";
import Logo from "../components/Logo";
import { tools } from "../lib/data";

export default function Portal() {
  return (
    <div className="portal-bg flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Logo suffix="AUDITORIA" variant="light" size="sm" className="tracking-[0.14em]" />
        <div className="flex items-center gap-1.5 text-white/85">
          <Link
            to="/tarefas"
            className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/90 transition hover:bg-white/20 sm:flex"
            title="Ferramentas da plataforma"
          >
            <LayoutGrid size={14} />
            Ferramentas
          </Link>
          <button className="grid size-9 place-items-center rounded-full transition hover:bg-white/10" title="Ajuda">
            <HelpCircle size={17} />
          </button>
          <span className="mx-1 h-5 w-px bg-white/20" />
          <button className="grid size-9 place-items-center rounded-full transition hover:bg-white/10" title="Sair">
            <LogOut size={17} />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-16">
        <div className="mx-auto mt-6 max-w-3xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/85">
            <ShieldCheck size={13} />
            Auditoria fiscal com assistente de IA
          </div>
          <h1 className="font-display text-[27px] font-bold leading-tight text-white sm:text-[31px]">
            Todas as ferramentas que você precisa em um único lugar
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-[13.5px] leading-relaxed text-white/75">
            Importe os arquivos fiscais, audite 100% da base, recupere créditos e acompanhe as
            obrigações — com os resultados calculados na hora.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Link
              to="/auditor"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5cc24f] px-4 py-2 text-[11.5px] font-bold text-white shadow-sm transition hover:bg-[#49a83e]"
            >
              <ShieldCheck size={14} />
              Abrir o e-Auditor
            </Link>
            <Link
              to="/tarefas"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-2 text-[10.5px] font-semibold text-white/80 transition hover:bg-white/20"
            >
              <LayoutGrid size={13} />
              Ver todas as ferramentas
            </Link>
          </div>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <Link
              key={tool.key}
              to={tool.to || "/tarefas"}
              className="group flex flex-col rounded-lg bg-white p-4 shadow-[0_6px_20px_-10px_rgba(10,18,60,0.35)] ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-12px_rgba(10,18,60,0.5)]"
            >
              <div className="flex flex-1 flex-col items-center text-center">
                <span className="font-display text-[21px] font-extrabold" style={{ color: tool.tint }}>
                  {tool.short}
                </span>
                <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5b6472]">
                  {tool.name}
                </span>
              </div>
              <span className="mt-3 w-full rounded bg-[#5cc24f] py-1.5 text-center text-[10.5px] font-bold uppercase tracking-[0.12em] text-white transition group-hover:bg-[#49a83e]">
                Acessar
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] text-white/70">
          <span>Auditoria, cálculo e recuperação de créditos em um só lugar</span>
          <span className="hidden h-3 w-px bg-white/20 sm:block" />
          <span>Importação de arquivos, análise e relatórios</span>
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
