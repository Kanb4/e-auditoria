import { useState } from "react";
import { Check, FolderSync, PlugZap, RefreshCw, ShieldCheck, UploadCloud } from "lucide-react";
import { baixar } from "./CalcToolView";
import { csv } from "../../lib/tools";

type Capturado = { id: number; arquivo: string; tipo: string; origem: string; quando: string; tamanho: string; status: string };

const iniciais: Capturado[] = [
  { id: 1, arquivo: "NFe_02250673350001000000000000000000000000000100.xml", tipo: "NF-e", origem: "Pasta monitorada", quando: "12/12/2026 08:02", tamanho: "18 KB", status: "Enviado" },
  { id: 2, arquivo: "EFD_ICMS_202611.txt", tipo: "EFD ICMS/IPI", origem: "SEFAZ", quando: "12/12/2026 08:05", tamanho: "2,4 MB", status: "Enviado" },
  { id: 3, arquivo: "NFS-e_3550308_20261212.xml", tipo: "NFS-e", origem: "Emissor Nacional", quando: "12/12/2026 08:11", tamanho: "9 KB", status: "Enviado" },
];

const fontes = [
  { id: "pasta", nome: "Pasta monitorada", detalhe: "Captura XML e SPED salvos no computador", icon: FolderSync },
  { id: "sefaz", nome: "SEFAZ / DF-e", detalhe: "NF-e, CT-e e NFC-e de entrada por certificado", icon: ShieldCheck },
  { id: "nfse", nome: "NFS-e nacional", detalhe: "Notas de serviço do Emissor Nacional", icon: UploadCloud },
  { id: "sieg", nome: "Cofre SIEG", detalhe: "Documentos compartilhados pelo cliente", icon: PlugZap },
];

export default function CapturadorTool({ etapa = "capturar" }: { etapa?: string }) {
  const [instalado, setInstalado] = useState(etapa === "capturar");
  const [conectado, setConectado] = useState(etapa === "capturar");
  const [pasta, setPasta] = useState("C:\\e-Auditoria\\captura");
  const [ativas, setAtivas] = useState<string[]>(["pasta", "sefaz", "nfse"]);
  const [capturados, setCapturados] = useState<Capturado[]>(iniciais);
  const [log, setLog] = useState<string[]>([
    "Capturador iniciado · pasta monitorada válida",
    "Certificado A1 carregado · validade 14/03/2027",
    "Última captura concluída com 3 arquivos",
  ]);
  const [rodando, setRodando] = useState(false);

  function capturar() {
    setRodando(true);
    window.setTimeout(() => {
      const lote = [
        { tipo: "NF-e", nome: `NFe_${Date.now()}_01.xml`, origem: "Pasta monitorada", tamanho: "17 KB" },
        { tipo: "CT-e", nome: `CTe_${Date.now()}_02.xml`, origem: "SEFAZ / DF-e", tamanho: "12 KB" },
        { tipo: "NFS-e", nome: `NFSe_${Date.now()}_03.xml`, origem: "NFS-e nacional", tamanho: "8 KB" },
      ].filter((l) => ativas.some((a) => fontes.find((f) => f.id === a)?.nome.toLowerCase().includes(l.origem.split(" ")[0].toLowerCase()) || l.origem === "Pasta monitorada"));
      setCapturados((cs) => [
        ...lote.map((l, i) => ({
          id: Date.now() + i,
          arquivo: l.nome,
          tipo: l.tipo,
          origem: l.origem,
          quando: new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }),
          tamanho: l.tamanho,
          status: "Enviado",
        })),
        ...cs,
      ]);
      setLog((l) => [`Captura manual executada · ${lote.length} arquivo(s) enviados`, ...l]);
      setRodando(false);
    }, 900);
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className={`rounded-xl border p-4 ${conectado ? "border-[#cfe9cb] bg-[#f6fcf4]" : "border-[#e2e7f0] bg-white"}`}>
            <div className="flex items-center gap-2">
              <span
                className={`grid size-8 place-items-center rounded-full ${
                  conectado ? "bg-[#5cc24f] text-white" : "bg-[#eef2fd] text-[#3f56c6]"
                }`}
              >
                {conectado ? <Check size={16} /> : <PlugZap size={16} />}
              </span>
              <div>
                <div className="text-[11.5px] font-bold text-[#39456b]">
                  {conectado ? "Capturador conectado" : "Capturador não conectado"}
                </div>
                <div className="text-[9.5px] text-[#8b93a5]">
                  {conectado ? "Certificado A1 válido · sincronização ativa" : "Conclua a instalação para capturar"}
                </div>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              <label className="block">
                <span className="mb-1 block text-[9.5px] font-semibold text-[#6f7889]">Pasta monitorada</span>
                <input
                  value={pasta}
                  onChange={(e) => setPasta(e.target.value)}
                  className="h-8 w-full rounded border border-[#d5dbe6] px-2 text-[10.5px] outline-none"
                />
              </label>
              <div className="flex gap-1.5">
                <button
                  onClick={() => {
                    setInstalado(true);
                    setConectado(true);
                    setLog((l) => ["Teste de conexão concluído · certificado e pasta OK", ...l]);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#3f56c6] px-2 py-1.5 text-[10px] font-semibold text-white hover:bg-[#3347ab]"
                >
                  <PlugZap size={11} /> {instalado ? "Testar conexão" : "Instalar e conectar"}
                </button>
                <button
                  onClick={() => {
                    setConectado(false);
                    setInstalado(false);
                    setLog((l) => ["Conexão encerrada pelo usuário", ...l]);
                  }}
                  className="rounded border border-[#d7dce7] px-2 py-1.5 text-[10px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
                >
                  Desconectar
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#e2e7f0] bg-white p-4">
            <h3 className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#5b6478]">
              Fontes de captura
            </h3>
            <div className="mt-2 space-y-1.5">
              {fontes.map((f) => {
                const ativa = ativas.includes(f.id);
                return (
                  <button
                    key={f.id}
                    onClick={() => setAtivas((a) => (a.includes(f.id) ? a.filter((x) => x !== f.id) : [...a, f.id]))}
                    className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                      ativa ? "border-[#cfe9cb] bg-[#f6fcf4]" : "border-[#e6eaf2] bg-white hover:border-[#b9c8ee]"
                    }`}
                  >
                    <f.icon size={14} className={ativa ? "text-[#3f9a36]" : "text-[#9aa1ad]"} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[10.5px] font-semibold ${ativa ? "text-[#3f8f38]" : "text-[#4b5568]"}`}>
                        {f.nome}
                      </span>
                      <span className="block truncate text-[9px] text-[#8b93a5]">{f.detalhe}</span>
                    </span>
                    <span
                      className={`grid size-4 place-items-center rounded-full ${
                        ativa ? "bg-[#5cc24f] text-white" : "border border-[#cfd6e2]"
                      }`}
                    >
                      {ativa && <Check size={10} strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: "Arquivos capturados", value: String(capturados.length) },
              { label: "Enviados ao e-Drive", value: String(capturados.filter((c) => c.status === "Enviado").length), tone: "good" },
              { label: "Fontes ativas", value: `${ativas.length}` },
              { label: "Última execução", value: "agora" },
            ].map((m) => (
              <div
                key={m.label}
                className={`rounded-lg border p-3 ${
                  m.tone === "good" ? "border-[#cfe9cb] bg-[#f6fcf4]" : "border-[#e2e7f0] bg-white"
                }`}
              >
                <div className="text-[9px] font-bold uppercase tracking-[0.06em] text-[#8b93a5]">{m.label}</div>
                <div className={`mt-1 text-[15px] font-bold ${m.tone === "good" ? "text-[#2f8a27]" : "text-[#2f3b57]"}`}>
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e2e7f0] bg-white px-3 py-2.5">
            <button
              onClick={capturar}
              disabled={!conectado || rodando}
              className="inline-flex items-center gap-1.5 rounded bg-[#5cc24f] px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.04em] text-white hover:bg-[#49a83e] disabled:opacity-50"
            >
              <RefreshCw size={12} className={rodando ? "animate-spin" : ""} />
              {rodando ? "Capturando…" : "Capturar agora"}
            </button>
            <span className="text-[9.5px] text-[#8b93a5]">
              {conectado ? "Captura do mês corrente em diante" : "Conecte o capturador para habilitar"}
            </span>
            <button
              onClick={() =>
                baixar(
                  "capturados.csv",
                  csv(
                    ["Arquivo", "Tipo", "Origem", "Quando", "Tamanho", "Status"],
                    capturados.map((c) => [c.arquivo, c.tipo, c.origem, c.quando, c.tamanho, c.status]),
                  ),
                )
              }
              className="ml-auto rounded border border-[#d7dce7] px-2 py-1 text-[9.5px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
            >
              Exportar log
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e2e7f0] bg-white">
            <table className="w-full min-w-[620px] text-[10.5px]">
              <thead className="bg-[#f1f4f9] text-[#6f7889]">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Arquivo</th>
                  <th className="px-3 py-2 text-left font-semibold">Tipo</th>
                  <th className="px-3 py-2 text-left font-semibold">Origem</th>
                  <th className="px-3 py-2 text-left font-semibold">Quando</th>
                  <th className="px-3 py-2 text-right font-semibold">Tamanho</th>
                  <th className="px-3 py-2 text-center font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {capturados.map((c) => (
                  <tr key={c.id} className="border-t border-[#edf0f5] odd:bg-white even:bg-[#fbfcfe]">
                    <td className="max-w-[240px] truncate px-3 py-1.5 font-mono text-[9px] text-[#4b5568]">{c.arquivo}</td>
                    <td className="px-3 py-1.5 text-[#39456b]">{c.tipo}</td>
                    <td className="px-3 py-1.5 text-[#7c8496]">{c.origem}</td>
                    <td className="whitespace-nowrap px-3 py-1.5 text-[#7c8496]">{c.quando}</td>
                    <td className="px-3 py-1.5 text-right text-[#7c8496]">{c.tamanho}</td>
                    <td className="px-3 py-1.5 text-center">
                      <span className="rounded-full bg-[#eef9ec] px-2 py-0.5 text-[9px] font-bold uppercase text-[#3f9a36]">
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-[#e2e7f0] bg-[#1d2748] p-3 font-mono text-[9.5px] leading-relaxed text-[#c9d4ee]">
            {log.slice(0, 6).map((l, i) => (
              <div key={i}>
                <span className="text-[#6d8be3]">›</span> {l}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
