import { useMemo, useState } from "react";
import { Download, RefreshCw, Wand2 } from "lucide-react";
import { contasReferenciais, csv } from "../../lib/tools";
import { baixar } from "./CalcToolView";

type Conta = { id: number; conta: string; nome: string; tipo: string; ref: string };

const iniciais: Conta[] = [
  { id: 1, conta: "1.1.1.01.0001", nome: "Caixa e equivalentes", tipo: "Ativo", ref: "1.01.01.01.01" },
  { id: 2, conta: "1.1.2.01.0001", nome: "Clientes nacionais", tipo: "Ativo", ref: "1.01.02.01.01" },
  { id: 3, conta: "1.1.3.01.0001", nome: "Estoque de mercadorias", tipo: "Ativo", ref: "1.01.03.01.01" },
  { id: 4, conta: "2.1.1.01.0001", nome: "Fornecedores", tipo: "Passivo", ref: "2.01.01.01.01" },
  { id: 5, conta: "2.1.2.01.0001", nome: "ICMS a recolher", tipo: "Passivo", ref: "2.01.02.01.01" },
  { id: 6, conta: "3.1.1.01.0001", nome: "Receita de vendas", tipo: "Resultado", ref: "3.01.01.01.01" },
  { id: 7, conta: "3.1.2.01.0001", nome: "Receita de serviços", tipo: "Resultado", ref: "3.01.02.01.01" },
  { id: 8, conta: "4.1.1.01.0001", nome: "Custo das mercadorias", tipo: "Resultado", ref: "4.01.01.01.01" },
  { id: 9, conta: "4.2.1.01.0001", nome: "Despesas administrativas", tipo: "Resultado", ref: "4.02.01.01.01" },
  { id: 10, conta: "5.1.1.01.0001", nome: "Receitas financeiras", tipo: "Resultado", ref: "5.01.01.01.01" },
  { id: 11, conta: "4.3.1.01.0001", nome: "Despesas com pessoal", tipo: "Resultado", ref: "" },
  { id: 12, conta: "1.1.4.01.0001", nome: "Adiantamentos a fornecedores", tipo: "Ativo", ref: "" },
];

export default function PlanoContasTool() {
  const [contas, setContas] = useState<Conta[]>(iniciais);
  const [soPendentes, setSoPendentes] = useState(false);

  const pendentes = contas.filter((c) => !c.ref).length;
  const visiveis = useMemo(
    () => (soPendentes ? contas.filter((c) => !c.ref) : contas),
    [contas, soPendentes],
  );

  function setRef(id: number, ref: string) {
    setContas((cs) => cs.map((c) => (c.id === id ? { ...c, ref } : c)));
  }

  function autoMapear() {
    setContas((cs) =>
      cs.map((c) => {
        if (c.ref) return c;
        const nome = c.nome.toLowerCase();
        const alvo = contasReferenciais.find(
          (r) =>
            (nome.includes("pessoal") && r.descricao.toLowerCase().includes("despesas")) ||
            (nome.includes("adiantamento") && r.descricao.toLowerCase().includes("clientes")) ||
            nome.split(" ").some((p) => p.length > 4 && r.descricao.toLowerCase().includes(p)),
        );
        return alvo ? { ...c, ref: alvo.conta } : c;
      }),
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: "Contas mapeadas", value: String(contas.length - pendentes), tone: "good" },
          { label: "Contas pendentes", value: String(pendentes), tone: pendentes ? "bad" : "good" },
          { label: "Total de contas", value: String(contas.length) },
          { label: "Plano referencial", value: String(contasReferenciais.length), hint: "contas disponíveis" },
        ].map((m) => (
          <div
            key={m.label}
            className={`rounded-lg border p-3 ${
              m.tone === "bad"
                ? "border-[#f0c9c7] bg-[#fdf6f5]"
                : m.tone === "good"
                  ? "border-[#cfe9cb] bg-[#f6fcf4]"
                  : "border-[#e2e7f0] bg-white"
            }`}
          >
            <div className="text-[9px] font-bold uppercase tracking-[0.06em] text-[#8b93a5]">{m.label}</div>
            <div
              className={`mt-1 text-[16px] font-bold ${
                m.tone === "bad" ? "text-[#c04a45]" : m.tone === "good" ? "text-[#2f8a27]" : "text-[#2f3b57]"
              }`}
            >
              {m.value}
            </div>
            {m.hint && <div className="text-[9px] text-[#9aa1ad]">{m.hint}</div>}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e2e7f0] bg-white px-3 py-2.5">
        <button
          onClick={autoMapear}
          className="inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-2.5 py-1.5 text-[10.5px] font-semibold text-white hover:bg-[#3347ab]"
        >
          <Wand2 size={12} /> Mapear automaticamente
        </button>
        <button
          onClick={() => setContas(iniciais)}
          className="inline-flex items-center gap-1.5 rounded border border-[#d7dce7] px-2.5 py-1.5 text-[10.5px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
        >
          <RefreshCw size={12} /> Restaurar
        </button>
        <label className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#5f6779]">
          <input
            type="checkbox"
            checked={soPendentes}
            onChange={(e) => setSoPendentes(e.target.checked)}
            className="size-3.5 accent-[#3f56c6]"
          />
          Somente pendentes
        </label>
        <button
          onClick={() =>
            baixar(
              "plano-contas-referencial.csv",
              csv(
                ["Conta", "Descricao", "Tipo", "Conta referencial"],
                contas.map((c) => [c.conta, c.nome, c.tipo, c.ref || "PENDENTE"]),
              ),
            )
          }
          className="ml-auto inline-flex items-center gap-1.5 rounded border border-[#d7dce7] px-2.5 py-1.5 text-[10.5px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
        >
          <Download size={12} /> Exportar de-para
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e2e7f0] bg-white">
        <table className="w-full min-w-[760px] text-[11px]">
          <thead className="bg-[#f1f4f9] text-[#6f7889]">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Conta da empresa</th>
              <th className="px-3 py-2 text-left font-semibold">Descrição</th>
              <th className="px-3 py-2 text-left font-semibold">Tipo</th>
              <th className="px-3 py-2 text-left font-semibold">Conta referencial</th>
              <th className="px-3 py-2 text-center font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((c) => (
              <tr key={c.id} className="border-t border-[#edf0f5] odd:bg-white even:bg-[#fbfcfe]">
                <td className="px-3 py-1.5 font-mono text-[10px] text-[#4b5568]">{c.conta}</td>
                <td className="px-3 py-1.5 text-[#39456b]">{c.nome}</td>
                <td className="px-3 py-1.5 text-[#7c8496]">{c.tipo}</td>
                <td className="px-3 py-1.5">
                  <select
                    value={c.ref}
                    onChange={(e) => setRef(c.id, e.target.value)}
                    className={`h-7 w-full max-w-[240px] rounded border bg-white px-1.5 text-[10.5px] outline-none ${
                      c.ref ? "border-[#d5dbe6] text-[#39456b]" : "border-[#e0a9a6] text-[#c04a45]"
                    }`}
                  >
                    <option value="">— selecionar conta —</option>
                    {contasReferenciais.map((r) => (
                      <option key={r.conta} value={r.conta}>
                        {r.conta} · {r.descricao}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-1.5 text-center">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                      c.ref ? "bg-[#eef9ec] text-[#3f9a36]" : "bg-[#fdeeee] text-[#c04a45]"
                    }`}
                  >
                    {c.ref ? "Mapeada" : "Pendente"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[10px] leading-relaxed text-[#8b93a5]">
        O de-para é a base da ECD: cada conta analítica da empresa precisa de uma conta
        referencial. Contas sem correspondência bloqueiam a validação do arquivo.
      </p>
    </div>
  );
}
