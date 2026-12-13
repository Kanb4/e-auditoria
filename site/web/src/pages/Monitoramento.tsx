import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  FileSearch,
  HelpCircle,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  MoreVertical,
  Plus,
  Search,
  Settings,
  Star,
  Store,
  Ticket,
  Upload,
  User,
} from "lucide-react";
import Logo from "../components/Logo";
import { companies, ncmRows } from "../lib/data";
import type { Company } from "../lib/data";

type View = "dashboard" | "revisao" | "empresas";

const nav = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "empresas", label: "Empresas", icon: Building2 },
  { key: "importacao", label: "Importação de Itens", icon: Upload },
  { key: "cadastro", label: "Cadastro de Empresas", icon: Store },
  { key: "revisao", label: "Revisão NCM/CEST", icon: FileSearch },
  { key: "monitoramento", label: "Monitoramento Fiscal", icon: Activity },
  { key: "config", label: "Configurações", icon: Settings },
] as const;

const statusStyle: Record<Company["status"], string> = {
  "Em dia": "bg-[#eef9ec] text-[#3f9a36]",
  Pendente: "bg-[#fdf3e6] text-[#b97716]",
  Analisando: "bg-[#eaf1ff] text-[#3f56c6]",
};

export default function Monitoramento() {
  const [view, setView] = useState<View>("dashboard");
  const [toast, setToast] = useState("");
  const [query, setQuery] = useState("");

  function notify(message: string) {
    setToast(message);
    window.clearTimeout((window as any).__toastTimer);
    (window as any).__toastTimer = window.setTimeout(() => setToast(""), 3200);
  }

  const rows = useMemo(
    () =>
      ncmRows.filter(
        (r) =>
          !query.trim() ||
          r.item.toLowerCase().includes(query.toLowerCase()) ||
          r.ncmEcon.includes(query.replace(/\D/g, "")),
      ),
    [query],
  );

  function exportCsv() {
    const head = "Item;NCM e-Con;NCM considerada;CEST informado;Status";
    const lines = ncmRows.map((r) =>
      [r.item, r.ncmEcon, r.ncmConsidered, r.cest, r.status].join(";"),
    );
    const blob = new Blob(["\uFEFF" + [head, ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "revisao-ncm-cest.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Itens exportados para Excel (CSV).");
  }

  const breadcrumb =
    view === "dashboard" ? "Início (Dashboard)" : view === "revisao" ? "Revisão NCM/CEST" : "Empresas";

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f7fa]">
      <header className="flex h-[58px] items-center gap-3 border-b border-[#e5e8ef] bg-white px-4">
        <button onClick={() => notify("Menu lateral fixo nesta demonstração.")} className="text-[#7c8496]">
          <Menu size={19} />
        </button>
        <Link to="/" title="Voltar ao portal" className="flex items-center gap-2">
          <Logo suffix="AUDITORIA" size="sm" />
          <span className="hidden text-[10px] font-bold uppercase tracking-[0.14em] text-[#98a0b3] sm:block">
            Auditoria &amp; Simulações
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-1 text-[#7c8496]">
          <Link
            to="/tarefas"
            title="Ferramentas de auditoria"
            className="hidden items-center gap-1.5 rounded border border-[#e3e7ef] px-2.5 py-1 text-[10.5px] font-semibold text-[#5f6779] transition hover:bg-[#f4f6fa] sm:flex"
          >
            <LayoutGrid size={13} /> Ferramentas
          </Link>
          <button className="grid size-8 place-items-center rounded hover:bg-[#f4f6fa]">
            <HelpCircle size={17} />
          </button>
          <button className="relative grid size-8 place-items-center rounded hover:bg-[#f4f6fa]">
            <Bell size={17} />
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#d9534f]" />
          </button>
          <button className="ml-1 grid size-8 place-items-center rounded-full bg-[#e9eefb] text-[#3f56c6]">
            <User size={16} />
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-[228px] shrink-0 flex-col border-r border-[#e5e8ef] bg-white py-4 md:flex">
          <div className="mb-2 flex items-center gap-2 px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-[#98a0b3]">
            <Menu size={13} />
            Menu
          </div>
          <nav className="space-y-0.5 px-2 text-[11.5px]">
            {nav.map(({ key, label, icon: Icon }) => {
              const active =
                (key === "monitoramento" && (view === "dashboard" || view === "revisao")) ||
                (key === "dashboard" && view === "dashboard") ||
                (key === "revisao" && view === "revisao") ||
                (key === "empresas" && view === "empresas");
              const clickable = key === "dashboard" || key === "revisao" || key === "empresas";
              return (
                <button
                  key={key}
                  onClick={() => {
                    if (key === "dashboard") setView("dashboard");
                    else if (key === "revisao") setView("revisao");
                    else if (key === "empresas") setView("empresas");
                    else notify(`${label}: disponível na plataforma completa.`);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left transition ${
                    active
                      ? "border-l-[3px] border-[#4057c7] bg-[#eef2fd] font-semibold text-[#2f4bb8]"
                      : "border-l-[3px] border-transparent text-[#5f6779] hover:bg-[#f4f6fa]"
                  } ${clickable ? "" : "opacity-75"}`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              );
            })}
            <button
              onClick={() => notify("Regime Especial: disponível para clientes com o item contratado.")}
              className="flex w-full items-center gap-2.5 rounded-md border-l-[3px] border-transparent px-3 py-2 text-left text-[#a7afbd] hover:bg-[#f4f6fa]"
            >
              <Star size={14} />
              Regime Especial
            </button>
          </nav>
          <div className="mt-auto px-4 pt-4 text-[9.5px] leading-relaxed text-[#b3bac6]">
            Monitoramento Fiscal
            <br />© 2022 e-Auditoria
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-5">
          <Link
            to="/tarefas?grupo=Monitoramento"
            className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#d3ecea] bg-[#f2fbfa] px-3.5 py-2 text-[10.5px] text-[#4a6c6a] transition hover:border-[#a9d8d5] hover:bg-[#ebf9f8]"
          >
            <LayoutGrid size={13} className="text-[#2aa7a1]" />
            <span className="font-semibold text-[#17827d]">2 ferramentas do Monitoramento</span>
            <span className="text-[#8b93a5]">
              — acompanhamento do e-CAC e classificação de eventos por criticidade
            </span>
            <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[#2aa7a1]">
              Abrir <ArrowRight size={11} />
            </span>
          </Link>
          <div className="mb-3 flex items-center gap-1 text-[10.5px] text-[#98a0b3]">
            {view !== "dashboard" && (
              <>
                <button
                  onClick={() => setView("dashboard")}
                  className="hover:text-[#3f56c6]"
                >
                  Início (Dashboard)
                </button>
                <ChevronRight size={11} />
              </>
            )}
            <span className="font-semibold text-[#5f6779]">{breadcrumb}</span>
          </div>

          {view === "dashboard" && (
            <div className="fade-up">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-display text-[21px] font-bold text-[#2c3a60]">Dashboard</h1>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[#8b93a5]">
                    <Clock3 size={12} /> Última atualização há 5 minutos
                  </p>
                </div>
                <button
                  onClick={() => setView("revisao")}
                  className="flex items-center gap-1.5 rounded bg-[#4057c7] px-3.5 py-2 text-[11.5px] font-semibold text-white hover:bg-[#3246ad]"
                >
                  <FileSearch size={14} /> Revisar NCM/CEST
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  ["Empresas monitoradas", "12", "+2 no mês"],
                  ["Itens analisados", "1.284", "100% da carteira"],
                  ["Divergências", "37", "9 empresas"],
                  ["NCMs revisados", "248", "98% concluído"],
                ].map(([label, value, hint]) => (
                  <div key={label} className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(20,30,70,0.08)]">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#98a0b3]">
                      {label}
                    </div>
                    <div className="mt-1 font-display text-[24px] font-bold text-[#2c3a60]">{value}</div>
                    <div className="mt-0.5 text-[10.5px] text-[#8b93a5]">{hint}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                <div className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(20,30,70,0.08)]">
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-[12px] font-bold text-[#39456b]">Monitoramento Fiscal</h2>
                    <button
                      onClick={() => notify("Relatório de monitoramento gerado (demonstração).")}
                      className="text-[10.5px] font-semibold text-[#3f56c6] hover:underline"
                    >
                      Ver relatório
                    </button>
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-[#7c8496]">
                    Revisão contínua da classificação fiscal dos itens da carteira com a base
                    de regras fiscais da e-Auditoria.
                  </p>
                  <div className="mt-3 flex items-center gap-4 rounded-md bg-[#f7f9fd] px-3 py-3">
                    <div className="flex-1">
                      <div className="text-[11px] font-semibold text-[#39456b]">Divergências ativas</div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#e6ebf5]">
                        <div className="h-full w-[62%] rounded-full bg-[#d9a72a]" />
                      </div>
                    </div>
                    <span className="font-display text-[18px] font-bold text-[#d9a72a]">37</span>
                  </div>
                </div>

                <div className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(20,30,70,0.08)]">
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-[12px] font-bold text-[#39456b]">Últimas empresas adicionadas</h2>
                    <button
                      onClick={() => notify("Adicionar Empresas: disponível na plataforma completa.")}
                      className="flex items-center gap-1 text-[10.5px] font-semibold text-[#3f56c6] hover:underline"
                    >
                      <Plus size={11} /> Adicionar Empresas
                    </button>
                  </div>
                  <div className="space-y-2">
                    {companies.slice(0, 3).map((c) => (
                      <div key={c.id} className="flex items-center gap-2 rounded-md border border-[#eef1f6] px-3 py-2">
                        <span className="grid size-7 place-items-center rounded-full bg-[#eef2fd] text-[#3f56c6]">
                          <Building2 size={13} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[11px] font-semibold text-[#39456b]">{c.name}</div>
                          <div className="text-[10px] text-[#98a0b3]">{c.regime} · {c.cnpj}</div>
                        </div>
                        <button
                          onClick={() => setView("revisao")}
                          className="grid size-6 place-items-center rounded bg-[#5cc24f] text-white hover:bg-[#49a83e]"
                          title="Verificar"
                        >
                          <CheckCircle2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-lg bg-white shadow-[0_1px_3px_rgba(20,30,70,0.08)]">
                <div className="flex items-center justify-between px-4 py-3">
                  <h2 className="text-[12px] font-bold text-[#39456b]">Empresas monitoradas</h2>
                  <span className="text-[10.5px] text-[#98a0b3]">{companies.length} empresas</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-[11.5px]">
                    <thead className="bg-[#f4f6fa] text-[#7c8496]">
                      <tr>
                        {["Empresa", "CNPJ", "Regime", "Itens", "Divergências", "Status", "Ação"].map((h) => (
                          <th key={h} className="px-3 py-2 text-left font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {companies.map((c) => (
                        <tr key={c.id} className="border-b border-[#f0f2f7] hover:bg-[#fafbfe]">
                          <td className="px-3 py-2.5 font-semibold text-[#39456b]">{c.name}</td>
                          <td className="px-3 py-2.5 text-[#5f6779]">{c.cnpj}</td>
                          <td className="px-3 py-2.5 text-[#5f6779]">{c.regime}</td>
                          <td className="px-3 py-2.5 text-[#5f6779]">{c.items}</td>
                          <td className="px-3 py-2.5">
                            <span className={c.divergences ? "font-semibold text-[#c9403c]" : "text-[#3f9a36]"}>
                              {c.divergences}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusStyle[c.status]}`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <button
                              onClick={() => setView("revisao")}
                              className="rounded border border-[#8fa4dc] px-2.5 py-1 text-[10.5px] font-semibold text-[#3f56c6] hover:bg-[#f3f6fe]"
                            >
                              Verificar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {view === "revisao" && (
            <div className="fade-up">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-display text-[21px] font-bold text-[#2c3a60]">Revisão NCM/CEST</h1>
                  <p className="mt-0.5 text-[11.5px] text-[#8b93a5]">
                    Confira a classificação fiscal dos itens e resolva as divergências.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => notify("Ticket de atendimento aberto (demonstração).")}
                    className="flex items-center gap-1.5 rounded border border-[#cfd6e2] bg-white px-3 py-2 text-[11px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
                  >
                    <Ticket size={13} /> Abertura de Ticket
                  </button>
                  <button
                    onClick={() => notify("Compra do item NCM/CEST disponível na plataforma completa.")}
                    className="rounded border border-[#8fa4dc] bg-white px-3 py-2 text-[11px] font-semibold text-[#3f56c6] hover:bg-[#f3f6fe]"
                  >
                    Adquirir NCM/CEST
                  </button>
                  <button
                    onClick={exportCsv}
                    className="flex items-center gap-1.5 rounded bg-[#5d89e8] px-3.5 py-2 text-[11px] font-semibold text-white hover:bg-[#4a75d4]"
                  >
                    <Download size={13} /> Exportar itens
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(20,30,70,0.08)]">
                <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#98a0b3]">
                  Selecionar Empresa
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button className="flex items-center gap-2 rounded border border-[#cfd6e2] bg-white px-3 py-2 text-[11.5px] font-semibold text-[#39456b]">
                    <Building2 size={14} className="text-[#5d89e8]" />
                    ADEGA TESTE
                    <span className="text-[10px] font-normal text-[#98a0b3]">04.***.***/0001-08</span>
                    <ChevronRight size={12} className="rotate-90 text-[#98a0b3]" />
                  </button>
                  <div className="flex h-9 min-w-[240px] flex-1 items-center gap-1.5 rounded border border-[#d7dce7] bg-[#f8f9fc] px-2.5">
                    <Search size={13} className="text-[#98a0b3]" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Buscar item ou NCM"
                      className="w-full bg-transparent text-[11.5px] outline-none placeholder:text-[#a9b0bd]"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3 overflow-hidden rounded-lg bg-white shadow-[0_1px_3px_rgba(20,30,70,0.08)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-[11.5px]">
                    <thead className="bg-[#5d89e8] text-white">
                      <tr>
                        {["Item", "NCM e-Con", "NCM considerada", "CEST informado", "Status", "Ações"].map((h) => (
                          <th key={h} className="px-3 py-2.5 text-left font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id} className="border-b border-[#edf0f5] hover:bg-[#f7f9ff]">
                          <td className="px-3 py-2.5 text-[#39456b]">{r.item}</td>
                          <td className="px-3 py-2.5 font-mono text-[10.5px] text-[#39456b]">{r.ncmEcon}</td>
                          <td className="px-3 py-2.5 font-mono text-[10.5px] text-[#39456b]">{r.ncmConsidered}</td>
                          <td className="px-3 py-2.5 font-mono text-[10.5px] text-[#39456b]">{r.cest}</td>
                          <td className="px-3 py-2.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                r.status === "Conforme"
                                  ? "bg-[#eef9ec] text-[#3f9a36]"
                                  : "bg-[#fdf3e6] text-[#b97716]"
                              }`}
                            >
                              {r.status === "Conforme" ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
                              {r.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <button
                              onClick={() => notify(`Ações do item ${r.ncmEcon} (demonstração).`)}
                              className="grid size-6 place-items-center rounded border border-[#d7dce7] bg-white text-[#7c8496] hover:text-[#3f56c6]"
                            >
                              <MoreVertical size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {!rows.length && (
                        <tr>
                          <td colSpan={6} className="px-4 py-12 text-center text-[12px] text-[#8b93a5]">
                            Nenhum item encontrado para “{query}”.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between px-3 py-2.5 text-[10.5px] text-[#8b93a5]">
                  <span>{rows.length} item(ns) exibido(s)</span>
                  <span>Dataset demonstrativo · 158 documentos no e-Drive</span>
                </div>
              </div>
            </div>
          )}

          {view === "empresas" && (
            <div className="fade-up">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-display text-[21px] font-bold text-[#2c3a60]">Empresas</h1>
                  <p className="mt-0.5 text-[11.5px] text-[#8b93a5]">
                    Carteira monitorada pelo escritório.
                  </p>
                </div>
                <button
                  onClick={() => notify("Cadastro de Empresas: disponível na plataforma completa.")}
                  className="flex items-center gap-1.5 rounded bg-[#4057c7] px-3.5 py-2 text-[11.5px] font-semibold text-white hover:bg-[#3246ad]"
                >
                  <Plus size={14} /> Adicionar Empresas
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {companies.map((c) => (
                  <div key={c.id} className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(20,30,70,0.08)]">
                    <div className="flex items-start gap-3">
                      <span className="grid size-9 place-items-center rounded-full bg-[#eef2fd] text-[#3f56c6]">
                        <Building2 size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12px] font-bold text-[#39456b]">{c.name}</div>
                        <div className="text-[10.5px] text-[#98a0b3]">{c.cnpj}</div>
                      </div>
                      <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${statusStyle[c.status]}`}>
                        {c.status}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      {[
                        ["Regime", c.regime],
                        ["Itens", String(c.items)],
                        ["Diverg.", String(c.divergences)],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded bg-[#f7f9fd] px-1 py-2">
                          <div className="text-[9px] font-semibold uppercase tracking-wide text-[#98a0b3]">{label}</div>
                          <div className="mt-0.5 truncate text-[10.5px] font-semibold text-[#39456b]">{value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 w-[min(460px,calc(100vw-2rem))] -translate-x-1/2 rounded-lg bg-[#1f2b57] px-4 py-3 text-center text-[12.5px] text-white shadow-2xl fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}
