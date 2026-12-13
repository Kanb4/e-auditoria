import { useState } from "react";
import { ChevronDown, Clock, Headphones, Plus, Send } from "lucide-react";
import { csv } from "../../lib/tools";
import { baixar } from "./CalcToolView";

type Ticket = {
  id: number;
  assunto: string;
  categoria: string;
  prioridade: "Baixa" | "Média" | "Alta";
  status: "Aberto" | "Em atendimento" | "Resolvido";
  abertura: string;
  descricao: string;
};

const iniciais: Ticket[] = [
  { id: 20261204, assunto: "Divergência no cruzamento ECD x EFD", categoria: "e-Auditor", prioridade: "Alta", status: "Em atendimento", abertura: "09/12/2026 10:12", descricao: "A conta 3.01.02.01.01 não aparece no relatório de conciliação." },
  { id: 20261187, assunto: "Como gerar o DANFE em lote", categoria: "e-Drive", prioridade: "Média", status: "Resolvido", abertura: "05/12/2026 14:40", descricao: "Preciso imprimir 120 notas de uma vez." },
  { id: 20261165, assunto: "Crédito de ICMS no Simples", categoria: "e-Recuperador", prioridade: "Baixa", status: "Aberto", abertura: "02/12/2026 09:05", descricao: "Cliente quer entender o aproveitamento nas compras." },
];

const faq = [
  { q: "Como abrir um ticket?", a: "Em qualquer produto, use o menu e-Atendimento e descreva a dúvida com o CNPJ e a competência. O ticket recebe numeração própria." },
  { q: "Qual o prazo de resposta?", a: "Atendimento de segunda a sexta, das 8h30 às 12h e das 13h às 17h30 (horário de Brasília), exceto feriados." },
  { q: "Onde acompanho meus tickets?", a: "Em Gestão de tickets você vê histórico, status e responsável. Tickets resolvidos ficam disponíveis para consulta." },
  { q: "O suporte cobre qual escopo?", a: "Dúvidas de uso, configuração e erros da plataforma. A análise fiscal do cliente é responsabilidade do escritório." },
];

export default function AtendimentoTool() {
  const [tickets, setTickets] = useState<Ticket[]>(iniciais);
  const [assunto, setAssunto] = useState("");
  const [categoria, setCategoria] = useState("e-Auditor");
  const [prioridade, setPrioridade] = useState<Ticket["prioridade"]>("Média");
  const [descricao, setDescricao] = useState("");
  const [aberto, setAberto] = useState<number | null>(0);

  function abrir() {
    if (!assunto.trim() || !descricao.trim()) return;
    const t: Ticket = {
      id: 20261205 + tickets.length,
      assunto,
      categoria,
      prioridade,
      status: "Aberto",
      abertura: new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      descricao,
    };
    setTickets((ts) => [t, ...ts]);
    setAssunto("");
    setDescricao("");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-4">
        <div className="rounded-xl border border-[#e2e7f0] bg-white p-4">
          <div className="flex items-center gap-2">
            <Headphones size={15} className="text-[#4ea35b]" />
            <h3 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5b6478]">
              Abrir ticket
            </h3>
            <span className="ml-auto inline-flex items-center gap-1 text-[9.5px] text-[#8b93a5]">
              <Clock size={11} /> SLA 1 dia útil
            </span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_140px_120px]">
            <input
              value={assunto}
              onChange={(e) => setAssunto(e.target.value)}
              placeholder="Assunto"
              className="h-8 rounded border border-[#d5dbe6] px-2 text-[11px] outline-none focus:border-[#8fa4dc]"
            />
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="h-8 rounded border border-[#d5dbe6] bg-white px-2 text-[11px] outline-none"
            >
              {["e-Auditor", "e-Drive", "e-Recuperador", "e-Consulta", "e-Capturador"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              value={prioridade}
              onChange={(e) => setPrioridade(e.target.value as Ticket["prioridade"])}
              className="h-8 rounded border border-[#d5dbe6] bg-white px-2 text-[11px] outline-none"
            >
              {["Baixa", "Média", "Alta"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            rows={3}
            placeholder="Descreva a dúvida com CNPJ, competência e o que já foi tentado."
            className="mt-2 w-full rounded border border-[#d5dbe6] px-2 py-1.5 text-[11px] outline-none focus:border-[#8fa4dc]"
          />
          <button
            onClick={abrir}
            className="mt-2 inline-flex items-center gap-1.5 rounded bg-[#4ea35b] px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.04em] text-white hover:bg-[#3f8a4b]"
          >
            <Send size={12} /> Enviar ticket
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#e2e7f0] bg-white">
          <div className="flex items-center gap-2 border-b border-[#edf0f5] px-4 py-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5b6478]">
              Meus tickets
            </h3>
            <span className="rounded-full bg-[#f1f4f9] px-2 py-0.5 text-[9px] font-bold text-[#7c8496]">
              {tickets.length}
            </span>
            <button
              onClick={() =>
                baixar(
                  "tickets.csv",
                  csv(
                    ["Numero", "Assunto", "Categoria", "Prioridade", "Status", "Abertura"],
                    tickets.map((t) => [t.id, t.assunto, t.categoria, t.prioridade, t.status, t.abertura]),
                  ),
                )
              }
              className="ml-auto rounded border border-[#d7dce7] px-2 py-1 text-[9.5px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
            >
              Exportar
            </button>
          </div>
          <div className="divide-y divide-[#edf0f5]">
            {tickets.map((t) => (
              <div key={t.id} className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[9.5px] text-[#8b93a5]">#{t.id}</span>
                  <span className="text-[11.5px] font-semibold text-[#39456b]">{t.assunto}</span>
                  <span className="rounded bg-[#f1f4f9] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#7c8496]">
                    {t.categoria}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                      t.status === "Resolvido"
                        ? "bg-[#eef9ec] text-[#3f9a36]"
                        : t.status === "Em atendimento"
                          ? "bg-[#fff4dd] text-[#b07d15]"
                          : "bg-[#eef2fd] text-[#3f56c6]"
                    }`}
                  >
                    {t.status}
                  </span>
                  <span className="ml-auto text-[9px] text-[#9aa1ad]">{t.abertura}</span>
                </div>
                <p className="mt-1 text-[10.5px] leading-snug text-[#7c8496]">{t.descricao}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#e2e7f0] bg-white p-4">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5b6478]">
          Central de ajuda
        </h3>
        <div className="mt-2 space-y-1.5">
          {faq.map((f, i) => (
            <div key={f.q} className="rounded-lg border border-[#e6eaf2]">
              <button
                onClick={() => setAberto(aberto === i ? null : i)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-[10.5px] font-semibold text-[#4b5568]"
              >
                {f.q}
                <ChevronDown
                  size={12}
                  className={`ml-auto shrink-0 text-[#9aa1ad] transition ${aberto === i ? "rotate-180" : ""}`}
                />
              </button>
              {aberto === i && (
                <p className="border-t border-[#edf0f5] px-3 py-2 text-[10px] leading-relaxed text-[#7c8496]">
                  {f.a}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-lg bg-[#f6f8fd] p-3 text-[10px] leading-relaxed text-[#6f7889]">
          <b className="text-[#4b5568]">Horário:</b> segunda a sexta, 8h30–12h e 13h–17h30
          (Brasília), exceto feriados. Tickets abertos fora do horário entram na fila do próximo
          dia útil.
        </div>
      </div>
    </div>
  );
}

export { Plus };
