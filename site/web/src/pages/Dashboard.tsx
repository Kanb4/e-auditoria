import { Link, useNavigate } from "react-router-dom";
import { useAuthContext } from "../auth/AuthProvider";
import { ShieldCheck, LayoutGrid, History, FileText, Upload, LogOut, Settings, HelpCircle, Clock, TrendingUp, Database, Zap } from "lucide-react";
import Logo from "../components/Logo";

export default function Dashboard() {
  const { user, signOut } = useAuthContext();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate("/login", { replace: true });
  };

  const recentTools = JSON.parse(localStorage.getItem("recentTools") || "[]").slice(0, 4);
  const chatHistory = JSON.parse(localStorage.getItem("chatHistory") || "[]").slice(0, 3);

  const stats = [
    { icon: Zap, label: "Ferramentas", value: "54", color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { icon: Database, label: "Calculadoras", value: "15", color: "text-blue-400", bg: "bg-blue-500/10" },
    { icon: TrendingUp, label: "Produtos", value: "9", color: "text-amber-400", bg: "bg-amber-500/10" },
    { icon: Clock, label: "Disponibilidade", value: "24/7", color: "text-violet-400", bg: "bg-violet-500/10" },
  ];

  const quickActions = [
    { icon: ShieldCheck, label: "e-Auditor", desc: "Analisar SPED", href: "/auditor", color: "bg-emerald-600 hover:bg-emerald-700" },
    { icon: Upload, label: "e-Drive", desc: "Importar XML/NF-e", href: "/drive", color: "bg-blue-600 hover:bg-blue-700" },
    { icon: FileText, label: "e-Recuperador", desc: "Créditos ICMS", href: "/recuperador", color: "bg-amber-600 hover:bg-amber-700" },
    { icon: LayoutGrid, label: "Todas ferramentas", desc: "Catálogo completo", href: "/tarefas", color: "bg-violet-600 hover:bg-violet-700" },
  ];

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
          <Link
            to="/configuracoes"
            className="grid size-9 place-items-center rounded-full transition hover:bg-white/10"
            title="Configurações"
          >
            <Settings size={17} />
          </Link>
          <Link
            to="/ajuda"
            className="grid size-9 place-items-center rounded-full transition hover:bg-white/10"
            title="Ajuda"
          >
            <HelpCircle size={17} />
          </Link>
          <span className="mx-1 h-5 w-px bg-white/20" />
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] font-medium text-white/90 sm:block">
              {user?.fullName || user?.emailAddresses[0]?.emailAddress || "Usuário"}
            </span>
            <button
              onClick={handleSignOut}
              className="grid size-9 place-items-center rounded-full transition hover:bg-white/10"
              title="Sair"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-16">
        <div className="mx-auto mt-6 max-w-3xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/85">
            <ShieldCheck size={13} />
            Bem-vindo, {user?.firstName || "Usuário"} 👋
          </div>
          <h1 className="font-display text-[27px] font-bold leading-tight text-white sm:text-[31px]">
            Painel de Auditoria Fiscal
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-[13.5px] leading-relaxed text-white/75">
            Acesso rápido às suas ferramentas, histórico e arquivos recentes.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <div key={i} className="rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
              <div className="flex items-center gap-3">
                <div className={`flex size-10 items-center justify-center rounded-lg ${stat.bg}`}>
                  <stat.icon size={18} className={stat.color} />
                </div>
                <div>
                  <p className="font-display text-[21px] font-extrabold text-white">{stat.value}</p>
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-white/60">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action, i) => (
            <Link
              key={i}
              to={action.href}
              className="group flex flex-col rounded-lg bg-white/5 p-4 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:ring-emerald-500/30"
            >
              <div className="flex flex-1 flex-col items-center text-center">
                <div className={`flex size-14 items-center justify-center rounded-xl ${action.color} text-white transition group-hover:scale-105`}>
                  <action.icon size={22} />
                </div>
                <span className="mt-2 font-display text-[17px] font-bold text-white">{action.label}</span>
                <span className="mt-0.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-white/60">{action.desc}</span>
              </div>
              <span className="mt-3 w-full rounded bg-white/10 py-1.5 text-center text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/80 transition group-hover:bg-white/20">
                Acessar
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <section className="rounded-lg bg-white/5 p-5 ring-1 ring-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-[15px] font-bold text-white">Ferramentas recentes</h2>
              <Link to="/tarefas" className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">
                Ver todas
              </Link>
            </div>
            {recentTools.length > 0 ? (
              <div className="space-y-2">
                {recentTools.map((tool: any, i: number) => (
                  <Link
                    key={i}
                    to={`/tarefas/${tool.slug}`}
                    className="flex items-center gap-3 rounded-lg bg-white/5 p-3 transition hover:bg-white/10"
                  >
                    <span className="font-display text-[18px] font-extrabold" style={{ color: tool.tint }}>
                      {tool.short}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white/90 truncate">{tool.title}</p>
                      <p className="text-[10px] text-white/50">{tool.grupo}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-6 text-white/50">
                <LayoutGrid size={28} />
                <p className="text-[11px]">Nenhuma ferramenta usada ainda</p>
                <Link to="/tarefas" className="text-[10.5px] font-semibold text-emerald-400 hover:text-emerald-300">
                  Explorar catálogo
                </Link>
              </div>
            )}
          </section>

          <section className="rounded-lg bg-white/5 p-5 ring-1 ring-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-[15px] font-bold text-white">Chats recentes</h2>
              <Link to="/resultados" className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300">
                Ver histórico
              </Link>
            </div>
            {chatHistory.length > 0 ? (
              <div className="space-y-2">
                {chatHistory.map((chat: any, i: number) => (
                  <div key={i} className="rounded-lg bg-white/5 p-3">
                    <p className="font-medium text-white/90 truncate">{chat.question}</p>
                    <p className="mt-1 text-[10px] text-white/50">{new Date(chat.timestamp).toLocaleString("pt-BR")}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-6 text-white/50">
                <History size={28} />
                <p className="text-[11px]">Nenhum chat ainda</p>
                <p className="text-[10px]">Use o assistente no canto inferior direito</p>
              </div>
            )}
          </section>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] text-white/70">
          <span>54 ferramentas • 15 calculadoras validadas • Busca local (54 guias)</span>
          <span className="hidden h-3 w-px bg-white/20 sm:block" />
          <span>Importação SPED/XML real • Export CSV+BOM (Excel)</span>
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