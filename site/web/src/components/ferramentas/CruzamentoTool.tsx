import { useMemo, useState } from "react";
import { ArrowLeftRight, Download, Filter } from "lucide-react";
import { csv, money } from "../../lib/tools";
import { baixar } from "./CalcToolView";

type Par =
  | "ecd-efd-icms"
  | "ecd-efd-contribuicoes"
  | "efd-efd"
  | "pgdas-sintegra"
  | "dirf-rais"
  | "dirf-ecac"
  | "fontes";

type Linha = { chave: string; a: number; b: number; extra?: string };

const pares: Record<
  Par,
  {
    nome: string;
    fonteA: string;
    fonteB: string;
    colunaA: string;
    colunaB: string;
    linhas: Linha[];
    nota: string;
  }
> = {
  "ecd-efd-icms": {
    nome: "ECD x EFD ICMS/IPI",
    fonteA: "ECD",
    fonteB: "EFD ICMS/IPI",
    colunaA: "Receita/custo na ECD",
    colunaB: "Receita/custo na EFD",
    linhas: [
      { chave: "Receita bruta de vendas", a: 1845320.55, b: 1832100.55 },
      { chave: "Receita de serviços", a: 240800.0, b: 240800.0 },
      { chave: "Custo das mercadorias vendidas", a: 1120400.0, b: 1117200.0 },
      { chave: "Estoque final", a: 318450.0, b: 318450.0 },
      { chave: "Devoluções de vendas", a: 18200.0, b: 12600.0 },
      { chave: "Receitas financeiras", a: 9400.0, b: 0.0 },
    ],
    nota: "As diferenças de receita e devolução indicam escrituração incompleta na EFD ou conta sem correspondência no plano.",
  },
  "ecd-efd-contribuicoes": {
    nome: "ECD x EFD Contribuições",
    fonteA: "ECD",
    fonteB: "EFD Contribuições",
    colunaA: "Conta na ECD",
    colunaB: "Receita/custo na EFD",
    linhas: [
      { chave: "Receita bruta de vendas", a: 1845320.55, b: 1845320.55 },
      { chave: "Receita de serviços", a: 240800.0, b: 232400.0 },
      { chave: "Custo das mercadorias vendidas", a: 1120400.0, b: 1120400.0 },
      { chave: "Despesas administrativas", a: 148900.0, b: 0.0 },
      { chave: "Receitas financeiras", a: 9400.0, b: 9400.0 },
      { chave: "Outras receitas", a: 12400.0, b: 0.0 },
    ],
    nota: "Contas de resultado sem correspondência na EFD Contribuições precisam ser conciliadas antes da apuração.",
  },
  "efd-efd": {
    nome: "EFD ICMS/IPI x EFD Contribuições",
    fonteA: "EFD ICMS/IPI",
    fonteB: "EFD Contribuições",
    colunaA: "Receita na EFD ICMS",
    colunaB: "Receita na EFD Contribuições",
    linhas: [
      { chave: "Vendas internas", a: 1298400.0, b: 1298400.0 },
      { chave: "Vendas interestaduais", a: 540120.55, b: 540120.55 },
      { chave: "Serviços", a: 0.0, b: 240800.0 },
      { chave: "Devoluções", a: 12600.0, b: 18200.0 },
      { chave: "Cancelamentos", a: 8400.0, b: 8400.0 },
      { chave: "Exportação", a: 42000.0, b: 0.0 },
    ],
    nota: "Serviços e exportação têm tratamentos distintos nas duas obrigações; a conciliação deve considerar essas naturezas.",
  },
  "pgdas-sintegra": {
    nome: "PGDAS x SINTEGRA/SPED",
    fonteA: "PGDAS-D",
    fonteB: "SINTEGRA/SPED",
    colunaA: "Receita declarada no PGDAS",
    colunaB: "Operações no SINTEGRA/SPED",
    linhas: [
      { chave: "01/2025", a: 620000, b: 620000 },
      { chave: "02/2025", a: 584000, b: 596400 },
      { chave: "03/2025", a: 710000, b: 710000 },
      { chave: "04/2025", a: 668000, b: 702800 },
      { chave: "05/2025", a: 725000, b: 725000 },
      { chave: "06/2025", a: 690000, b: 734500 },
    ],
    nota: "Diferenças entre PGDAS e SINTEGRA podem indicar receita omitida ou operação não sujeita ao Simples.",
  },
  "dirf-rais": {
    nome: "DIRF x RAIS x SEFIP",
    fonteA: "DIRF",
    fonteB: "RAIS/SEFIP",
    colunaA: "Rendimento/INSS na DIRF",
    colunaB: "Rendimento/INSS na RAIS/SEFIP",
    linhas: [
      { chave: "João da Silva", a: 86400, b: 86400 },
      { chave: "Maria Oliveira", a: 64200, b: 61800 },
      { chave: "Carlos Souza", a: 52800, b: 52800 },
      { chave: "Ana Pereira", a: 48600, b: 48600 },
      { chave: "Pedro Lima", a: 39400, b: 42100 },
      { chave: "Total INSS", a: 52480, b: 51840 },
    ],
    nota: "Trabalhadores com rendimento divergente entre DIRF e RAIS geram inconsistência na DCTFWeb e no eSocial.",
  },
  "dirf-ecac": {
    nome: "DIRF x e-CAC",
    fonteA: "DIRF",
    fonteB: "e-CAC (fontes pagadoras)",
    colunaA: "Rendimento/IRRF na DIRF",
    colunaB: "Rendimento/IRRF no e-CAC",
    linhas: [
      { chave: "INDÚSTRIA TESTE LTDA", a: 48200, b: 48200 },
      { chave: "COMÉRCIO TESTE LTDA", a: 36800, b: 33100 },
      { chave: "BANCO TESTE S.A.", a: 12800, b: 12800 },
      { chave: "ADEGA TESTE LTDA", a: 9400, b: 9400 },
      { chave: "IRRF total", a: 9640, b: 9120 },
    ],
    nota: "O comparativo por fonte pagadora mostra onde o IRRF declarado ficou abaixo do informado no e-CAC.",
  },
  fontes: {
    nome: "Relatório de fontes pagadoras",
    fonteA: "e-CAC",
    fonteB: "DIRF/controle interno",
    colunaA: "Rendimento no e-CAC",
    colunaB: "Rendimento no controle",
    linhas: [
      { chave: "INDÚSTRIA TESTE LTDA", a: 48200, b: 48200 },
      { chave: "COMÉRCIO TESTE LTDA", a: 36600, b: 36600 },
      { chave: "BANCO TESTE S.A.", a: 12800, b: 12800 },
      { chave: "ADEGA TESTE LTDA", a: 9400, b: 9400 },
      { chave: "DISTRIBUIDORA TESTE S.A.", a: 7200, b: 7200 },
      { chave: "Total", a: 114200, b: 114200 },
    ],
    nota: "Relatório consolidado por fonte, com rendimento tributável, IRRF e situação de conferência.",
  },
};

export default function CruzamentoTool({ par = "ecd-efd-icms" }: { par?: string }) {
  const [atual, setAtual] = useState<Par>((par as Par) in pares ? (par as Par) : "ecd-efd-icms");
  const [soDivergentes, setSoDivergentes] = useState(true);
  const conf = pares[atual];

  const linhas = useMemo(
    () =>
      conf.linhas.map((l) => {
        const dif = l.a - l.b;
        return { ...l, dif, status: Math.abs(dif) < 0.01 ? "Conciliado" : "Divergente" };
      }),
    [conf],
  );
  const visiveis = soDivergentes ? linhas.filter((l) => l.status === "Divergente") : linhas;
  const totalA = linhas.reduce((s, l) => s + l.a, 0);
  const totalB = linhas.reduce((s, l) => s + l.b, 0);
  const divergentes = linhas.filter((l) => l.status === "Divergente").length;
  const totalDif = Math.abs(totalA - totalB);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e2e7f0] bg-white p-3">
        <ArrowLeftRight size={15} className="text-[#3f56c6]" />
        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5f6779]">
          Cruzamento
        </span>
        <select
          value={atual}
          onChange={(e) => setAtual(e.target.value as Par)}
          className="h-8 rounded border border-[#d5dbe6] bg-white px-2 text-[11.5px] text-[#2f3b57] outline-none focus:border-[#8fa4dc]"
        >
          {Object.entries(pares).map(([k, p]) => (
            <option key={k} value={k}>
              {p.nome}
            </option>
          ))}
        </select>
        <span className="text-[10px] text-[#8b93a5]">{versaoTexto(atual)}</span>
        <label className="ml-auto flex items-center gap-1.5 text-[10.5px] font-semibold text-[#5f6779]">
          <input
            type="checkbox"
            checked={soDivergentes}
            onChange={(e) => setSoDivergentes(e.target.checked)}
            className="size-3.5 accent-[#3f56c6]"
          />
          <Filter size={11} /> Somente divergências
        </label>
        <button
          onClick={() =>
            baixar(
              `cruzamento-${atual}.csv`,
              csv(
                ["Chave", conf.colunaA, conf.colunaB, "Diferenca", "Status"],
                linhas.map((l) => [l.chave, l.a.toFixed(2), l.b.toFixed(2), l.dif.toFixed(2), l.status]),
              ),
            )
          }
          className="inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-2.5 py-1.5 text-[10.5px] font-semibold text-white hover:bg-[#3347ab]"
        >
          <Download size={11} /> Exportar
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: `Total ${conf.fonteA}`, value: money(totalA) },
          { label: `Total ${conf.fonteB}`, value: money(totalB) },
          { label: "Diferença total", value: money(totalDif), tone: totalDif > 0.01 ? "bad" : "good" },
          { label: "Linhas divergentes", value: `${divergentes} de ${linhas.length}`, tone: divergentes ? "warn" : "good" },
        ].map((m) => (
          <div
            key={m.label}
            className={`rounded-lg border p-3 ${
              m.tone === "bad"
                ? "border-[#f0c9c7] bg-[#fdf6f5]"
                : m.tone === "good"
                  ? "border-[#cfe9cb] bg-[#f6fcf4]"
                  : m.tone === "warn"
                    ? "border-[#f0dfb8] bg-[#fffaf0]"
                    : "border-[#e2e7f0] bg-white"
            }`}
          >
            <div className="text-[9px] font-bold uppercase tracking-[0.06em] text-[#8b93a5]">{m.label}</div>
            <div
              className={`mt-1 text-[15px] font-bold ${
                m.tone === "bad" ? "text-[#c04a45]" : m.tone === "good" ? "text-[#2f8a27]" : "text-[#2f3b57]"
              }`}
            >
              {m.value}
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e7f0] bg-white">
        <div className="grid grid-cols-[minmax(160px,1fr)_140px_140px_120px_100px] bg-[#f1f4f9] px-3 py-2 text-[9.5px] font-bold uppercase tracking-[0.05em] text-[#6f7889]">
          <span>Chave</span>
          <span className="text-right">{conf.fonteA}</span>
          <span className="text-right">{conf.fonteB}</span>
          <span className="text-right">Diferença</span>
          <span className="text-center">Status</span>
        </div>
        {visiveis.map((l) => (
          <div
            key={l.chave}
            className="grid grid-cols-[minmax(160px,1fr)_140px_140px_120px_100px] items-center border-t border-[#edf0f5] px-3 py-2 text-[11px] odd:bg-white even:bg-[#fbfcfe]"
          >
            <span className="font-medium text-[#39456b]">{l.chave}</span>
            <span className="text-right tabular-nums text-[#4b5568]">{money(l.a)}</span>
            <span className="text-right tabular-nums text-[#4b5568]">{money(l.b)}</span>
            <span
              className={`text-right font-semibold tabular-nums ${
                Math.abs(l.dif) < 0.01 ? "text-[#7c8496]" : "text-[#c04a45]"
              }`}
            >
              {l.dif === 0 ? "—" : money(l.dif)}
            </span>
            <span className="text-center">
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                  l.status === "Conciliado"
                    ? "bg-[#eef9ec] text-[#3f9a36]"
                    : "bg-[#fdeeee] text-[#c04a45]"
                }`}
              >
                {l.status}
              </span>
            </span>
          </div>
        ))}
        {!visiveis.length && (
          <div className="px-4 py-10 text-center text-[11.5px] text-[#8b93a5]">
            Todas as linhas estão conciliadas.
          </div>
        )}
      </div>

      <div className="rounded-xl border border-[#e2e7f0] bg-white p-4">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#eef2fd] text-[10px] font-bold text-[#3f56c6]">
            i
          </span>
          <p className="text-[10.5px] leading-relaxed text-[#6f7889]">{conf.nota}</p>
        </div>
        <div className="mt-3 grid gap-2 text-[10px] text-[#8b93a5] sm:grid-cols-2">
          <span>
            <b className="text-[#5f6779]">Fonte A:</b> {conf.fonteA} · {conf.colunaA}
          </span>
          <span>
            <b className="text-[#5f6779]">Fonte B:</b> {conf.fonteB} · {conf.colunaB}
          </span>
        </div>
      </div>
    </div>
  );
}

function versaoTexto(par: Par) {
  if (par.startsWith("ecd")) return "Exercício 2024 · arquivos da amostra";
  if (par === "pgdas-sintegra") return "Competências 01 a 06/2025";
  if (par === "dirf-rais") return "Ano-calendário 2024";
  if (par === "dirf-ecac") return "Exercício 2025";
  return "Relatório consolidado";
}
