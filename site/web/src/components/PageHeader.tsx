import { Link } from "react-router-dom";
import { useAuthContext } from "../auth/AuthProvider";
import { LayoutGrid, LogOut, Settings, HelpCircle, History, ChevronDown } from "lucide-react";
import Logo from "./Logo";

interface PageHeaderProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export default function PageHeader({ title: _title, subtitle: _subtitle, actions }: PageHeaderProps) {
  const { user, signOut } = useAuthContext();

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
      <Link to="/" className="flex items-center gap-2">
        <Logo suffix="AUDITORIA" variant="light" size="sm" className="tracking-[0.14em]" />
      </Link>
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
          to="/resultados"
          className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/90 transition hover:bg-white/20 sm:flex"
          title="Histórico & Resultados"
        >
          <History size={14} />
          Resultados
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
        <span className="mx-1 h-5 w-px bg-white/20 hidden sm:block" />
        {actions}
        <div className="relative">
          <button
            className="flex items-center gap-2 rounded-full px-3 py-1.5 transition hover:bg-white/10"
            aria-label="Menu do usuário"
          >
            <div className="size-8 rounded-full bg-emerald-600/20 flex items-center justify-center">
              <span className="font-display text-[13px] font-bold text-emerald-400">
                {user?.firstName?.[0] || user?.emailAddresses[0]?.emailAddress?.[0] || "U"}
              </span>
            </div>
            <span className="hidden text-[11px] font-medium text-white/90 sm:block max-w-[120px] truncate">
              {user?.fullName || user?.emailAddresses[0]?.emailAddress || "Usuário"}
            </span>
            <ChevronDown size={14} className="text-white/60" />
          </button>
        </div>
        <button
          onClick={() => signOut()}
          className="grid size-9 place-items-center rounded-full transition hover:bg-white/10"
          title="Sair"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}