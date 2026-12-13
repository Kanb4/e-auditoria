import { useMemo, useState } from "react";
import { Check, Download, FileCheck2, FilePlus2, Send } from "lucide-react";
import { brl, csv, money, num, textoRelatorio } from "../../lib/tools";
import { baixar } from "./CalcToolView";

type Tese = {
  id: string;
  nome: string;
  fundamento: string;
  regimes: string[];
  base: "icms" | "iss" | "folha" | "receita";
  taxa: number;
};

const teses: Tese[] = [
  { id: "icms", nome: "Exclusão do ICMS da base do PIS/COFINS", fundamento: "Tema 69/STF", regimes: ["real", "presumido"], base: "icms", taxa: 9.25 },
  { id: "iss", nome: "Exclusão do ISSQN da base do PIS/COFINS", fundamento: "Tema 69/STF (serviços)", regimes: ["real", "presumido"], base: "iss", taxa: 9.25 },
  { id: "cigarro", nome: "Restituição de PIS/COFINS sobre cigarros", fundamento: "Lei 10.833/2003", regimes: ["real", "presumido"], base: "receita", taxa: 2.1 },
  { id: "rct", nome: "RCT de PIS/COFINS em postos", fundamento: "Lei 9.718/1998", regimes: ["real", "presumido"], base: "receita", taxa: 5.25 },
  { id: "verbas", nome: "INSS sobre verbas indenizatórias", fundamento: "Lei 8.212/1991", regimes: ["real", "presumido", "simples"], base: "folha", taxa: 4.2 },
  { id: "teto", nome: "Créditos previdenciários acima do teto", fundamento: "Lei 8.212/1991", regimes: ["real", "presumido", "simples"], base: "folha", taxa: 2.8 },
  { id: "terceiros", nome: "Limite de 20 salários na contribuição de terceiros", fundamento: "Art. 22, §2º", regimes: ["real", "presumido"], base: "folha", taxa: 1.6 },
  { id: "subvencao", nome: "Subvenções de ICMS fora da base do IRPJ/CSLL", fundamento: "Lei 14.789/2023", regimes: ["real", "presumido"], base: "receita", taxa: 1.4 },
  { id: "revisor", nome: "Revisor de PIS/COFINS", fundamento: "Análise de créditos", regimes: ["real", "presumido"], base: "receita", taxa: 1.1 },
  { id: "simples", nome: "Créditos do Simples Nacional", fundamento: "LC 123/2006", regimes: ["simples"], base: "receita", taxa: 1.8 },
];

type Proposta = { id: number; cliente: string; tese: string; credito: number; honorario: number; status: string; data: string };

const docsChecklist = [
  "Contrato social e última alteração",
  "Procuração eletrônica / certificado digital",
  "ECD dos últimos 5 anos",
  "EFD Contribuições dos últimos 5 anos",
  "EFD ICMS/IPI dos últimos 5 anos",
  "XMLs de NF-e, CT-e e NFC-e",
  "Folha de pagamento e SEFIP",
  "Comprovantes de recolhimento (DARF/DAS)",
];

export default function ContratosTool({ modo = "diagnostico" }: { modo?: string }) {
  const [aba, setAba] = useState<"diagnostico" | "propostas" | "documentos">(
    modo === "documentos" ? "documentos" : modo === "proposta" ? "propostas" : "diagnostico",
  );
  const [regime, setRegime] = useState("real");
  const [receita, setReceita] = useState("1800000");
  const [icms, setIcms] = useState("320000");
  const [iss, setIss] = useState("24000");
  const [folha, setFolha] = useState("480000");
  const [selecionadas, setSelecionadas] = useState<string[]>(["icms"]);
  const [cliente, setCliente] = useState("INDÚSTRIA TESTE LTDA");
  const [honorarioPct, setHonorarioPct] = useState("20");
  const [propostas, setPropostas] = useState<Proposta[]>([
    { id: 1042, cliente: "ADEGA TESTE LTDA", tese: "RCT de PIS/COFINS em postos", credito: 86400, honorario: 20, status: "Em análise", data: "10/12/2026" },
    { id: 1041, cliente: "COMÉRCIO TESTE LTDA", tese: "Exclusão do ICMS da base do PIS/COFINS", credito: 214500, honorario: 18, status: "Contrato assinado", data: "02/12/2026" },
  ]);
  const [docs, setDocs] = useState<Record<string, boolean>>(
    Object.fromEntries(docsChecklist.map((d, i) => [d, i < 5])),
  );

  const aplicaveis = teses.filter((t) => t.regimes.includes(regime));
  const estimativas = useMemo(
    () =>
      aplicaveis.map((t) => {
        const base = t.base === "icms" ? num(icms) : t.base === "iss" ? num(iss) : t.base === "folha" ? num(folha) : num(receita);
        return { ...t, estimativa: base * (t.taxa / 100) };
      }),
    [aplicaveis, icms, iss, folha, receita],
  );
  const totalSelecionado = estimativas
    .filter((t) => selecionadas.includes(t.id))
    .reduce((s, t) => s + t.estimativa, 0);
  const docsOk = docsChecklist.filter((d) => docs[d]).length;

  function alternarTese(id: string) {
    setSelecionadas((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  function gerarProposta() {
    const tese = estimativas.find((t) => selecionadas.includes(t.id));
    if (!tese) return;
    const credito = totalSelecionado || tese.estimativa;
    const nova: Proposta = {
      id: Math.max(...propostas.map((p) => p.id)) + 1,
      cliente,
      tese: selecionadas.length > 1 ? `${selecionadas.length} teses selecionadas` : tese.nome,
      credito,
      honorario: num(honorarioPct),
      status: "Proposta gerada",
      data: new Date().toLocaleDateString("pt-BR"),
    };
    setPropostas((p) => [nova, ...p]);
    setAba("propostas");
  }

  function contrato(p: Proposta) {
    const honorario = p.credito * (p.honorario / 100);
    baixar(
      `contrato-${p.id}.txt`,
      textoRelatorio("CONTRATO DE PRESTAÇÃO DE SERVIÇOS — e-RECUPERADOR", [
        `Contrato nº ${p.id}`,
        `Cliente: ${p.cliente}`,
        `Objeto: ${p.tese}`,
        `Crédito estimado: ${money(p.credito)}`,
        `Honorário de êxito: ${brl(p.honorario, 0)}% = ${money(honorario)}`,
        `Status: ${p.status}`,
        "",
        "As partes ajustam a análise, a quantificação e o pedido de restituição/compensação,",
        "com pagamento do honorário somente sobre o crédito efetivamente recuperado.",
      ]),
    );
  }

  function proposta(p: Proposta) {
    const honorario = p.credito * (p.honorario / 100);
    baixar(
      `proposta-${p.id}.txt`,
      textoRelatorio("PROPOSTA COMERCIAL — RECUPERAÇÃO DE CRÉDITOS", [
        `Proposta nº ${p.id} · ${p.data}`,
        `Cliente: ${p.cliente}`,
        `Oportunidade: ${p.tese}`,
        `Crédito estimado: ${money(p.credito)}`,
        `Honorário: ${brl(p.honorario, 0)}% sobre o crédito recuperado (${money(honorario)})`,
        "Inclui diagnóstico, memória de cálculo, retificação e acompanhamento.",
      ]),
    );
  }

  const abas = [
    { id: "diagnostico", label: "Diagnóstico" },
    { id: "propostas", label: `Propostas (${propostas.length})` },
    { id: "documentos", label: `Documentos (${docsOk}/${docsChecklist.length})` },
  ] as const;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-xl border border-[#e2e7f0] bg-white p-1.5">
        {abas.map((a) => (
          <button
            key={a.id}
            onClick={() => setAba(a.id)}
            className={`rounded-lg px-3.5 py-2 text-[11px] font-semibold transition ${
              aba === a.id ? "bg-[#3f56c6] text-white" : "text-[#5f6779] hover:bg-[#f4f6fb]"
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {aba === "diagnostico" && (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-[#e2e7f0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-[#6f7889]">Regime</span>
              <select
                value={regime}
                onChange={(e) => setRegime(e.target.value)}
                className="h-8 w-full rounded border border-[#d5dbe6] bg-white px-2 text-[11px] outline-none"
              >
                <option value="real">Lucro Real</option>
                <option value="presumido">Lucro Presumido</option>
                <option value="simples">Simples Nacional</option>
              </select>
            </label>
            {(
              [
                ["Receita anual", receita, setReceita],
                ["ICMS destacado", icms, setIcms],
                ["ISSQN destacado", iss, setIss],
                ["Folha anual", folha, setFolha],
              ] as [string, string, (v: string) => void][]
            ).map(([label, valor, setter]) => (
              <label key={String(label)}>
                <span className="mb-1 block text-[10px] font-semibold text-[#6f7889]">{label}</span>
                <input
                  value={String(valor)}
                  onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                  className="h-8 w-full rounded border border-[#d5dbe6] px-2 text-[11px] outline-none"
                />
              </label>
            ))}
          </div>

          <div className="rounded-xl border border-[#e2e7f0] bg-white">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#edf0f5] px-4 py-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5b6478]">
                Teses aplicáveis ao regime
              </h3>
              <span className="rounded-full bg-[#eef2fd] px-2 py-0.5 text-[9px] font-bold uppercase text-[#3f56c6]">
                {aplicaveis.length} oportunidades
              </span>
              <div className="ml-auto text-right">
                <div className="text-[9px] font-bold uppercase text-[#8b93a5]">Potencial selecionado</div>
                <div className="text-[14px] font-bold text-[#2f8a27]">{money(totalSelecionado)}</div>
              </div>
            </div>
            <div className="divide-y divide-[#edf0f5]">
              {estimativas.map((t) => {
                const ativa = selecionadas.includes(t.id);
                return (
                  <label
                    key={t.id}
                    className={`flex cursor-pointer items-start gap-3 px-4 py-2.5 transition ${
                      ativa ? "bg-[#f5f8ff]" : "hover:bg-[#fafbfe]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={ativa}
                      onChange={() => alternarTese(t.id)}
                      className="mt-0.5 size-3.5 accent-[#3f56c6]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold text-[#39456b]">{t.nome}</div>
                      <div className="text-[9.5px] text-[#8b93a5]">{t.fundamento}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] font-bold tabular-nums text-[#2f8a27]">{money(t.estimativa)}</div>
                      <div className="text-[9px] text-[#9aa1ad]">estimativa</div>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-[#edf0f5] px-4 py-3">
              <input
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                placeholder="Cliente"
                className="h-8 min-w-[220px] flex-1 rounded border border-[#d5dbe6] px-2 text-[11px] outline-none"
              />
              <div className="flex h-8 items-center gap-1 rounded border border-[#d5dbe6] px-2">
                <span className="text-[10px] text-[#7c8496]">Honorário</span>
                <input
                  value={honorarioPct}
                  onChange={(e) => setHonorarioPct(e.target.value)}
                  className="w-10 text-right text-[11px] font-semibold outline-none"
                />
                <span className="text-[10px] text-[#7c8496]">%</span>
              </div>
              <button
                onClick={gerarProposta}
                disabled={!selecionadas.length}
                className="inline-flex items-center gap-1.5 rounded bg-[#5cc24f] px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.04em] text-white transition hover:bg-[#49a83e] disabled:opacity-50"
              >
                <FilePlus2 size={12} /> Gerar proposta
              </button>
            </div>
          </div>
        </div>
      )}

      {aba === "propostas" && (
        <div className="rounded-xl border border-[#e2e7f0] bg-white">
          <div className="flex items-center gap-2 border-b border-[#edf0f5] px-4 py-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5b6478]">
              Propostas e contratos
            </h3>
            <span className="ml-auto text-[10px] text-[#8b93a5]">Honorário de êxito sobre o crédito recuperado</span>
          </div>
          <div className="divide-y divide-[#edf0f5]">
            {propostas.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="grid size-8 place-items-center rounded-full bg-[#eef2fd] text-[10px] font-bold text-[#3f56c6]">
                  {p.id}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11.5px] font-semibold text-[#39456b]">{p.cliente}</div>
                  <div className="text-[9.5px] text-[#8b93a5]">{p.tese} · {p.data}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold text-[#2f8a27]">{money(p.credito)}</div>
                  <div className="text-[9px] text-[#9aa1ad]">
                    honorário {brl(p.honorario, 0)}% = {money(p.credito * p.honorario / 100)}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                    p.status.includes("assinado")
                      ? "bg-[#eef9ec] text-[#3f9a36]"
                      : p.status.includes("análise")
                        ? "bg-[#fff4dd] text-[#b07d15]"
                        : "bg-[#eef2fd] text-[#3f56c6]"
                  }`}
                >
                  {p.status}
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => proposta(p)}
                    className="inline-flex items-center gap-1 rounded border border-[#d7dce7] px-2 py-1 text-[9.5px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
                  >
                    <Download size={10} /> Proposta
                  </button>
                  <button
                    onClick={() => contrato(p)}
                    className="inline-flex items-center gap-1 rounded bg-[#3f56c6] px-2 py-1 text-[9.5px] font-semibold text-white hover:bg-[#3347ab]"
                  >
                    <FileCheck2 size={10} /> Contrato
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {aba === "documentos" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#e2e7f0] bg-white px-4 py-3">
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[0.06em] text-[#8b93a5]">Pasta do cliente</div>
              <div className="text-[12px] font-semibold text-[#39456b]">{cliente}</div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="h-2 w-40 overflow-hidden rounded-full bg-[#eef1f7]">
                <div
                  className="h-full rounded-full bg-[#5cc24f] transition-all"
                  style={{ width: `${(docsOk / docsChecklist.length) * 100}%` }}
                />
              </div>
              <span className="text-[10px] font-semibold text-[#5f6779]">
                {docsOk} de {docsChecklist.length}
              </span>
            </div>
            <button
              onClick={() =>
                baixar(
                  "checklist-documentos.csv",
                  csv(["Documento", "Recebido"], docsChecklist.map((d) => [d, docs[d] ? "Sim" : "Pendente"])),
                )
              }
              className="inline-flex items-center gap-1.5 rounded border border-[#d7dce7] px-2.5 py-1.5 text-[10px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
            >
              <Download size={11} /> Checklist
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {docsChecklist.map((d) => {
              const ok = !!docs[d];
              return (
                <button
                  key={d}
                  onClick={() => setDocs((s) => ({ ...s, [d]: !s[d] }))}
                  className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition ${
                    ok ? "border-[#cfe9cb] bg-[#f6fcf4]" : "border-[#e2e7f0] bg-white hover:border-[#b9c8ee]"
                  }`}
                >
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full ${
                      ok ? "bg-[#5cc24f] text-white" : "border border-[#cfd6e2] bg-white text-transparent"
                    }`}
                  >
                    <Check size={11} strokeWidth={3} />
                  </span>
                  <span className={`text-[10.5px] ${ok ? "text-[#3f8f38]" : "text-[#5f6779]"}`}>{d}</span>
                  {!ok && <span className="ml-auto text-[9px] font-bold uppercase text-[#c04a45]">Pendente</span>}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setDocs(Object.fromEntries(docsChecklist.map((d) => [d, true])))}
            className="inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-3 py-1.5 text-[10.5px] font-semibold text-white hover:bg-[#3347ab]"
          >
            <Send size={12} /> Marcar pasta como completa
          </button>
        </div>
      )}
    </div>
  );
}
