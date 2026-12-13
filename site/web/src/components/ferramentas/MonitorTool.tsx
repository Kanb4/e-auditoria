import { useState } from "react";
import { AlertCircle, Bell, Check, Download, RefreshCw, Search } from "lucide-react";
import { csv } from "../../lib/tools";
import { baixar } from "./CalcToolView";

type Evento = {
  id: number;
  empresa: string;
  tipo: string;
  detalhe: string;
  quando: string;
  critico: boolean;
  novo: boolean;
};

const iniciais: Evento[] = [
  { id: 1, empresa: "INDÚSTRIA TESTE LTDA", tipo: "Caixa postal", detalhe: "Nova intimação da RFB disponível.", quando: "12/12/2026 08:14", critico: true, novo: true },
  { id: 2, empresa: "ADEGA TESTE LTDA", tipo: "Situação fiscal", detalhe: "Pendência de DCTFWeb 11/2026 identificada.", quando: "12/12/2026 07:52", critico: true, novo: true },
  { id: 3, empresa: "COMÉRCIO TESTE LTDA", tipo: "Parcelamento", detalhe: "Parcela 08/12 vence em 5 dias.", quando: "11/12/2026 18:20", critico: false, novo: false },
  { id: 4, empresa: "DISTRIBUIDORA TESTE S.A.", tipo: "Processo digital", detalhe: "Movimentação no processo 10023.456/2026.", quando: "11/12/2026 15:03", critico: false, novo: false },
  { id: 5, empresa: "TRANSPORTES TESTE LTDA", tipo: "Caixa postal", detalhe: "Mensagem lida e arquivada.", quando: "10/12/2026 09:41", critico: false, novo: false },
];

const fila = [
  { empresa: "INDÚSTRIA TESTE LTDA", tipo: "Caixa postal", detalhe: "Novo comunicado sobre a ECF 2024.", critico: false },
  { empresa: "ATACADO TESTE COMÉRCIO", tipo: "Situação fiscal", detalhe: "Divergência de PIS/COFINS na malha fina.", critico: true },
  { empresa: "ADEGA TESTE LTDA", tipo: "Parcelamento", detalhe: "Parcela do Simples paga com atraso.", critico: false },
  { empresa: "DISTRIBUIDORA TESTE S.A.", tipo: "Caixa postal", detalhe: "Intimação para regularizar a EFD Contribuições.", critico: true },
];

export default function MonitorTool() {
  const [eventos, setEventos] = useState<Evento[]>(iniciais);
  const [busca, setBusca] = useState("");
  const [filaIndex, setFilaIndex] = useState(0);
  const [verificando, setVerificando] = useState(false);

  const visiveis = eventos.filter(
    (e) =>
      e.empresa.toLowerCase().includes(busca.toLowerCase()) ||
      e.tipo.toLowerCase().includes(busca.toLowerCase()) ||
      e.detalhe.toLowerCase().includes(busca.toLowerCase()),
  );
  const novos = eventos.filter((e) => e.novo).length;
  const criticos = eventos.filter((e) => e.critico).length;

  function verificar() {
    setVerificando(true);
    window.setTimeout(() => {
      const item = fila[filaIndex % fila.length];
      setEventos((es) => [
        {
          id: Date.now(),
          empresa: item.empresa,
          tipo: item.tipo,
          detalhe: item.detalhe,
          quando: new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }),
          critico: item.critico,
          novo: true,
        },
        ...es,
      ]);
      setFilaIndex((i) => i + 1);
      setVerificando(false);
    }, 900);
  }

  function marcarTodos() {
    setEventos((es) => es.map((e) => ({ ...e, novo: false })));
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: "Empresas monitoradas", value: "6" },
          { label: "Eventos novos", value: String(novos), tone: novos ? "warn" : "good" },
          { label: "Alertas críticos", value: String(criticos), tone: criticos ? "bad" : "good" },
          { label: "Última verificação", value: "agora", hint: "e-CAC + SEFAZ" },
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
          onClick={verificar}
          disabled={verificando}
          className="inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-3 py-1.5 text-[10.5px] font-semibold text-white transition hover:bg-[#3347ab] disabled:opacity-60"
        >
          <RefreshCw size={12} className={verificando ? "animate-spin" : ""} />
          {verificando ? "Verificando e-CAC…" : "Verificar agora"}
        </button>
        <button
          onClick={marcarTodos}
          className="inline-flex items-center gap-1.5 rounded border border-[#d7dce7] px-2.5 py-1.5 text-[10.5px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
        >
          <Check size={12} /> Marcar como lidos
        </button>
        <div className="relative ml-auto">
          <Search size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-[#9aa1ad]" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar empresa ou evento"
            className="h-8 w-[210px] rounded border border-[#d5dbe6] pl-7 pr-2 text-[11px] outline-none focus:border-[#8fa4dc]"
          />
        </div>
        <button
          onClick={() =>
            baixar(
              "eventos-monitoramento.csv",
              csv(
                ["Empresa", "Tipo", "Detalhe", "Quando", "Critico"],
                eventos.map((e) => [e.empresa, e.tipo, e.detalhe, e.quando, e.critico ? "Sim" : "Nao"]),
              ),
            )
          }
          className="inline-flex items-center gap-1.5 rounded border border-[#d7dce7] px-2.5 py-1.5 text-[10.5px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
        >
          <Download size={12} /> CSV
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e7f0] bg-white">
        {visiveis.map((e) => (
          <div
            key={e.id}
            className={`flex items-start gap-3 border-b border-[#edf0f5] px-4 py-3 transition hover:bg-[#fafbfe] ${
              e.critico ? "border-l-2 border-l-[#d9534f]" : e.novo ? "border-l-2 border-l-[#e0a72e]" : "border-l-2 border-l-transparent"
            }`}
          >
            <span
              className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${
                e.critico ? "bg-[#fdeeee] text-[#c04a45]" : "bg-[#eef2fd] text-[#3f56c6]"
              }`}
            >
              {e.critico ? <AlertCircle size={14} /> : <Bell size={14} />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11.5px] font-semibold text-[#39456b]">{e.empresa}</span>
                <span className="rounded bg-[#f1f4f9] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#7c8496]">
                  {e.tipo}
                </span>
                {e.novo && (
                  <span className="rounded-full bg-[#fff4dd] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#b07d15]">
                    Novo
                  </span>
                )}
                <span className="ml-auto text-[9.5px] text-[#9aa1ad]">{e.quando}</span>
              </div>
              <p className="mt-0.5 text-[10.5px] leading-snug text-[#6f7889]">{e.detalhe}</p>
            </div>
          </div>
        ))}
        {!visiveis.length && (
          <div className="px-4 py-12 text-center text-[11.5px] text-[#8b93a5]">Nenhum evento encontrado.</div>
        )}
      </div>

      <p className="text-[10px] leading-relaxed text-[#8b93a5]">
        A verificação consulta caixa postal, situação fiscal, DCTFWeb e parcelamentos. Cada
        alteração gera um evento com data, empresa e criticidade.
      </p>
    </div>
  );
}
