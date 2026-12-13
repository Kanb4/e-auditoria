import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  CircleDollarSign,
  HandCoins,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  ScanSearch,
  Share2,
  User,
} from "lucide-react";
import Logo from "../components/Logo";

const cards = [
  {
    title: "Diagnóstico de Oportunidades de Recuperação de Créditos Tributários",
    icon: ScanSearch,
    color: "#d99a2b",
    to: "/tarefas/recuperador-diagnostico",
  },
  {
    title: "Oportunidades para Empresas Optantes pelo Simples Nacional",
    icon: CircleDollarSign,
    color: "#35a06b",
    to: "/tarefas/creditos-simples",
  },
  {
    title: "Oportunidades para Empresas Optantes pelo Lucro Real e Presumido",
    icon: HandCoins,
    color: "#d8a516",
    to: "/tarefas/analise-pis-cofins",
  },
  {
    title: "Gerenciador de Propostas e Contratos",
    icon: Lightbulb,
    color: "#3f6fd8",
    to: "/tarefas/contratos-propostas",
  },
  {
    title: "e-Multiplicador",
    icon: Share2,
    color: "#d1483f",
    to: "/tarefas/multiplicador-operar-segregacao",
  },
];

export default function Recuperador() {
  const navigate = useNavigate();
  const [toast, setToast] = useState("");

  function notify(message: string) {
    setToast(message);
    window.clearTimeout((window as any).__toastTimer);
    (window as any).__toastTimer = window.setTimeout(() => setToast(""), 3200);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#eceef1]">
      <header className="flex h-[62px] items-center gap-3 bg-white px-6">
        <Link to="/" title="Voltar ao portal">
          <Logo suffix="Recuperador" size="md" />
        </Link>
        <div className="ml-auto flex items-center gap-1 text-[#6a7280]">
          <button className="grid size-9 place-items-center rounded transition hover:bg-[#f1f3f7]" title="Meus contratos">
            <BriefcaseBusiness size={18} />
          </button>
          <Link
            to="/tarefas"
            className="grid size-9 place-items-center rounded transition hover:bg-[#f1f3f7]"
            title="Ferramentas de auditoria"
          >
            <LayoutGrid size={18} />
          </Link>
          <button className="grid size-9 place-items-center rounded transition hover:bg-[#f1f3f7]" title="Ajuda">
            <HelpCircle size={18} />
          </button>
          <button className="relative grid size-9 place-items-center rounded transition hover:bg-[#f1f3f7]" title="Notificações">
            <Bell size={18} />
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#d9534f]" />
          </button>
          <button className="grid size-9 place-items-center rounded transition hover:bg-[#f1f3f7]" title="Usuário">
            <User size={18} />
          </button>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center px-6 pb-14 pt-12">
        <h1 className="font-display text-[30px] font-bold tracking-[0.01em] text-[#47509b]">
          SEJA BEM-VINDO!
        </h1>
        <p className="mt-2 max-w-3xl text-center text-[13px] leading-relaxed text-[#6f7787]">
          Plataforma destinada à exploração das diversas oportunidades ligadas à Recuperação
          de Créditos Tributários para empresas do Simples Nacional, Lucro Real e Lucro
          Presumido.
        </p>
        <Link
          to="/tarefas?grupo=e-Recuperador"
          className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#dbe1f7] bg-white px-4 py-2 text-[10.5px] text-[#5f6779] shadow-sm transition hover:border-[#b9c8ee] hover:text-[#3f56c6]"
        >
          <LayoutGrid size={13} className="text-[#3f56c6]" />
          <span className="font-semibold text-[#33478f]">13 ferramentas do e-Recuperador</span>
          <span className="text-[#9aa1ad]">· teses, propostas, contratos e documentos</span>
          <ArrowRight size={11} />
        </Link>

        <div className="mt-10 grid w-full max-w-[1180px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {cards.map((card) => (
            <div
              key={card.title}
              className="flex flex-col items-center rounded-lg bg-white px-5 pb-5 pt-7 text-center shadow-[0_3px_14px_rgba(30,40,80,0.10)]"
            >
              <div className="mb-4 grid size-16 place-items-center rounded-full bg-[#f7f8fb]">
                <card.icon size={30} strokeWidth={1.6} color={card.color} />
              </div>
              <h2 className="min-h-[58px] text-[10.5px] font-bold uppercase leading-[1.45] tracking-[0.02em] text-[#4b5568]">
                {card.title}
              </h2>
              <button
                onClick={() =>
                  card.to ? navigate(card.to) : notify("Módulo disponível na plataforma completa do e-Recuperador.")
                }
                className="mt-4 w-full rounded bg-[#4a7fd4] py-2 text-[10.5px] font-bold uppercase tracking-[0.08em] text-white transition hover:bg-[#3f70c4]"
              >
                Acesse aqui
              </button>
            </div>
          ))}
        </div>
      </main>

      <footer className="flex items-center justify-between border-t border-[#dfe3e9] bg-white px-6 py-3">
        <span className="text-[10.5px] text-[#9aa1ad]">
          © 2022 e-Auditoria. Todos os direitos reservados.
        </span>
        <div className="flex items-center gap-1.5">
          {["f", "t", "in", "▶", "◎"].map((s) => (
            <span
              key={s}
              className="grid size-[19px] place-items-center rounded-full bg-[#2ba6a1] text-[9px] font-bold text-white"
            >
              {s}
            </span>
          ))}
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 rounded-lg bg-[#1f2b57] px-4 py-3 text-center text-[12.5px] text-white shadow-2xl fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}
