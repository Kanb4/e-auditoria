import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  FolderOpen,
  HelpCircle,
  Home,
  LayoutGrid,
  ListChecks,
  Pencil,
  Search,
  Trash2,
  User,
} from "lucide-react";
import { calcItems } from "../lib/data";

const tabs = ["Configurações", "Documentos", "Classificação", "Resultado PIS", "Resultados COFINS"];
const pills = ["Todos os itens", "Somente Cigarro", "Itens novos"] as const;

export default function Calculador() {
  const [tab, setTab] = useState(2);
  const [pill, setPill] = useState<(typeof pills)[number]>("Todos os itens");
  const [classified, setClassified] = useState<Record<number, boolean>>({});
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState("");

  function notify(message: string) {
    setToast(message);
    window.clearTimeout((window as any).__toastTimer);
    (window as any).__toastTimer = window.setTimeout(() => setToast(""), 3200);
  }

  const visible =
    pill === "Itens novos"
      ? calcItems.filter((i) => !classified[i.id]).slice(0, 4)
      : calcItems;

  function toggle(id: number) {
    setClassified((c) => ({ ...c, [id]: !c[id] }));
  }

  function toggleCheck(id: number) {
    const next = new Set(checked);
    next.has(id) ? next.delete(id) : next.add(id);
    setChecked(next);
  }

  const doneCount = Object.values(classified).filter(Boolean).length;

  return (
    <div className="flex min-h-screen flex-col bg-[#eef0f3]">
      <header className="flex h-[54px] items-center gap-3 bg-[#17a5a1] px-5 text-white">
        <Link to="/recuperador" title="Voltar ao e-Recuperador">
          <span className="font-display text-[23px] font-extrabold tracking-tight">CALCULADOR</span>
        </Link>
        <span className="hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-white/70 sm:block">
          Precificação na reforma tributária
        </span>
        <div className="ml-auto flex items-center gap-1 text-white/85">
          <Link to="/tarefas" title="Ferramentas de auditoria" className="grid size-8 place-items-center rounded hover:bg-white/10">
            <LayoutGrid size={17} />
          </Link>
          <button className="grid size-8 place-items-center rounded hover:bg-white/10">
            <HelpCircle size={17} />
          </button>
          <button className="grid size-8 place-items-center rounded hover:bg-white/10">
            <Clock size={17} />
          </button>
          <button className="grid size-8 place-items-center rounded hover:bg-white/10">
            <User size={17} />
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-[232px] shrink-0 flex-col bg-[#1d2748] py-4 text-white/90 md:flex">
          <nav className="space-y-0.5 px-2 text-[11.5px]">
            {[
              { icon: Home, label: "Início" },
              { icon: ListChecks, label: "Calcular Empresa" },
              { icon: FolderOpen, label: "Listar propostas" },
              { icon: FolderOpen, label: "Pasta Propostas do Cliente" },
            ].map(({ icon: Icon, label }) => (
              <button
                key={label}
                onClick={() => label !== "Início" && notify(`${label}: disponível na plataforma completa.`)}
                className="flex w-full items-center gap-2.5 rounded px-3 py-2 text-left transition hover:bg-white/10"
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </nav>
          <div className="mt-6 px-4 text-[9.5px] font-bold uppercase tracking-[0.12em] text-white/45">
            Filtro empresas
          </div>
          <div className="mt-2 px-3">
            <div className="flex items-center gap-1 rounded bg-white/10 px-2 py-1.5">
              <Search size={12} className="text-white/50" />
              <input
                placeholder="Buscar empresa"
                className="w-full bg-transparent text-[11px] text-white outline-none placeholder:text-white/40"
              />
            </div>
            <button className="mt-2 flex w-full items-center gap-2 rounded bg-white/12 px-2.5 py-2 text-left text-[11.5px] font-semibold">
              <span className="grid size-4 place-items-center rounded-full bg-[#5cc24f]">
                <Check size={10} strokeWidth={3} />
              </span>
              ADEGA TESTE
            </button>
            <button
              onClick={() => notify("Empresa ADEGA TESTE II carregada (demonstração).")}
              className="mt-1 flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-[11.5px] text-white/60 hover:bg-white/10"
            >
              <span className="grid size-4 place-items-center rounded-full border border-white/30" />
              ADEGA TESTE II
            </button>
          </div>
          <div className="mt-auto px-4 pb-2 text-[9px] leading-relaxed text-white/35">
            Demonstração · e-Recuperador
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="flex items-center gap-1 bg-[#1d2748] px-4">
            {tabs.map((t, i) => (
              <button
                key={t}
                onClick={() => {
                  setTab(i);
                  if (i !== 2) notify(`${t}: disponível na plataforma completa.`);
                  setTab(2);
                }}
                className={`relative px-4 py-3 text-[10.5px] font-bold uppercase tracking-[0.08em] transition ${
                  tab === i ? "bg-white text-[#1d2748]" : "text-white/60 hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="p-5">
            <Link
              to="/tarefas?grupo=Calculador"
              className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-[#d7eceb] bg-[#f1fbfa] px-3.5 py-2 text-[10.5px] text-[#476a68] transition hover:border-[#a9d8d5] hover:bg-[#eaf8f7]"
            >
              <LayoutGrid size={13} className="text-[#17a5a1]" />
              <span className="font-semibold text-[#127f7c]">6 ferramentas do Calculador</span>
              <span className="text-[#8b93a5]">
                — ICMS-ST, DIFAL, PIS/COFINS, Simples, regime, INSS, IRPF, ISS, NCM e estoque
              </span>
              <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[#17a5a1]">
                Abrir <ArrowRight size={11} />
              </span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-[17px] font-bold uppercase tracking-[0.06em] text-[#39456b]">
                Classificação
              </h1>
              <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#5f6779] shadow-sm">
                {doneCount} de {calcItems.length} classificados
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {pills.map((p) => (
                <button
                  key={p}
                  onClick={() => setPill(p)}
                  className={`rounded border px-3.5 py-1.5 text-[11.5px] font-semibold transition ${
                    pill === p
                      ? "border-[#1d2748] bg-[#1d2748] text-white"
                      : "border-[#cfd6e2] bg-white text-[#4b5568] hover:border-[#8fa4dc]"
                  }`}
                >
                  {p}
                </button>
              ))}
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={() => notify(`${checked.size || "Nenhum"} item(ns) selecionado(s) para exclusão.`)}
                  className="flex items-center gap-1.5 rounded px-3 py-1.5 text-[11.5px] font-semibold text-[#5f6779] hover:bg-white"
                >
                  <Trash2 size={13} />
                  Excluir todos
                </button>
                <button
                  onClick={() => notify("Busca avançada disponível na plataforma completa.")}
                  className="rounded border border-[#8fa4dc] bg-white px-3.5 py-1.5 text-[11.5px] font-semibold text-[#3f56c6] hover:bg-[#f3f6fe]"
                >
                  Busca avançada
                </button>
              </div>
            </div>

            <div className="mt-3 overflow-hidden rounded-md bg-white shadow-[0_1px_3px_rgba(20,30,70,0.12)]">
              <div className="overflow-x-auto">
                <table className="grid-table w-full min-w-[920px] text-[11.5px]">
                  <thead className="bg-[#f1f3f7] text-[#5f6779]">
                    <tr>
                      <th className="w-10 px-3 py-2.5">
                        <span className="grid size-[15px] place-items-center rounded border border-[#b9c2d4] bg-white" />
                      </th>
                      <th className="px-3 py-2.5 text-left font-semibold">Código do Item</th>
                      <th className="px-3 py-2.5 text-left font-semibold">Descrição</th>
                      <th className="px-2 py-2.5 text-left font-semibold">NCM</th>
                      <th className="px-2 py-2.5 text-left font-semibold">EX</th>
                      <th className="px-2 py-2.5 text-left font-semibold">EAN</th>
                      <th className="px-2 py-2.5 text-left font-semibold">Classificado e/ou</th>
                      <th className="w-[92px] px-3 py-2.5 text-left font-semibold">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((item) => (
                      <tr key={item.id} className="border-b border-[#edf0f5] hover:bg-[#fafbfe]">
                        <td className="px-3 py-2.5">
                          <button
                            onClick={() => toggleCheck(item.id)}
                            className={`grid size-[15px] place-items-center rounded border ${
                              checked.has(item.id)
                                ? "border-[#4aa83f] bg-[#5cc24f] text-white"
                                : "border-[#b9c2d4] bg-white"
                            }`}
                          >
                            {checked.has(item.id) && <Check size={10} strokeWidth={3} />}
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-[#39456b]">{item.code}</td>
                        <td className="px-3 py-2.5 text-[#39456b]">{item.description}</td>
                        <td className="whitespace-nowrap px-2 py-2.5 text-[#39456b]">{item.ncm}</td>
                        <td className="px-2 py-2.5 text-[#8b93a5]">{item.ex}</td>
                        <td className="whitespace-nowrap px-2 py-2.5 text-[#39456b]">{item.ean || "—"}</td>
                        <td className="px-2 py-2.5">
                          <button
                            onClick={() => toggle(item.id)}
                            className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition ${
                              classified[item.id]
                                ? "border-[#bfe3ba] bg-[#eef9ec] text-[#3f9a36]"
                                : "border-[#cfd6e2] bg-[#f8f9fc] text-[#7c8496]"
                            }`}
                          >
                            {classified[item.id] ? "Sim" : "Não"}
                            <ChevronDown size={11} />
                          </button>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1.5 text-[#7c8496]">
                            <button
                              onClick={() => notify(`Editando item ${item.code} (demonstração).`)}
                              className="grid size-6 place-items-center rounded border border-[#d7dce7] bg-white hover:text-[#3f56c6]"
                            >
                              <Pencil size={11} />
                            </button>
                            <button
                              onClick={() => notify(`Item ${item.code} excluído da classificação (demonstração).`)}
                              className="grid size-6 place-items-center rounded border border-[#d7dce7] bg-white hover:text-[#d9534f]"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!visible.length && (
                      <tr>
                        <td colSpan={8} className="px-4 py-14 text-center text-[12px] text-[#8b93a5]">
                          Nenhum item pendente de classificação.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#edf0f5] px-3 py-2.5">
                <span className="text-[10.5px] text-[#8b93a5]">
                  Registros por página 10 · 1–{visible.length} de {calcItems.length}
                </span>
                <div className="flex items-center gap-1 text-[10.5px] text-[#7c8496]">
                  <button className="rounded border border-[#d7dce7] bg-white px-2 py-1">‹</button>
                  <span className="rounded border border-[#1d2748] bg-[#1d2748] px-2 py-1 text-white">1</span>
                  <button className="rounded border border-[#d7dce7] bg-white px-2 py-1">›</button>
                </div>
                <button
                  onClick={() => {
                    const all: Record<number, boolean> = {};
                    calcItems.forEach((i) => (all[i.id] = true));
                    setClassified(all);
                    notify("Classificação concluída: todos os itens foram classificados.");
                  }}
                  className="rounded bg-[#5cc24f] px-4 py-2 text-[11.5px] font-bold text-white transition hover:bg-[#49a83e]"
                >
                  Concluir classificação
                </button>
              </div>
            </div>

            <p className="mt-3 text-[10.5px] leading-relaxed text-[#8b93a5]">
              © 2022 e-Auditoria. Todos os direitos reservados. Os itens são classificados a
              partir dos NCMs e das regras fiscais da plataforma.
            </p>
          </div>
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 rounded-lg bg-[#1f2b57] px-4 py-3 text-center text-[12.5px] text-white shadow-2xl fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}
