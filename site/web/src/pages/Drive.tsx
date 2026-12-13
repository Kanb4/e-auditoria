import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { csv } from "../lib/tools";
import {
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  FileArchive,
  FileCode2,
  Files,
  FileText,
  Filter,
  HelpCircle,
  History,
  Info,
  LayoutGrid,
  Menu,
  Search,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import Logo from "../components/Logo";
import { documents } from "../lib/data";
import type { Doc } from "../lib/data";

type Tab = "NFE" | "CTE" | "CTEOS" | "NFCE" | "CFE";
type SortKey = "date" | "value" | "number" | "emitter";

const tabs: { key: Tab; label: string }[] = [
  { key: "NFE", label: "NFE" },
  { key: "CTE", label: "CTE" },
  { key: "CTEOS", label: "CTEOS" },
  { key: "NFCE", label: "NFCE" },
  { key: "CFE", label: "CFE" },
];

const brl = (v: number) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function parseDate(value: string) {
  const [d, m, y] = value.split("/").map(Number);
  if (!d || !m || !y) return null;
  return new Date(y, m - 1, d);
}

function xmlText(root: Document | Element, tag: string) {
  const direct = root.getElementsByTagName(tag)[0];
  if (direct?.textContent) return direct.textContent.trim();
  const any = root.getElementsByTagNameNS("*", tag)[0];
  return any?.textContent?.trim() ?? "";
}

function formatCnpj(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 14) return value || "—";
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

function isoToBr(value: string) {
  const iso = value.slice(0, 10);
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

function parseXml(text: string, id: number): Doc | null {
  const xml = new DOMParser().parseFromString(text, "application/xml");
  if (xml.getElementsByTagName("parsererror").length) return null;

  const isCte = xml.getElementsByTagName("infCte").length > 0;
  const inf = isCte ? xml.getElementsByTagName("infCte")[0] : xml.getElementsByTagName("infNFe")[0];
  if (!inf) return null;

  const accessKey =
    xmlText(xml, isCte ? "chCTe" : "chNFe") ||
    (inf.getAttribute("Id") ?? "").replace(/^[A-Za-z]+/i, "").replace(/\D/g, "");
  const model = xmlText(xml, "mod");
  const number =
    xmlText(xml, isCte ? "nCT" : "nNF") ||
    accessKey.slice(22, 31).replace(/^0+/, "");
  if (!accessKey && !number) return null;

  const emit = xml.getElementsByTagName("emit")[0];
  const dest = xml.getElementsByTagName("dest")[0];
  const cnpj = emit ? xmlText(emit, "CNPJ") : xmlText(xml, "CNPJ");
  const emitter = emit ? xmlText(emit, "xNome") : "";
  const rawDate = xmlText(xml, "dhEmi") || xmlText(xml, "dEmi");
  const value =
    Number((xmlText(xml, isCte ? "vTPrest" : "vNF") || "0").replace(",", ".")) || 0;

  return {
    id,
    kind: isCte ? "CTE" : model === "65" ? "NFCE" : "NFE",
    document: "REGULAR",
    manifest: "CIÊNCIA DA OPERAÇÃO",
    cce: "-",
    origin: "PRÓPRIA",
    date: isoToBr(rawDate) || new Date().toLocaleDateString("pt-BR"),
    value,
    number: number || "—",
    cnpj: formatCnpj(cnpj),
    emitter: emitter || "Emitente importado",
    key: accessKey || "—",
    xml: text,
    recipient: dest ? xmlText(dest, "xNome") : undefined,
    destCnpj: dest ? formatCnpj(xmlText(dest, "CNPJ") || xmlText(dest, "CPF")) : undefined,
  };
}

export default function Drive() {
  const [tab, setTab] = useState<Tab>("NFE");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({
    key: "date",
    dir: "desc",
  });
  const [panel, setPanel] = useState(false);
  const [range, setRange] = useState<{ start: string; end: string } | null>(null);
  const [startInput, setStartInput] = useState("01/05/2017");
  const [endInput, setEndInput] = useState("31/05/2017");
  const [importOpen, setImportOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [pending, setPending] = useState<File[]>([]);
  const [docs, setDocs] = useState<Doc[]>(documents);
  const [importing, setImporting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [danfe, setDanfe] = useState<Doc | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [params] = useSearchParams();

  useEffect(() => {
    const acao = params.get("acao");
    if (acao === "importar") setImportOpen(true);
    else if (acao === "exportar") setDownloadOpen(true);
    else if (acao === "danfe") setDanfe(documents[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts: Record<Tab, number> = {
    NFE: docs.filter((d) => d.kind === "NFE").length,
    CTE: docs.filter((d) => d.kind === "CTE").length,
    CTEOS: docs.filter((d) => d.kind === "CTEOS").length,
    NFCE: docs.filter((d) => d.kind === "NFCE").length,
    CFE: docs.filter((d) => d.kind === "CFE").length,
  };

  function notify(message: string) {
    setToast(message);
    window.clearTimeout((window as any).__toastTimer);
    (window as any).__toastTimer = window.setTimeout(() => setToast(""), 3200);
  }

  const filtered = useMemo(() => {
    let rows = docs.filter((d) => d.kind === tab);
    if (range) {
      const a = parseDate(range.start);
      const b = parseDate(range.end);
      if (a && b)
        rows = rows.filter((r) => {
          const d = parseDate(r.date);
          return d ? d >= a && d <= b : false;
        });
    }
    if (query.trim()) {
      const q = query.toLowerCase().replace(/\s/g, "");
      rows = rows.filter(
        (r) =>
          r.key.includes(q) ||
          r.number.includes(q) ||
          r.emitter.toLowerCase().includes(q),
      );
    }
    const dir = sort.dir === "asc" ? 1 : -1;
    rows = [...rows].sort((a, b) => {
      switch (sort.key) {
        case "date":
          return ((parseDate(a.date)?.getTime() ?? 0) - (parseDate(b.date)?.getTime() ?? 0)) * dir;
        case "value":
          return (a.value - b.value) * dir;
        case "number":
          return (Number(a.number) - Number(b.number)) * dir;
        case "emitter":
          return a.emitter.localeCompare(b.emitter, "pt-BR") * dir;
      }
    });
    return rows;
  }, [tab, range, query, sort, docs]);

  function toggleSort(key: SortKey) {
    setSort((s) =>
      s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize);

  const allVisibleSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));

  function toggleAll() {
    const next = new Set(selected);
    if (allVisibleSelected) rows.forEach((r) => next.delete(r.id));
    else rows.forEach((r) => next.add(r.id));
    setSelected(next);
  }

  function toggleOne(id: number) {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  }

  function applyFilter() {
    if (!startInput || !endInput) {
      notify("Informe a data inicial e a data final.");
      return;
    }
    setRange({ start: startInput, end: endInput });
    setPanel(false);
    setPage(1);
    setSelected(new Set());
  }

  function clearFilter() {
    setRange(null);
    setStartInput("01/05/2017");
    setEndInput("31/05/2017");
    setPage(1);
    setPanel(false);
    setSelected(new Set());
  }

  function addFiles(files: FileList | null) {
    if (!files) return;
    setPending((p) => [...p, ...Array.from(files)]);
  }

  async function importarPendentes() {
    if (!pending.length) return;
    setImporting(true);
    const novos: Doc[] = [];
    let ignorados = 0;
    for (let i = 0; i < pending.length; i++) {
      const file = pending[i];
      if (!/\.xml$/i.test(file.name)) {
        ignorados++;
        continue;
      }
      try {
        const texto = await file.text();
        const doc = parseXml(texto, Date.now() + i);
        if (doc) novos.push(doc);
        else ignorados++;
      } catch {
        ignorados++;
      }
    }
    if (novos.length) {
      setDocs((d) => [...novos, ...d]);
      setTab(novos[0].kind);
    }
    setPending([]);
    setImporting(false);
    setImportOpen(false);
    notify(
      `${novos.length} XML(s) importado(s) e classificado(s) no e-Drive` +
        (ignorados ? ` · ${ignorados} arquivo(s) armazenado(s) sem leitura` : "") +
        ".",
    );
  }

  function baixarArquivo(nome: string, conteudo: string) {
    const blob = new Blob(["\uFEFF" + conteudo], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nome;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportarSelecionados(incluirEventos = false) {
    const base = selected.size ? filtered.filter((r) => selected.has(r.id)) : filtered;
    const colunas = [
      "Modelo",
      "Documento",
      "Manifestação",
      "Origem",
      "Data",
      "Valor",
      "Número",
      "CNPJ emitente",
      "Razão social emitente",
      "Chave",
      ...(incluirEventos ? ["CCe", "Origem do evento"] : []),
    ];
    const linhas = base.map((r) => [
      r.kind,
      r.document,
      r.manifest,
      r.origin,
      r.date,
      brl(r.value),
      r.number,
      r.cnpj,
      r.emitter,
      r.key,
      ...(incluirEventos ? [r.cce, r.origin] : []),
    ]);
    baixarArquivo("notas-fiscais-e-drive.csv", csv(colunas, linhas));
    setInfoOpen(false);
    setDownloadOpen(false);
    notify(`${base.length} nota(s) exportada(s) para planilha compatível com Excel.`);
  }

  const totalLabel = `${filtered.length} documento(s) no total`;

  return (
    <div className="flex min-h-screen flex-col bg-[#eef1f5]">
      {/* topo */}
      <header className="flex h-[62px] items-center gap-3 bg-white px-5 shadow-[0_1px_0_rgba(0,0,0,0.06)]">
        <Link to="/" title="Voltar ao portal">
          <Logo suffix="Drive" size="md" />
        </Link>
        <div className="ml-auto flex items-center gap-1 text-[#6a7280]">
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
          <button className="grid size-9 place-items-center rounded transition hover:bg-[#f1f3f7]" title="Histórico">
            <History size={18} />
          </button>
          <button className="grid size-9 place-items-center rounded transition hover:bg-[#f1f3f7]" title="Usuário">
            <User size={18} />
          </button>
        </div>
      </header>

      {/* barra azul */}
      <div className="flex h-[52px] items-center gap-3 bg-[#3f56c6] px-4 text-white">
        <button className="rounded p-1 transition hover:bg-white/10" title="Menu">
          <Menu size={19} />
        </button>
        <span className="text-[12.5px] font-semibold uppercase tracking-[0.06em]">
          Documentos Fiscais
        </span>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative hidden sm:block">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Pesquisar chave"
              className="h-[30px] w-[230px] rounded-sm border border-transparent bg-white pl-2.5 pr-8 text-[12px] text-[#333] outline-none placeholder:text-[#9aa1ad] focus:border-[#a9b9ec]"
            />
            <Search size={15} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9aa1ad]" />
          </div>
          <button className="hidden h-[30px] items-center gap-1.5 rounded-sm border border-white/30 bg-white/10 px-2.5 text-[11.5px] transition hover:bg-white/20 sm:flex">
            <Files size={13} />
            ( 02540393000151 ) Industria TEST
          </button>
          <button
            onClick={() => setPanel((p) => !p)}
            className={`grid size-[30px] place-items-center rounded-sm border transition ${
              range || panel
                ? "border-white bg-white text-[#3f56c6]"
                : "border-white/40 hover:bg-white/15"
            }`}
            title="Filtros"
          >
            <Filter size={14} />
          </button>
        </div>
      </div>

      <div className="relative flex flex-1">
        {/* rail */}
        <aside className="flex w-[52px] shrink-0 flex-col items-center gap-1 bg-[#3f56c6] py-3 text-white/90">
          {[
            { icon: LayoutGrid, label: "Meu e-Drive" },
            { icon: Upload, label: "Importar" },
            { icon: Download, label: "Download" },
            { icon: Trash2, label: "Lixeira" },
            { icon: Files, label: "Documentos fiscais", active: true },
            { icon: Database, label: "Obrigações acessórias" },
            { icon: BarChart3, label: "Resultados" },
          ].map(({ icon: Icon, label, active }) => (
            <button
              key={label}
              title={label}
              onClick={() => {
                if (label === "Importar") setImportOpen(true);
                else if (label === "Download") setDownloadOpen(true);
                else if (label === "Lixeira") notify("A lixeira está vazia nesta demonstração.");
                else if (!active) notify(`${label}: disponível na plataforma completa.`);
              }}
              className={`grid size-9 place-items-center rounded transition ${
                active ? "bg-white/20" : "hover:bg-white/10"
              }`}
            >
              <Icon size={17} />
            </button>
          ))}
        </aside>

        <main className="min-w-0 flex-1 p-4">
          {/* chips de período */}
          {range && (
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded bg-white px-2.5 py-1 text-[11px] text-[#57607a] shadow-sm">
                <span className="font-semibold text-[#8790a3]">Data início</span>
                {range.start}
                <button onClick={clearFilter} className="text-[#98a0b3] hover:text-[#d9534f]">
                  <X size={12} />
                </button>
              </span>
              <span className="inline-flex items-center gap-2 rounded bg-white px-2.5 py-1 text-[11px] text-[#57607a] shadow-sm">
                <span className="font-semibold text-[#8790a3]">Data final</span>
                {range.end}
                <button onClick={clearFilter} className="text-[#98a0b3] hover:text-[#d9534f]">
                  <X size={12} />
                </button>
              </span>
            </div>
          )}

          {/* abas */}
          <div className="flex flex-wrap items-center gap-1 border-b border-[#dde2ea]">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => {
                  setTab(t.key);
                  setPage(1);
                  setSelected(new Set());
                }}
                className={`flex items-center gap-2 rounded-t px-3 py-2 text-[12px] font-semibold transition ${
                  tab === t.key
                    ? "border border-[#dde2ea] border-b-transparent bg-white text-[#3c4a6b]"
                    : "text-[#7c8496] hover:text-[#4b5568]"
                }`}
              >
                {t.label}
                <span
                  className={`grid min-w-[22px] place-items-center rounded border px-1 py-0.5 text-[10.5px] ${
                    tab === t.key
                      ? "border-[#9fb0dd] bg-white text-[#3c4a6b]"
                      : "border-[#cfd6e2] text-[#8b93a5]"
                  }`}
                >
                  {counts[t.key]}
                </span>
              </button>
            ))}
            <div className="ml-auto pb-1.5 text-[11.5px] text-[#5f6779]">{totalLabel}</div>
          </div>

          {/* toolbar */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              onClick={toggleAll}
              className="flex h-[30px] items-center gap-2 rounded border border-[#cfd6e2] bg-white px-2.5 text-[11.5px] text-[#4a5265] shadow-sm"
            >
              <span
                className={`grid size-[15px] place-items-center rounded border ${
                  allVisibleSelected
                    ? "border-[#4aa83f] bg-[#5cc24f] text-white"
                    : "border-[#b9c2d4] bg-white"
                }`}
              >
                {allVisibleSelected && <Check size={11} strokeWidth={3} />}
              </span>
              Todos {selected.size} de {filtered.length}
            </button>
            <button
              disabled={!selected.size}
              onClick={() => notify(`${selected.size} documento(s) removido(s) da seleção.`)}
              className="flex h-[30px] items-center gap-1.5 rounded border border-[#d9534f]/60 bg-white px-2.5 text-[11.5px] text-[#c9403c] transition enabled:hover:bg-[#fdf1f1] disabled:opacity-45"
            >
              <Trash2 size={12} />
              Excluir
            </button>
            <div className="flex h-[30px] items-center rounded border border-[#cfd6e2] bg-white pl-2.5 text-[11.5px] text-[#4a5265]">
              Download
              <button
                disabled={!selected.size}
                onClick={() => setDownloadOpen(true)}
                className="mx-1 rounded border border-[#8fa4dc] px-2 py-0.5 text-[#3f56c6] disabled:opacity-40"
              >
                Arquivos
              </button>
              <button
                disabled={!selected.size}
                onClick={() => notify("Relatórios disponíveis após o download de arquivos.")}
                className="mr-1 rounded border border-[#8fa4dc] px-2 py-0.5 text-[#3f56c6] disabled:opacity-40"
              >
                Relatórios
              </button>
            </div>
            <div className="ml-auto flex items-center gap-1 text-[#6a7280]">
              <button
                className="grid size-6 place-items-center rounded border border-[#cfd6e2] bg-white disabled:opacity-40"
                disabled={current === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={13} />
              </button>
              <button
                className="grid size-6 place-items-center rounded border border-[#cfd6e2] bg-white disabled:opacity-40"
                disabled={current === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>

          {/* tabela */}
          <div className="mt-2 overflow-x-auto rounded-sm bg-white shadow-[0_1px_3px_rgba(20,30,70,0.12)]">
            <table className="grid-table w-full min-w-[1180px] text-[12px]">
              <thead className="bg-[#5d89e8] text-white">
                <tr>
                  <th className="w-9 px-2 py-2.5">
                    <span
                      className={`grid size-[15px] place-items-center rounded border ${
                        allVisibleSelected
                          ? "border-white bg-[#5cc24f] text-white"
                          : "border-white/70 bg-white/10"
                      }`}
                    >
                      {allVisibleSelected && <Check size={11} strokeWidth={3} />}
                    </span>
                  </th>
                  <th className="w-12 px-2 py-2.5 text-left font-semibold">PDF</th>
                  <th className="px-2 py-2.5 text-left font-semibold">Documento</th>
                  <th className="px-2 py-2.5 text-left font-semibold">Manifestação</th>
                  <th className="px-2 py-2.5 text-left font-semibold">CCe</th>
                  <th className="px-2 py-2.5 text-left font-semibold">Emissão</th>
                  <ThSort label="Data" active={sort.key === "date"} dir={sort.dir} onClick={() => toggleSort("date")} />
                  <ThSort label="Valor" active={sort.key === "value"} dir={sort.dir} onClick={() => toggleSort("value")} />
                  <ThSort label="Número" active={sort.key === "number"} dir={sort.dir} onClick={() => toggleSort("number")} />
                  <th className="px-2 py-2.5 text-left font-semibold">CNPJ emitente</th>
                  <ThSort label="Razão social emitente" active={sort.key === "emitter"} dir={sort.dir} onClick={() => toggleSort("emitter")} />
                  <th className="px-2 py-2.5 text-left font-semibold">Chave</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <DriveRow
                    key={r.id}
                    row={r}
                    checked={selected.has(r.id)}
                    onToggle={() => toggleOne(r.id)}
                    onOpen={() => setDanfe(r)}
                  />
                ))}
                {!rows.length && (
                  <tr>
                    <td colSpan={12} className="px-4 py-16 text-center text-[12.5px] text-[#8b93a5]">
                      <Files size={28} className="mx-auto mb-2 text-[#c3cbd9]" />
                      Nenhum documento {tab} encontrado para os filtros aplicados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* paginação */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11.5px] text-[#57607a]">
            <span className="flex items-center gap-2">
              Mostrar
              <select
                className="h-7 rounded border border-[#cfd6e2] bg-white px-1 text-[11.5px]"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
              >
                {[10, 25, 50, 100].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </span>
            <div className="ml-auto flex items-center gap-1">
              <button
                className="rounded px-2 py-1 text-[#3f56c6] disabled:opacity-40"
                disabled={current === 1}
                onClick={() => setPage(1)}
              >
                Primeira
              </button>
              <button
                className="grid size-6 place-items-center rounded border border-[#cfd6e2] bg-white disabled:opacity-40"
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft size={12} />
              </button>
              {(() => {
                const windowSize = 5;
                let start = Math.max(1, current - 2);
                const end = Math.min(totalPages, start + windowSize - 1);
                start = Math.max(1, end - windowSize + 1);
                return Array.from({ length: end - start + 1 }, (_, i) => start + i).map(
                  (n) => (
                    <button
                      key={n}
                      onClick={() => setPage(n)}
                      className={`grid size-6 place-items-center rounded border text-[11px] ${
                        current === n
                          ? "border-[#3f56c6] bg-[#3f56c6] text-white"
                          : "border-[#cfd6e2] bg-white text-[#57607a] hover:border-[#8fa4dc]"
                      }`}
                    >
                      {n}
                    </button>
                  ),
                );
              })()}
              <button
                className="grid size-6 place-items-center rounded border border-[#cfd6e2] bg-white disabled:opacity-40"
                disabled={current === totalPages}
                onClick={() => setPage(current + 1)}
              >
                <ChevronRight size={12} />
              </button>
              <button
                className="rounded px-2 py-1 text-[#3f56c6] disabled:opacity-40"
                disabled={current === totalPages}
                onClick={() => setPage(totalPages)}
              >
                Última
              </button>
            </div>
          </div>
        </main>

        {/* painel de filtros */}
        {panel && (
          <div className="absolute right-4 top-[6px] z-30 w-[min(580px,calc(100vw-6rem))] rounded bg-white p-4 text-[11px] shadow-[0_18px_50px_-12px_rgba(15,25,70,0.35)] ring-1 ring-black/5 fade-up">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#5b6478]">
                Filtrar documentos
              </span>
              <button onClick={() => setPanel(false)} className="text-[#98a0b3] hover:text-[#4b5568]">
                <X size={14} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="col-span-2 grid grid-cols-[1fr_1fr] gap-3">
                <span>
                  <span className="mb-1 block font-semibold text-[#6f7889]">Período (início)</span>
                  <input
                    value={startInput}
                    onChange={(e) => setStartInput(e.target.value)}
                    className="h-8 w-full rounded border border-[#d5dbe6] px-2 outline-none focus:border-[#8fa4dc]"
                  />
                </span>
                <span>
                  <span className="mb-1 block font-semibold text-[#6f7889]">Período (fim)</span>
                  <input
                    value={endInput}
                    onChange={(e) => setEndInput(e.target.value)}
                    className="h-8 w-full rounded border border-[#d5dbe6] px-2 outline-none focus:border-[#8fa4dc]"
                  />
                </span>
              </label>
              <label>
                <span className="mb-1 block font-semibold text-[#6f7889]">Número</span>
                <input className="h-8 w-full rounded border border-[#d5dbe6] px-2 outline-none focus:border-[#8fa4dc]" />
              </label>
              <label>
                <span className="mb-1 block font-semibold text-[#6f7889]">Valor</span>
                <input className="h-8 w-full rounded border border-[#d5dbe6] px-2 outline-none focus:border-[#8fa4dc]" />
              </label>
              <label>
                <span className="mb-1 block font-semibold text-[#6f7889]">Razão Social</span>
                <input className="h-8 w-full rounded border border-[#d5dbe6] px-2 outline-none focus:border-[#8fa4dc]" />
              </label>
              <label>
                <span className="mb-1 block font-semibold text-[#6f7889]">CNPJ Emitente</span>
                <input className="h-8 w-full rounded border border-[#d5dbe6] px-2 outline-none focus:border-[#8fa4dc]" />
              </label>
              <label>
                <span className="mb-1 block font-semibold text-[#6f7889]">Emissão</span>
                <select className="h-8 w-full rounded border border-[#d5dbe6] px-1 text-[11px] outline-none focus:border-[#8fa4dc]">
                  <option>Selecione</option>
                  <option>Própria</option>
                  <option>Terceiros</option>
                </select>
              </label>
              <label>
                <span className="mb-1 block font-semibold text-[#6f7889]">Situação Documento</span>
                <select className="h-8 w-full rounded border border-[#d5dbe6] px-1 text-[11px] outline-none focus:border-[#8fa4dc]">
                  <option>Selecione</option>
                  <option>Regular</option>
                  <option>Cancelado</option>
                  <option>Denegado</option>
                </select>
              </label>
              <label>
                <span className="mb-1 block font-semibold text-[#6f7889]">Situação Manifesto</span>
                <select className="h-8 w-full rounded border border-[#d5dbe6] px-1 text-[11px] outline-none focus:border-[#8fa4dc]">
                  <option>Selecione</option>
                  <option>Ciência da Operação</option>
                  <option>Confirmada</option>
                  <option>Desconhecida</option>
                </select>
              </label>
              <label>
                <span className="mb-1 block font-semibold text-[#6f7889]">Carta de Correção</span>
                <select className="h-8 w-full rounded border border-[#d5dbe6] px-1 text-[11px] outline-none focus:border-[#8fa4dc]">
                  <option>Selecione</option>
                  <option>Com CCe</option>
                  <option>Sem CCe</option>
                </select>
              </label>
            </div>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                onClick={clearFilter}
                className="rounded px-3 py-1.5 text-[11px] font-semibold text-[#5b6478] hover:bg-[#f1f3f7]"
              >
                Limpar filtro
              </button>
              <button
                onClick={applyFilter}
                className="rounded bg-[#4057c7] px-4 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#3246ad]"
              >
                Filtrar
              </button>
            </div>
          </div>
        )}
      </div>

      <footer className="flex items-center justify-between border-t border-[#dde2ea] bg-white px-5 py-2.5">
        <span className="text-[10.5px] text-[#8b93a5]">© 2022 e-Auditoria. Todos os direitos reservados.</span>
        <div className="flex items-center gap-1.5">
          {["f", "t", "in", "▶", "◎"].map((s) => (
            <span
              key={s}
              className="grid size-[18px] place-items-center rounded-full bg-[#2ba6a1] text-[9px] font-bold text-white"
            >
              {s}
            </span>
          ))}
        </div>
      </footer>

      {/* modal importar */}
      {importOpen && (
        <Modal onClose={() => setImportOpen(false)}>
          <div className="flex max-h-[80vh] w-[min(980px,94vw)] flex-col overflow-hidden rounded bg-white shadow-2xl">
            <div className="flex items-center gap-3 bg-[#4057c7] px-5 py-3 text-white">
              <button onClick={() => setImportOpen(false)} className="rounded p-1 hover:bg-white/15" aria-label="Fechar">
                <X size={17} />
              </button>
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em]">
                Importar arquivos
              </span>
              <div className="ml-auto flex gap-2">
                <button
                  onClick={() => notify("Nenhuma importação anterior nesta demonstração.")}
                  className="rounded border border-white/60 px-3 py-1.5 text-[11px] transition hover:bg-white/10"
                >
                  Histórico de importação
                </button>
                <button
                  onClick={() => notify(`${pending.length} arquivo(s) na fila de importação.`)}
                  className="rounded border border-white/60 px-3 py-1.5 text-[11px] transition hover:bg-white/10"
                >
                  Arquivos pendentes
                </button>
              </div>
            </div>
            <div className="flex min-h-0 flex-1">
              <aside className="w-[248px] shrink-0 bg-[#3f56c6] px-4 py-5 text-white">
                {[
                  { icon: LayoutGrid, label: "Meu e-Drive" },
                  { icon: Upload, label: "Importar", active: true },
                  { icon: Trash2, label: "Lixeira" },
                ].map(({ icon: Icon, label, active }) => (
                  <button
                    key={label}
                    className={`mb-0.5 flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[10.5px] font-bold uppercase tracking-[0.06em] transition ${
                      active ? "bg-[#6d8be3]" : "hover:bg-white/10"
                    }`}
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                ))}
                <div className="mb-2 mt-5 px-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white/65">
                  Acesso aos arquivos
                </div>
                {[
                  { icon: Files, label: "Documentos fiscais" },
                  { icon: Database, label: "Obrigações acessórias" },
                  { icon: Download, label: "Recuperações e segregações" },
                  { icon: BarChart3, label: "Resultados" },
                ].map(({ icon: Icon, label }) => (
                  <button
                    key={label}
                    onClick={() => notify(`${label}: disponível na plataforma completa.`)}
                    className="mb-0.5 flex w-full items-center gap-2.5 rounded px-2.5 py-2 text-left text-[10.5px] font-bold uppercase tracking-[0.06em] text-white/90 transition hover:bg-white/10"
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                ))}
              </aside>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  addFiles(e.dataTransfer.files);
                }}
                className={`thin-scroll flex-1 overflow-y-auto px-10 py-10 text-center transition ${
                  dragOver ? "bg-[#eef4ff]" : ""
                }`}
              >
                <p className="mx-auto max-w-[560px] text-[13px] text-[#7c8496]">
                  Importe seus documentos fiscais e armazene-os no e-Drive para poder
                  gerenciar tudo em um só lugar!
                </p>
                <div className="mx-auto mt-8 grid max-w-[720px] grid-cols-3 gap-6">
                  {[
                    { icon: FileCode2, label: "Documentos fiscais em formato XML" },
                    { icon: FileArchive, label: "Arquivos compactados em formato RAR" },
                    { icon: FileText, label: "Documentos fiscais com as demais extensões" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex flex-col items-center gap-2">
                      <span className="grid size-12 place-items-center rounded bg-[#eef2fd] text-[#5d89e8]">
                        <Icon size={26} strokeWidth={1.5} />
                      </span>
                      <span className="text-[11px] leading-snug text-[#5f6779]">{label}</span>
                    </div>
                  ))}
                </div>

                <div className="mx-auto mt-10 max-w-[560px]">
                  <p className="text-[12px] text-[#5f6779]">
                    Arraste e solte os seus arquivos para fazer o envio
                  </p>
                  <p className="my-2 text-[11px] text-[#98a0b3]">ou</p>
                  <button
                    onClick={() => fileInput.current?.click()}
                    className="inline-flex items-center gap-2 rounded bg-[#5cc24f] px-10 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-[#49a83e]"
                  >
                    <Upload size={15} />
                    Adicionar arquivos
                  </button>
                  <input
                    ref={fileInput}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => addFiles(e.target.files)}
                  />
                  {!!pending.length && (
                    <div className="mt-5 space-y-1.5 text-left">
                      {pending.map((file, i) => (
                        <div
                          key={`${file.name}-${i}`}
                          className="flex items-center gap-2 rounded border border-[#e2e7f1] bg-[#f8f9fc] px-3 py-2 text-[11.5px] text-[#4b5568]"
                        >
                          <FileText size={14} className="text-[#5d89e8]" />
                          <span className="truncate">{file.name}</span>
                          <span className="ml-auto text-[9.5px] text-[#9aa1ad]">
                            {(file.size / 1024).toFixed(0)} KB
                          </span>
                          <button
                            onClick={() => setPending((p) => p.filter((_, pi) => pi !== i))}
                            className="text-[#98a0b3] hover:text-[#d9534f]"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => void importarPendentes()}
                        disabled={importing}
                        className="mt-2 w-full rounded bg-[#4057c7] py-2 text-[12px] font-semibold text-white hover:bg-[#3246ad] disabled:opacity-60"
                      >
                        {importing
                          ? "Lendo XMLs…"
                          : `Importar ${pending.length} arquivo(s)`}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* modal download */}
      {downloadOpen && (
        <Modal onClose={() => setDownloadOpen(false)}>
          <div className="w-[min(560px,92vw)] overflow-hidden rounded bg-white shadow-2xl">
            <div className="flex items-center gap-3 bg-[#4057c7] px-5 py-3 text-white">
              <span className="text-[12.5px] font-semibold uppercase tracking-[0.04em]">
                Download de documentos
              </span>
              <button onClick={() => setDownloadOpen(false)} className="ml-auto rounded p-1 hover:bg-white/15">
                <X size={16} />
              </button>
            </div>
            <div className="px-6 py-5">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#6f7889]">
                Arquivos
              </div>
              <div className="space-y-2 text-[12px] text-[#4b5568]">
                <label className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked className="accent-[#4057c7]" /> XML
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="accent-[#4057c7]" /> PDF
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 px-6 pb-5">
              <button
                onClick={() => setDownloadOpen(false)}
                className="rounded bg-[#9aa7c7] px-6 py-2 text-[12px] font-semibold text-white hover:bg-[#8795b8]"
              >
                Cancelar
              </button>
              <button
                onClick={() => exportarSelecionados(false)}
                className="rounded bg-[#5cc24f] px-8 py-2 text-[12px] font-semibold text-white hover:bg-[#49a83e]"
              >
                Download
              </button>
            </div>
          </div>
        </Modal>
      )}

      {infoOpen && (
        <Modal
          onClose={() => {
            setInfoOpen(false);
            setDownloadOpen(false);
          }}
        >
          <div className="w-[min(560px,92vw)] rounded bg-white px-8 py-8 text-center shadow-2xl">
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full ring-1 ring-[#d5dbe6]">
              <Info size={26} className="text-[#98a0b3]" />
            </div>
            <p className="mx-auto max-w-[420px] text-[12.5px] text-[#7c8496]">
              Escolha uma opção para fazer o download do(s) arquivo(s)
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => exportarSelecionados(true)}
                className="rounded bg-[#b9c2d4] px-5 py-2.5 text-[12px] font-semibold text-white hover:bg-[#a7b1c6]"
              >
                Incluir eventos
              </button>
              <button
                onClick={() => exportarSelecionados(false)}
                className="rounded bg-[#5cc24f] px-6 py-2.5 text-[12px] font-semibold text-white hover:bg-[#49a83e]"
              >
                Somente notas
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* modal DANFE */}
      {danfe && (
        <Modal onClose={() => setDanfe(null)}>
          <div className="w-[min(920px,96vw)] overflow-hidden rounded bg-white shadow-2xl">
            <div className="flex items-center gap-3 bg-[#4057c7] px-5 py-3 text-white">
              <FileText size={16} />
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em]">
                DANFE · Documento {danfe.number}
              </span>
              <button
                onClick={() => imprimirDanfe(danfe)}
                className="ml-auto rounded border border-white/60 px-3 py-1.5 text-[10.5px] font-semibold transition hover:bg-white/10"
              >
                Imprimir / salvar PDF
              </button>
              <button onClick={() => setDanfe(null)} className="rounded p-1 hover:bg-white/15">
                <X size={16} />
              </button>
            </div>
            <DanfePreview doc={danfe} />
          </div>
        </Modal>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 rounded-lg bg-[#1f2b57] px-4 py-3 text-center text-[12.5px] text-white shadow-2xl fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}

function ThSort({
  label,
  active,
  dir,
  onClick,
}: {
  label: string;
  active: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
}) {
  return (
    <th
      className="px-2 py-2.5 text-left font-semibold"
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined}
    >
      <button
        onClick={onClick}
        className="inline-flex items-center gap-1 transition hover:text-white/80"
      >
        {label}
        <span className="text-[9px] leading-none opacity-80">
          {active ? (dir === "asc" ? "▲" : "▼") : "▾"}
        </span>
      </button>
    </th>
  );
}

function DriveRow({
  row,
  checked,
  onToggle,
  onOpen,
}: {
  row: Doc;
  checked: boolean;
  onToggle: () => void;
  onOpen: () => void;
}) {
  return (
    <tr className="border-b border-[#edf0f5] transition hover:bg-[#f7f9ff]">
      <td className="px-2 py-2">
        <button
          onClick={onToggle}
          className={`grid size-[15px] place-items-center rounded border ${
            checked ? "border-[#4aa83f] bg-[#5cc24f] text-white" : "border-[#b9c2d4] bg-white"
          }`}
          aria-label="Selecionar documento"
        >
          {checked && <Check size={10} strokeWidth={3} />}
        </button>
      </td>
      <td className="px-2 py-1.5">
        <button
          onClick={onOpen}
          className="grid size-7 place-items-center rounded border border-[#8fa4dc] text-[#3f56c6] transition hover:bg-[#eef2fd]"
          title="Visualizar PDF"
        >
          <FileText size={14} />
        </button>
      </td>
      <td className="whitespace-nowrap px-2 py-1.5 font-bold text-[#3f9a36]">{row.document}</td>
      <td className="whitespace-nowrap px-2 py-1.5 font-bold text-[#3f9a36]">{row.manifest}</td>
      <td className="px-2 py-1.5 text-center text-[#8b93a5]">{row.cce}</td>
      <td className="whitespace-nowrap px-2 py-1.5 font-semibold text-[#3c4a6b]">{row.origin}</td>
      <td className="whitespace-nowrap px-2 py-1.5 text-[#3c4a6b]">{row.date}</td>
      <td className="whitespace-nowrap px-2 py-1.5 text-[#3c4a6b]">R$ {brl(row.value)}</td>
      <td className="whitespace-nowrap px-2 py-1.5 text-[#3c4a6b]">{row.number}</td>
      <td className="whitespace-nowrap px-2 py-1.5 text-[#3c4a6b]">{row.cnpj}</td>
      <td className="max-w-[190px] truncate px-2 py-1.5 text-[#3c4a6b]">
        <span className="blurred">{row.emitter}</span>
      </td>
      <td className="max-w-[210px] truncate px-2 py-1.5 font-mono text-[10.5px] text-[#5f6779]">
        <span className="blurred">{row.key}</span>
      </td>
    </tr>
  );
}

type ItemDanfe = { desc: string; qtd: string; un: string; total: number };

function itensDoXml(doc: Doc): ItemDanfe[] {
  if (doc.xml) {
    try {
      const xml = new DOMParser().parseFromString(doc.xml, "application/xml");
      const dets = Array.from(xml.getElementsByTagName("det"));
      const itens = dets
        .map((det) => {
          const prod = det.getElementsByTagName("prod")[0];
          if (!prod) return null;
          return {
            desc: xmlText(prod, "xProd") || "Item",
            qtd: xmlText(prod, "qCom") || "1",
            un: xmlText(prod, "uCom") || "UN",
            total: Number((xmlText(prod, "vProd") || "0").replace(",", ".")) || 0,
          };
        })
        .filter(Boolean) as ItemDanfe[];
      if (itens.length) return itens;
    } catch {
      /* usa itens de exemplo */
    }
  }
  return [
    { desc: "Mercadoria para revenda", qtd: "10", un: "UN", total: doc.value * 0.7 },
    { desc: "Material de consumo", qtd: "4", un: "UN", total: doc.value * 0.3 },
  ];
}

function DanfePreview({ doc }: { doc: Doc }) {
  const itens = itensDoXml(doc);
  const icms = doc.value * 0.18;
  const pis = doc.value * 0.0165;
  const cofins = doc.value * 0.076;
  const chave = doc.key.replace(/(\d{4})(?=\d)/g, "$1 ");
  return (
    <div className="max-h-[72vh] overflow-y-auto bg-[#f4f6fa] p-4">
      <div className="mx-auto bg-white p-5 text-[10px] text-[#2f3b57] shadow-sm ring-1 ring-black/5">
        <div className="flex items-start justify-between border-b-2 border-[#4057c7] pb-2">
          <div>
            <div className="font-display text-[17px] font-extrabold text-[#4057c7]">DANFE</div>
            <div className="text-[8.5px] uppercase tracking-[0.08em] text-[#7c8496]">
              Documento Auxiliar da Nota Fiscal Eletrônica
            </div>
          </div>
          <div className="text-right">
            <div className="text-[9px] font-bold uppercase text-[#7c8496]">Nº {doc.number}</div>
            <div className="text-[9px] text-[#7c8496]">Série 001 · {doc.kind}</div>
            <div className="mt-1 text-[8px] text-[#9aa1ad]">Folha 1 de 1</div>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-[1fr_200px] gap-2">
          <div className="border border-[#d7dce7] p-2">
            <div className="text-[8px] font-bold uppercase text-[#8b93a5]">Emitente</div>
            <div className="mt-0.5 text-[11px] font-bold">{doc.emitter}</div>
            <div className="text-[9px] text-[#6f7889]">CNPJ {doc.cnpj} · IE 000.000.000.000</div>
            <div className="text-[9px] text-[#6f7889]">Endereço comercial · Cidade/UF</div>
          </div>
          <div className="border border-[#4057c7] p-2 text-center">
            <div className="text-[8px] font-bold uppercase text-[#8b93a5]">Chave de acesso</div>
            <div className="mt-1 break-all font-mono text-[9px] leading-relaxed">{chave}</div>
            <div className="mt-1 text-[8px] text-[#7c8496]">
              Consulta em www.nfe.fazenda.gov.br
            </div>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="border border-[#d7dce7] p-2">
            <div className="text-[8px] font-bold uppercase text-[#8b93a5]">Destinatário / remetente</div>
            <div className="mt-0.5 text-[10px] font-semibold">
              {doc.recipient || "CONSUMIDOR NÃO IDENTIFICADO"}
            </div>
            <div className="text-[9px] text-[#6f7889]">CNPJ/CPF {doc.destCnpj || "—"}</div>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {[
              ["Emissão", doc.date],
              ["Valor total", `R$ ${brl(doc.value)}`],
              ["Situação", "Autorizada"],
            ].map(([l, v]) => (
              <div key={l} className="border border-[#d7dce7] p-2">
                <div className="text-[7.5px] font-bold uppercase text-[#8b93a5]">{l}</div>
                <div className="mt-0.5 text-[9.5px] font-semibold">{v}</div>
              </div>
            ))}
          </div>
        </div>

        <table className="mt-2 w-full border-collapse text-[9px]">
          <thead>
            <tr className="bg-[#f1f4f9] text-[#5f6779]">
              <th className="border border-[#d7dce7] px-1.5 py-1 text-left">Descrição</th>
              <th className="border border-[#d7dce7] px-1.5 py-1 text-right">Qtd.</th>
              <th className="border border-[#d7dce7] px-1.5 py-1 text-center">UN</th>
              <th className="border border-[#d7dce7] px-1.5 py-1 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((it, i) => (
              <tr key={i}>
                <td className="border border-[#d7dce7] px-1.5 py-1">{it.desc}</td>
                <td className="border border-[#d7dce7] px-1.5 py-1 text-right">{it.qtd}</td>
                <td className="border border-[#d7dce7] px-1.5 py-1 text-center">{it.un}</td>
                <td className="border border-[#d7dce7] px-1.5 py-1 text-right">R$ {brl(it.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-2 grid grid-cols-4 gap-1">
          {[
            ["Base ICMS", `R$ ${brl(doc.value)}`],
            ["ICMS (18%)", `R$ ${brl(icms)}`],
            ["PIS (1,65%)", `R$ ${brl(pis)}`],
            ["COFINS (7,6%)", `R$ ${brl(cofins)}`],
          ].map(([l, v]) => (
            <div key={l} className="border border-[#d7dce7] p-2">
              <div className="text-[7.5px] font-bold uppercase text-[#8b93a5]">{l}</div>
              <div className="mt-0.5 text-[9.5px] font-semibold">{v}</div>
            </div>
          ))}
        </div>

        <div className="mt-2 border-t border-[#d7dce7] pt-1.5 text-[8px] leading-relaxed text-[#7c8496]">
          Documento emitido por ME/EPP optante do Simples Nacional. O DANFE acompanha a
          mercadoria e não substitui a NF-e. Valor total da nota: R$ {brl(doc.value)}.
        </div>
      </div>
    </div>
  );
}

function imprimirDanfe(doc: Doc) {
  const itens = itensDoXml(doc);
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) return;
  const rows = itens
    .map(
      (it) =>
        `<tr><td>${it.desc}</td><td style="text-align:right">${it.qtd}</td><td style="text-align:center">${it.un}</td><td style="text-align:right">R$ ${brl(it.total)}</td></tr>`,
    )
    .join("");
  win.document.write(`<!doctype html><html><head><title>DANFE ${doc.number}</title>
  <meta charset="utf-8"><style>
  body{font-family:Arial,sans-serif;color:#222;padding:18px;font-size:11px}
  h1{font-size:20px;color:#4057c7;margin:0}
  .top{display:flex;justify-content:space-between;border-bottom:2px solid #4057c7;padding-bottom:8px}
  .grid{display:grid;grid-template-columns:1fr 220px;gap:8px;margin-top:8px}
  .box{border:1px solid #bbb;padding:6px}
  table{width:100%;border-collapse:collapse;margin-top:8px}
  th,td{border:1px solid #bbb;padding:4px;font-size:10px}
  th{background:#f1f4f9;text-align:left}
  .chave{font-family:monospace;font-size:9px;word-break:break-all}
  </style></head><body>
  <div class="top"><div><h1>DANFE</h1><div>Documento Auxiliar da Nota Fiscal Eletrônica</div></div>
  <div style="text-align:right"><b>Nº ${doc.number}</b><br>Série 001 · ${doc.kind}<br>Folha 1 de 1</div></div>
  <div class="grid"><div class="box"><b>Emitente</b><br>${doc.emitter}<br>CNPJ ${doc.cnpj}</div>
  <div class="box"><b>Chave de acesso</b><div class="chave">${doc.key}</div></div></div>
  <div class="grid"><div class="box"><b>Destinatário</b><br>${doc.recipient || "CONSUMIDOR NÃO IDENTIFICADO"}<br>CNPJ/CPF ${doc.destCnpj || "—"}</div>
  <div class="box"><b>Emissão</b> ${doc.date}<br><b>Valor total</b> R$ ${brl(doc.value)}<br><b>Situação</b> Autorizada</div></div>
  <table><thead><tr><th>Descrição</th><th>Qtd.</th><th>UN</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>
  <p style="font-size:9px;color:#666;margin-top:10px">Documento gerado a partir do XML no e-Drive · demonstração.</p>
  </body></html>`);
  win.document.close();
  win.focus();
  win.print();
}

function Modal({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[55] flex items-start justify-center overflow-y-auto bg-black/45 px-4 py-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </div>
  );
}
