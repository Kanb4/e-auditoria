import { useMemo, useState } from "react";
import { Check, Plus, Save, Users } from "lucide-react";
import { csv, faixaSimples, money, num, pct } from "../../lib/tools";
import { baixar } from "./CalcToolView";

type Cliente = { id: number; nome: string; cnpj: string; cnae: string; regime: string; status: string };

const clientesIniciais: Cliente[] = [
  { id: 1, nome: "ADEGA TESTE LTDA", cnpj: "04.***.***/0001-08", cnae: "4712-1/00", regime: "Simples Nacional", status: "Ativo" },
  { id: 2, nome: "COMÉRCIO TESTE LTDA", cnpj: "11.***.***/0001-20", cnae: "4711-3/02", regime: "Simples Nacional", status: "Ativo" },
  { id: 3, nome: "TRANSPORTES TESTE LTDA", cnpj: "23.***.***/0001-04", cnae: "4930-2/02", regime: "Simples Nacional", status: "Revisar" },
];

const regrasIniciais = [
  { id: "monofasico", nome: "Receita monofásica (PIS/COFINS)", detalhe: "Cigarro, bebidas e combustíveis", ativo: true },
  { id: "st", nome: "Receita com ICMS-ST", detalhe: "Mercadorias já tributadas na cadeia", ativo: true },
  { id: "exportacao", nome: "Receita de exportação", detalhe: "Isenção de ICMS e PIS/COFINS", ativo: true },
  { id: "isenta", nome: "Receita isenta / não tributada", detalhe: "Operações fora do campo do Simples", ativo: false },
  { id: "servicos", nome: "Serviços com Fator R", detalhe: "Migração entre Anexo III e V", ativo: true },
  { id: "credito", nome: "Crédito sobre aquisições", detalhe: "Aproveitamento de 9,25% nas compras", ativo: false },
];

export default function MultiplicadorTool({ modo = "segregacao" }: { modo?: string }) {
  const [aba, setAba] = useState<"clientes" | "regras" | "segregacao">(
    modo === "clientes" ? "clientes" : modo === "configurar" ? "regras" : "segregacao",
  );
  const [clientes, setClientes] = useState<Cliente[]>(clientesIniciais);
  const [regras, setRegras] = useState(regrasIniciais);
  const [novo, setNovo] = useState({ nome: "", cnpj: "", cnae: "", regime: "Simples Nacional" });
  const [clienteSel, setClienteSel] = useState(1);
  const [receita, setReceita] = useState("620000");
  const [rbt12, setRbt12] = useState("2400000");
  const [atividade, setAtividade] = useState("I");
  const [monofasica, setMonofasica] = useState("48000");
  const [st, setSt] = useState("36000");
  const [exportacao, setExportacao] = useState("24000");
  const [isenta, setIsenta] = useState("12000");
  const [compras, setCompras] = useState("180000");

  const anexo = atividade;
  const { faixa, indice, efetiva } = faixaSimples(anexo, num(rbt12));
  const segregada = num(monofasica) + num(st) + num(exportacao) + num(isenta);
  const tributavel = Math.max(0, num(receita) - segregada);
  const das = tributavel * (efetiva / 100);
  const credito = num(compras) * 0.0925;

  const resumo = useMemo(
    () => [
      { categoria: "Receita tributada no Simples", valor: tributavel, tratamento: `Anexo ${anexo} · ${pct(efetiva)}` },
      { categoria: "Receita monofásica", valor: num(monofasica), tratamento: "PIS/COFINS monofásico" },
      { categoria: "Receita com ICMS-ST", valor: num(st), tratamento: "ICMS já retido" },
      { categoria: "Exportação", valor: num(exportacao), tratamento: "Isenta" },
      { categoria: "Isenta / não tributada", valor: num(isenta), tratamento: "Fora da base" },
    ],
    [tributavel, anexo, efetiva, monofasica, st, exportacao, isenta],
  );

  function adicionar() {
    if (!novo.nome.trim()) return;
    setClientes((cs) => [
      ...cs,
      {
        id: Math.max(...cs.map((c) => c.id), 0) + 1,
        nome: novo.nome.toUpperCase(),
        cnpj: novo.cnpj || "00.***.***/0001-00",
        cnae: novo.cnae || "0000-0/00",
        regime: novo.regime,
        status: "Ativo",
      },
    ]);
    setNovo({ nome: "", cnpj: "", cnae: "", regime: "Simples Nacional" });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-xl border border-[#e2e7f0] bg-white p-1.5">
        {[
          { id: "clientes", label: `Clientes (${clientes.length})`, icon: Users },
          { id: "regras", label: "Regras de segregação", icon: Save },
          { id: "segregacao", label: "Segregação do mês", icon: Check },
        ].map((a) => (
          <button
            key={a.id}
            onClick={() => setAba(a.id as typeof aba)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[11px] font-semibold transition ${
              aba === a.id ? "bg-[#3f56c6] text-white" : "text-[#5f6779] hover:bg-[#f4f6fb]"
            }`}
          >
            <a.icon size={12} />
            {a.label}
          </button>
        ))}
      </div>

      {aba === "clientes" && (
        <div className="space-y-4">
          <div className="grid gap-2 rounded-xl border border-[#e2e7f0] bg-white p-4 sm:grid-cols-5">
            <input
              value={novo.nome}
              onChange={(e) => setNovo({ ...novo, nome: e.target.value })}
              placeholder="Razão social"
              className="h-8 rounded border border-[#d5dbe6] px-2 text-[11px] outline-none sm:col-span-2"
            />
            <input
              value={novo.cnpj}
              onChange={(e) => setNovo({ ...novo, cnpj: e.target.value })}
              placeholder="CNPJ"
              className="h-8 rounded border border-[#d5dbe6] px-2 text-[11px] outline-none"
            />
            <input
              value={novo.cnae}
              onChange={(e) => setNovo({ ...novo, cnae: e.target.value })}
              placeholder="CNAE"
              className="h-8 rounded border border-[#d5dbe6] px-2 text-[11px] outline-none"
            />
            <button
              onClick={adicionar}
              className="inline-flex items-center justify-center gap-1.5 rounded bg-[#3f56c6] px-3 text-[10.5px] font-semibold text-white hover:bg-[#3347ab]"
            >
              <Plus size={12} /> Cadastrar
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#e2e7f0] bg-white">
            <table className="w-full min-w-[700px] text-[11px]">
              <thead className="bg-[#f1f4f9] text-[#6f7889]">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Cliente</th>
                  <th className="px-3 py-2 text-left font-semibold">CNPJ</th>
                  <th className="px-3 py-2 text-left font-semibold">CNAE</th>
                  <th className="px-3 py-2 text-left font-semibold">Regime</th>
                  <th className="px-3 py-2 text-center font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((c) => (
                  <tr key={c.id} className="border-t border-[#edf0f5] odd:bg-white even:bg-[#fbfcfe]">
                    <td className="px-3 py-2 font-medium text-[#39456b]">{c.nome}</td>
                    <td className="px-3 py-2 text-[#7c8496]">{c.cnpj}</td>
                    <td className="px-3 py-2 text-[#7c8496]">{c.cnae}</td>
                    <td className="px-3 py-2 text-[#7c8496]">{c.regime}</td>
                    <td className="px-3 py-2 text-center">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                          c.status === "Ativo" ? "bg-[#eef9ec] text-[#3f9a36]" : "bg-[#fff4dd] text-[#b07d15]"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aba === "regras" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e2e7f0] bg-white px-4 py-3">
            <span className="text-[10px] font-bold uppercase text-[#8b93a5]">Cliente</span>
            <select
              value={clienteSel}
              onChange={(e) => setClienteSel(Number(e.target.value))}
              className="h-8 rounded border border-[#d5dbe6] bg-white px-2 text-[11px] outline-none"
            >
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
            <span className="text-[10px] text-[#8b93a5]">
              As regras valem para a competência e alimentam a segregação automática.
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {regras.map((r) => (
              <button
                key={r.id}
                onClick={() => setRegras((rs) => rs.map((x) => (x.id === r.id ? { ...x, ativo: !x.ativo } : x)))}
                className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition ${
                  r.ativo ? "border-[#cfe9cb] bg-[#f6fcf4]" : "border-[#e2e7f0] bg-white hover:border-[#b9c8ee]"
                }`}
              >
                <span
                  className={`mt-0.5 grid size-4 place-items-center rounded border ${
                    r.ativo ? "border-[#4aa83f] bg-[#5cc24f] text-white" : "border-[#b9c2d4] bg-white"
                  }`}
                >
                  {r.ativo && <Check size={10} strokeWidth={3} />}
                </span>
                <span>
                  <span className={`block text-[11px] font-semibold ${r.ativo ? "text-[#3f8f38]" : "text-[#4b5568]"}`}>
                    {r.nome}
                  </span>
                  <span className="block text-[9.5px] text-[#8b93a5]">{r.detalhe}</span>
                </span>
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              const linhas = regras.map((r) => [clientes.find((c) => c.id === clienteSel)?.nome ?? "", r.nome, r.ativo ? "Ativa" : "Inativa"]);
              baixar("regras-segregacao.csv", csv(["Cliente", "Regra", "Status"], linhas));
            }}
            className="inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-3 py-1.5 text-[10.5px] font-semibold text-white hover:bg-[#3347ab]"
          >
            <Save size={12} /> Salvar configuração
          </button>
        </div>
      )}

      {aba === "segregacao" && (
        <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="rounded-xl border border-[#e2e7f0] bg-white p-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5b6478]">
              Receita do mês
            </h3>
            <div className="mt-3 space-y-2.5">
              {(
                [
                  ["Receita total", receita, setReceita],
                  ["RBT12", rbt12, setRbt12],
                  ["Receita monofásica", monofasica, setMonofasica],
                  ["Receita com ST", st, setSt],
                  ["Exportação", exportacao, setExportacao],
                  ["Isenta / não tributada", isenta, setIsenta],
                  ["Compras com crédito", compras, setCompras],
                ] as [string, string, (v: string) => void][]
              ).map(([label, valor, setter]) => (
                <label key={String(label)} className="block">
                  <span className="mb-1 block text-[10px] font-semibold text-[#6f7889]">{label}</span>
                  <input
                    value={String(valor)}
                    onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                    className="h-8 w-full rounded border border-[#d5dbe6] px-2 text-[11px] outline-none focus:border-[#8fa4dc]"
                  />
                </label>
              ))}
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-[#6f7889]">Anexo</span>
                <select
                  value={atividade}
                  onChange={(e) => setAtividade(e.target.value)}
                  className="h-8 w-full rounded border border-[#d5dbe6] bg-white px-2 text-[11px] outline-none"
                >
                  <option value="I">Anexo I — Comércio</option>
                  <option value="II">Anexo II — Indústria</option>
                  <option value="III">Anexo III — Serviços</option>
                </select>
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: "Alíquota efetiva", value: pct(efetiva), hint: `${indice}ª faixa` },
                { label: "Base do DAS", value: money(tributavel), hint: `Até ${money(faixa.ate)}` },
                { label: "DAS estimado", value: money(das), tone: "warn" },
                { label: "Crédito nas compras", value: money(credito), tone: "good" },
              ].map((m) => (
                <div
                  key={m.label}
                  className={`rounded-lg border p-3 ${
                    m.tone === "warn"
                      ? "border-[#f0dfb8] bg-[#fffaf0]"
                      : m.tone === "good"
                        ? "border-[#cfe9cb] bg-[#f6fcf4]"
                        : "border-[#e2e7f0] bg-white"
                  }`}
                >
                  <div className="text-[9px] font-bold uppercase tracking-[0.06em] text-[#8b93a5]">{m.label}</div>
                  <div
                    className={`mt-1 text-[15px] font-bold ${
                      m.tone === "good" ? "text-[#2f8a27]" : "text-[#2f3b57]"
                    }`}
                  >
                    {m.value}
                  </div>
                  {m.hint && <div className="text-[9px] text-[#9aa1ad]">{m.hint}</div>}
                </div>
              ))}
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e2e7f0] bg-white">
              <div className="grid grid-cols-[1fr_130px_180px] bg-[#f1f4f9] px-3 py-2 text-[9.5px] font-bold uppercase tracking-[0.05em] text-[#6f7889]">
                <span>Categoria</span>
                <span className="text-right">Valor</span>
                <span className="text-right">Tratamento</span>
              </div>
              {resumo.map((r) => (
                <div
                  key={r.categoria}
                  className="grid grid-cols-[1fr_130px_180px] items-center border-t border-[#edf0f5] px-3 py-2 text-[10.5px] odd:bg-white even:bg-[#fbfcfe]"
                >
                  <span className="text-[#39456b]">{r.categoria}</span>
                  <span className="text-right tabular-nums text-[#4b5568]">{money(r.valor)}</span>
                  <span className="text-right text-[9.5px] text-[#7c8496]">{r.tratamento}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() =>
                baixar(
                  "segregacao-receitas.csv",
                  csv(["Categoria", "Valor", "Tratamento"], resumo.map((r) => [r.categoria, r.valor.toFixed(2), r.tratamento])),
                )
              }
              className="inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-3 py-1.5 text-[10.5px] font-semibold text-white hover:bg-[#3347ab]"
            >
              Exportar segregação
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
