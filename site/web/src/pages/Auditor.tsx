import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  LayoutGrid,
  Menu,
  Play,
  Upload,
  User,
  X,
} from "lucide-react";
import Logo from "../components/Logo";
import { findings } from "../lib/data";
import type { Finding } from "../lib/data";
import { analisarSped, type AnaliseSped } from "../lib/sped";
import { money } from "../lib/tools";

type Status = "idle" | "running" | "done";

const analysisGroups = [
  {
    title: "EFD ICMS/IPI",
    items: ["Análise estrutural e de leiaute", "Cruzamentos internos", "Totalizadores e apuração"],
    checked: true,
  },
  {
    title: "EFD Contribuições",
    items: ["Estrutura e registros", "Cruzamento com DCTF"],
    checked: false,
  },
  {
    title: "ECD e ECF",
    items: ["Plano de contas", "Cruzamento ECD x ECF"],
    checked: false,
  },
  {
    title: "DCTF / DCTFWeb",
    items: ["Declarações x SPED", "Créditos e débitos"],
    checked: false,
  },
];

export default function Auditor() {
  const [status, setStatus] = useState<Status>("idle");
  const [nomeArquivo, setNomeArquivo] = useState("EFD_ICMS_IPI_052017.txt");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [analise, setAnalise] = useState<AnaliseSped | null>(null);
  const [selected, setSelected] = useState<Finding | null>(null);
  const [toast, setToast] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const resultados: Finding[] = useMemo(() => {
    if (!analise) return findings;
    const peso = { Alta: 3, Média: 2, Baixa: 1 } as const;
    return analise.achados.map((a, i) => ({
      id: i + 1,
      title: a.descricao,
      registro: a.registro,
      ocorrencias: peso[a.severidade],
      codigo: a.codigo,
      categoria: "Análise do arquivo",
      dica: a.correcao,
    }));
  }, [analise]);

  const totalOcorrencias = useMemo(
    () => resultados.reduce((acc, f) => acc + f.ocorrencias, 0),
    [resultados],
  );

  function notify(message: string) {
    setToast(message);
    window.clearTimeout((window as any).__toastTimer);
    (window as any).__toastTimer = window.setTimeout(() => setToast(""), 3200);
  }

  async function runAudit() {
    setStatus("running");
    setSelected(null);
    if (arquivo) {
      try {
        const texto = await arquivo.text();
        const resultado = analisarSped(texto);
        if (!Object.keys(resultado.registros).length) {
          setStatus("idle");
          notify(
            "Arquivo sem registros SPED reconhecíveis. Envie o .txt da EFD, ECD ou ECF (campos separados por |).",
          );
          return;
        }
        setAnalise(resultado);
        setStatus("done");
        notify(
          `Auditoria concluída: ${resultado.achados.length} inconsistência(s) e ${resultado.linhas} linha(s) verificadas.`,
        );
        return;
      } catch {
        notify("Não foi possível ler o arquivo enviado. Analisando a amostra de demonstração.");
        setArquivo(null);
        setNomeArquivo("EFD_ICMS_IPI_052017.txt");
      }
    }
    setAnalise(null);
    window.setTimeout(() => {
      setStatus("done");
      notify("Auditoria concluída: 10 inconsistências encontradas na amostra.");
    }, 1200);
  }

  function downloadCsv() {
    const head = "Inconsistência;Registro;Ocorrências;Código;Categoria;Dica";
    const lines = resultados.map((f) =>
      [f.title, f.registro, f.ocorrencias, f.codigo, f.categoria, f.dica]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(";"),
    );
    const blob = new Blob(["\uFEFF" + [head, ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inconsistencias-efd-icms-ipi.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Download da análise iniciado.");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f1f3f6]">
      {/* header */}
      <header className="flex h-[58px] items-center gap-6 bg-white px-5 shadow-[0_1px_0_rgba(0,0,0,0.06)]">
        <Link to="/" title="Voltar ao portal">
          <Logo suffix="Auditor" size="sm" />
        </Link>
        <nav className="hidden items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#7c8496] md:flex">
          {["Início", "Auditoria Avulsa", "Resultados"].map((item, i) => (
            <button
              key={item}
              className={`rounded px-3 py-2 transition hover:bg-[#f1f3f7] ${
                i === 1 ? "text-[#3f56c6]" : ""
              }`}
            >
              {item}
            </button>
          ))}
          <button className="flex items-center gap-1 rounded px-3 py-2 transition hover:bg-[#f1f3f7]">
            Mais <ChevronDown size={12} />
          </button>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => notify("Selecione um arquivo abaixo para habilitar a importação.")}
            className="flex items-center gap-1.5 rounded bg-[#5cc24f] px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-white transition hover:bg-[#49a83e]"
          >
            <Upload size={13} />
            Importar
            <span className="rounded bg-white/25 px-1 py-0.5 text-[9.5px]">0/2</span>
          </button>
          <span className="mx-1 h-5 w-px bg-[#e3e7ef]" />
          <Link
            to="/tarefas"
            title="Ferramentas de auditoria"
            className="grid size-8 place-items-center rounded text-[#7c8496] hover:bg-[#f1f3f7]"
          >
            <LayoutGrid size={17} />
          </Link>
          <button className="grid size-8 place-items-center rounded text-[#7c8496] hover:bg-[#f1f3f7]">
            <HelpCircle size={17} />
          </button>
          <button className="grid size-8 place-items-center rounded text-[#7c8496] hover:bg-[#f1f3f7]">
            <Bell size={17} />
          </button>
          <button className="grid size-8 place-items-center rounded text-[#7c8496] hover:bg-[#f1f3f7]">
            <User size={17} />
          </button>
        </div>
      </header>

      {/* barra do painel */}
      <div className="flex h-[46px] items-center gap-3 bg-[#2b3f9e] px-4 text-white">
        <button className="rounded p-1 transition hover:bg-white/10">
          <Menu size={17} />
        </button>
        <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80">
          Painel de auditoria avulsa
        </span>
        <ChevronRight size={13} className="text-white/45" />
        <span className="text-[10.5px] font-bold uppercase tracking-[0.14em]">
          {status === "done" ? "Resultados" : "Selecionar arquivos"}
        </span>
        <span className="ml-auto rounded-full bg-white/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/80">
          ADEGA TESTE · EFD ICMS/IPI
        </span>
      </div>

      <div className="flex flex-1 items-stretch">
        {/* sidebar */}
        <aside className="thin-scroll hidden w-[268px] shrink-0 overflow-y-auto bg-[#4057c7] py-4 text-white lg:block">
          <div className="px-4">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
              Empresas
            </div>
            <button className="mb-4 flex w-full items-center gap-2 rounded bg-white/15 px-3 py-2 text-left text-[12px] font-semibold">
              <Building2 size={14} />
              ADEGA TESTE
              <span className="ml-auto rounded bg-[#5cc24f] px-1.5 py-0.5 text-[9px] font-bold uppercase">
                ativa
              </span>
            </button>

            <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
              Etapas
            </div>
            <ol className="mb-4 space-y-1.5 text-[11.5px] text-white/85">
              {[
                { label: "Arquivos", done: status !== "idle" },
                { label: "Processamento", done: status === "done" },
                { label: "Resultados", done: status === "done" },
              ].map((s, i) => (
                <li key={s.label} className="flex items-center gap-2">
                  <span
                    className={`grid size-4 place-items-center rounded-full text-[9px] font-bold ${
                      s.done ? "bg-[#5cc24f] text-white" : "bg-white/20 text-white/80"
                    }`}
                  >
                    {s.done ? "✓" : i + 1}
                  </span>
                  {s.label}
                </li>
              ))}
            </ol>

            <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
              Análises disponíveis
            </div>
          </div>
          <div className="space-y-3 px-4">
            {analysisGroups.map((group) => (
              <div key={group.title}>
                <div className="mb-1 flex items-center gap-2 text-[11.5px] font-semibold">
                  <span
                    className={`grid size-3.5 place-items-center rounded border ${
                      group.checked
                        ? "border-[#5cc24f] bg-[#5cc24f] text-white"
                        : "border-white/40"
                    }`}
                  >
                    {group.checked && <CheckCircle2 size={10} />}
                  </span>
                  {group.title}
                </div>
                <ul className="ml-5 space-y-0.5 text-[10.5px] text-white/65">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-white/40" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* main */}
        <main className="min-w-0 flex-1 p-5">
          <Link
            to="/tarefas?grupo=e-Auditor"
            className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-[#dbe4f7] bg-[#f4f7fe] px-3.5 py-2 text-[10.5px] text-[#4b5a80] transition hover:border-[#b9c8ee] hover:bg-[#eef3fd]"
          >
            <LayoutGrid size={13} className="text-[#3f56c6]" />
            <span className="font-semibold text-[#33478f]">14 ferramentas do e-Auditor</span>
            <span className="text-[#8b93a5]">
              — inconsistências, Y600, S-1000, LMC, cruzamentos, ECD/EFD e plano de contas
            </span>
            <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[#3f56c6]">
              Abrir <ArrowRight size={11} />
            </span>
          </Link>
          {status !== "done" && (
            <div className="mx-auto max-w-4xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="font-display text-[19px] font-bold text-[#2c3a60]">
                    Auditoria avulsa
                  </h1>
                  <p className="text-[11.5px] text-[#7c8496]">
                    Envie o arquivo para auditar 100% da base, sem amostragem.
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-[10.5px] font-semibold text-[#5f6779] shadow-sm">
                  15.000 a 30.000 linhas/segundo
                </span>
              </div>

              <div className="rounded-lg bg-white p-6 shadow-[0_1px_3px_rgba(20,30,70,0.1)]">
                <div
                  onClick={() => inputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files?.[0];
                    if (f) {
                      setArquivo(f);
                      setNomeArquivo(f.name);
                      notify(`Arquivo "${f.name}" pronto para auditoria.`);
                    }
                  }}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-[#c6d0e4] bg-[#f8faff] px-6 py-14 text-center transition hover:border-[#8fa4dc] hover:bg-[#f3f6fe]"
                >
                  <span className="mb-3 grid size-14 place-items-center rounded-full bg-[#e9eefb] text-[#5d89e8]">
                    <FileText size={26} strokeWidth={1.6} />
                  </span>
                  <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#5f6779]">
                    Selecionar arquivos
                  </span>
                  <span className="mt-1 max-w-md text-[11.5px] leading-relaxed text-[#98a0b3]">
                    Clique aqui ou arraste o arquivo para análise. Formatos: .txt (SPED),
                    .xml, .zip com o SPED da competência.
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      inputRef.current?.click();
                    }}
                    className="mt-4 rounded bg-[#5d89e8] px-5 py-2 text-[11.5px] font-semibold text-white transition hover:bg-[#4a75d4]"
                  >
                    Selecionar arquivo(s)
                  </button>
                  <input
                    ref={inputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setArquivo(f);
                        setNomeArquivo(f.name);
                        notify(`Arquivo "${f.name}" pronto para auditoria.`);
                      }
                    }}
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 rounded border border-[#e3e8f2] bg-[#fafbfe] px-3 py-2.5 text-[11.5px] text-[#4b5568]">
                  <FileText size={14} className="text-[#5d89e8]" />
                  <span className="font-semibold">{nomeArquivo}</span>
                  <span className="text-[#98a0b3]">
                    · {arquivo ? "pronto para auditoria" : "amostra de demonstração"}
                  </span>
                  <button
                    onClick={() => {
                      setArquivo(null);
                      setNomeArquivo("EFD_ICMS_IPI_052017.txt");
                      notify("Arquivo removido da fila.");
                    }}
                    className="ml-auto text-[#98a0b3] hover:text-[#d9534f]"
                  >
                    <X size={13} />
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    onClick={runAudit}
                    disabled={status === "running"}
                    className="inline-flex items-center gap-2 rounded bg-[#5cc24f] px-7 py-2.5 text-[12px] font-bold uppercase tracking-[0.06em] text-white transition hover:bg-[#49a83e] disabled:opacity-60"
                  >
                    <Play size={14} />
                    {status === "running" ? "Auditando..." : "Auditar!"}
                  </button>
                  <span className="text-[11px] text-[#98a0b3]">
                    Estrutura validada antes da análise de inconsistências.
                  </span>
                </div>

                {status === "running" && (
                  <div className="mt-5">
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#e6ebf5]">
                      <div className="h-full w-2/3 animate-pulse rounded-full bg-[#5d89e8]" />
                    </div>
                    <p className="mt-2 text-[11px] text-[#7c8496]">
                      Lendo registros, validando leiaute e cruzando obrigações...
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  ["Importação reaproveitada", "Documentos do e-Drive entram direto na auditoria."],
                  ["100% da base", "Sem critérios de amostragem: todas as linhas são verificadas."],
                  ["Relatório interpretado", "Inconsistências com dica de correção e proposta comercial."],
                ].map(([title, desc]) => (
                  <div key={title} className="rounded-md bg-white p-4 shadow-[0_1px_3px_rgba(20,30,70,0.08)]">
                    <div className="text-[11.5px] font-bold text-[#39456b]">{title}</div>
                    <div className="mt-1 text-[11px] leading-relaxed text-[#8b93a5]">{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {status === "done" && (
            <div className="mx-auto max-w-[1180px]">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <nav className="mb-1 flex items-center gap-1 text-[10.5px] text-[#8b93a5]">
                    <span>Início</span>
                    <ChevronRight size={11} />
                    <span>Auditoria avulsa</span>
                    <ChevronRight size={11} />
                    <span className="text-[#5f6779]">EFD ICMS/IPI</span>
                  </nav>
                  <h1 className="font-display text-[17px] font-bold uppercase tracking-[0.02em] text-[#39456b]">
                    EFD ICMS/IPI — Inconsistências e cruzamentos no arquivo
                  </h1>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-[11.5px] text-[#7c8496]">
                    <span className="inline-flex items-center gap-1 text-[#c9403c]">
                      <AlertTriangle size={13} /> {resultados.length} inconsistências
                    </span>
                    <span>{totalOcorrencias} ocorrências</span>
                    <span>
                      {analise
                        ? `${analise.linhas} linha(s) · ${analise.notas} nota(s) · ${money(
                            analise.valorTotal,
                          )}`
                        : "1 arquivo analisado"}
                    </span>
                    <span className="rounded bg-[#e9f7e8] px-2 py-0.5 text-[10px] font-semibold text-[#3f9a36]">
                      {analise
                        ? `${Object.keys(analise.registros).length} registros · ${analise.blocos.join(" ")}`
                        : "Estrutura OK"}
                    </span>
                  </p>
                  {analise?.empresa && (
                    <p className="mt-1 text-[10.5px] text-[#98a0b3]">
                      {analise.empresa}
                      {analise.cnpj ? ` · CNPJ ${analise.cnpj}` : ""}
                      {analise.inicio ? ` · ${analise.inicio} a ${analise.fim ?? "—"}` : ""}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={downloadCsv}
                    className="inline-flex items-center gap-1.5 rounded bg-[#f0c33c] px-3 py-2 text-[11.5px] font-bold text-[#4a3b0d] shadow-sm transition hover:bg-[#e5b62f]"
                  >
                    <Download size={14} /> 1 Baixar
                  </button>
                  <button
                    onClick={downloadCsv}
                    className="inline-flex items-center gap-1.5 rounded bg-[#f0c33c] px-3 py-2 text-[11.5px] font-bold text-[#4a3b0d] shadow-sm transition hover:bg-[#e5b62f]"
                  >
                    <FileSpreadsheet size={14} /> 2 Excel
                  </button>
                  <button
                    onClick={() => {
                      setStatus("idle");
                      setSelected(null);
                    }}
                    className="rounded border border-[#cfd6e2] bg-white px-3 py-2 text-[11.5px] font-semibold text-[#5f6779] hover:bg-[#f6f8fc]"
                  >
                    Nova auditoria
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-md bg-white shadow-[0_1px_3px_rgba(20,30,70,0.12)]">
                <div className="flex items-center gap-3 border-b border-[#e3e8f2] bg-[#f6f8fc] px-4 py-2.5">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#5f6779]">
                    EFD ICMS/IPI
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#c9403c]">
                    {resultados.length}
                  </span>
                  <div className="ml-auto flex items-center gap-2 text-[10.5px] text-[#8b93a5]">
                    Clique na linha para ver a dica de correção
                    <ChevronRight size={12} />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="grid-table w-full min-w-[980px] text-[11.5px]">
                    <thead className="bg-[#5d89e8] text-white">
                      <tr>
                        <th className="px-3 py-2.5 text-left font-semibold">Inconsistência</th>
                        <th className="w-[90px] px-2 py-2.5 text-left font-semibold">Registro</th>
                        <th className="w-[92px] px-2 py-2.5 text-left font-semibold">Ocorrências</th>
                        <th className="w-[74px] px-2 py-2.5 text-left font-semibold">Código</th>
                        <th className="w-[180px] px-2 py-2.5 text-left font-semibold">
                          Categoria de inconsistência
                        </th>
                        <th className="w-[52px] px-2 py-2.5 text-left font-semibold">Dica</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resultados.map((f) => (
                        <tr
                          key={f.id}
                          onClick={() => setSelected(f)}
                          className={`cursor-pointer border-b border-[#edf0f5] transition hover:bg-[#f6f8ff] ${
                            selected?.id === f.id ? "bg-[#edf2ff]" : ""
                          }`}
                        >
                          <td className="px-3 py-2.5 text-[#3c4a6b]">{f.title}</td>
                          <td className="px-2 py-2.5 font-semibold text-[#3c4a6b]">{f.registro}</td>
                          <td className="px-2 py-2.5 text-[#3c4a6b]">{f.ocorrencias}</td>
                          <td className="px-2 py-2.5 text-[#3c4a6b]">{f.codigo}</td>
                          <td className="px-2 py-2.5 text-[#3c4a6b]">{f.categoria}</td>
                          <td className="px-2 py-2.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelected(f);
                              }}
                              className="grid size-6 place-items-center rounded-full bg-[#3f56c6] text-white transition hover:bg-[#3246ad]"
                              title="Ver dica"
                            >
                              <span className="text-[11px] font-bold">i</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between px-4 py-2 text-[10.5px] text-[#8b93a5]">
                  <span>
                    Página 1 de 1 · {resultados.length} {resultados.length === 1 ? "item" : "itens"}
                  </span>
                  <span>© 2024 e-Auditoria. Todos os direitos reservados.</span>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* drawer de detalhe */}
      {selected && (
        <div className="fixed inset-0 z-[45] flex justify-end bg-black/25" onClick={() => setSelected(null)}>
          <aside
            className="flex h-full w-[min(430px,94vw)] flex-col bg-white shadow-[-18px_0_50px_-20px_rgba(15,25,70,0.45)] fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 bg-[#4057c7] px-4 py-3 text-white">
              <span className="text-[11.5px] font-bold uppercase tracking-[0.08em]">
                Detalhe da ocorrência
              </span>
              <button onClick={() => setSelected(null)} className="ml-auto rounded p-1 hover:bg-white/15">
                <X size={16} />
              </button>
            </div>
            <div className="thin-scroll flex-1 overflow-y-auto p-5">
              <div className="rounded-md bg-[#f6f8fc] p-3 text-[11.5px] leading-relaxed text-[#4b5568]">
                {selected.title}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-[11.5px]">
                {[
                  ["Registro", selected.registro],
                  ["Ocorrências", String(selected.ocorrencias)],
                  ["Código", selected.codigo],
                  ["Categoria", selected.categoria],
                ].map(([label, value]) => (
                  <div key={label} className="rounded border border-[#e3e8f2] px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-[#98a0b3]">
                      {label}
                    </div>
                    <div className="mt-0.5 font-semibold text-[#39456b]">{value}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <div className="mb-1 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#5f6779]">
                  <AlertTriangle size={13} className="text-[#d9a72a]" />
                  Dica de correção
                </div>
                <p className="rounded-md border-l-2 border-[#f0c33c] bg-[#fffdf3] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#5f5533]">
                  {selected.dica}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => notify("Inconsistência marcada como corrigida (demonstração).")}
                  className="flex-1 rounded bg-[#5cc24f] py-2 text-[11.5px] font-semibold text-white hover:bg-[#49a83e]"
                >
                  Marcar como corrigida
                </button>
                <button
                  onClick={() => notify("Gerando relatório interpretado por IA (demonstração).")}
                  className="flex-1 rounded border border-[#cfd6e2] py-2 text-[11.5px] font-semibold text-[#5f6779] hover:bg-[#f6f8fc]"
                >
                  Relatório IA
                </button>
              </div>
            </div>
            <div className="border-t border-[#e3e8f2] px-5 py-3 text-[10px] text-[#98a0b3]">
              © 2024 e-Auditoria. Todos os direitos reservados.
            </div>
          </aside>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] w-[min(460px,calc(100vw-2rem))] -translate-x-1/2 rounded-lg bg-[#1f2b57] px-4 py-3 text-center text-[12.5px] text-white shadow-2xl fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}
