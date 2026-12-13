import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Download,
  FileText,
  Upload,
  X,
} from "lucide-react";
import { achadosSped, csv, money, textoRelatorio, type Achado } from "../../lib/tools";
import { analisarSped, type AnaliseSped } from "../../lib/sped";
import { baixar } from "./CalcToolView";

type Modo = "inconsistencias" | "y600" | "s1000" | "lmc" | "efd";

const config: Record<
  Modo,
  { titulo: string; descricao: string; achados: Achado[]; extra?: { colunas: string[]; dados: (string | number)[][] } }
> = {
  inconsistencias: {
    titulo: "Análise das inconsistências da EFD",
    descricao:
      "Lê o arquivo SPED, distribui os registros por bloco e executa as verificações estruturais e fiscais.",
    achados: achadosSped,
  },
  y600: {
    titulo: "Conferência do registro Y600 da ECF",
    descricao:
      "Compara o Y600 com o Y570 e com a ECD, conferindo saldo, período e conta referencial.",
    achados: [
      { codigo: "Y600-01", registro: "Y600", severidade: "Alta", descricao: "Saldo final do Y600 difere do saldo do Y570 em R$ 48.320,15.", correcao: "Reconcilie o saldo e retifique a ECF." },
      { codigo: "Y600-02", registro: "Y600", severidade: "Média", descricao: "Conta referencial 3.01.01.01.01 sem correspondência no plano da ECD.", correcao: "Ajuste o de-para do plano de contas." },
      { codigo: "Y600-03", registro: "Y570", severidade: "Baixa", descricao: "Período de apuração do Y570 difere do informado no Y600.", correcao: "Alinhe as datas de início e fim." },
    ],
    extra: {
      colunas: ["Conta", "Saldo Y600", "Saldo Y570", "Diferença"],
      dados: [
        ["3.01.01.01.01", money(482300.15), money(433980.0), money(48320.15)],
        ["3.01.02.01.01", money(120450.0), money(120450.0), money(0)],
        ["4.01.01.01.01", money(310200.0), money(317700.0), money(7500)],
      ],
    },
  },
  s1000: {
    titulo: "Auditoria do evento S-1000",
    descricao:
      "Confere o cadastro do empregador no eSocial contra a base da empresa e as regras de contribuição.",
    achados: [
      { codigo: "S1000-01", registro: "S-1000", severidade: "Alta", descricao: "CNPJ do evento difere do CNPJ da empresa no cadastro.", correcao: "Retifique o S-1000 com o CNPJ correto." },
      { codigo: "S1000-02", registro: "S-1000", severidade: "Média", descricao: "Classificação tributária 05 informada, mas a empresa é do Lucro Real.", correcao: "Altere a classificação para 01/02 e reenvie." },
      { codigo: "S1000-03", registro: "S-1000", severidade: "Baixa", descricao: "Alíquota de terceiros não informada no evento.", correcao: "Preencha a alíquota conforme a atividade." },
    ],
    extra: {
      colunas: ["Campo", "Valor no evento", "Valor esperado", "Situação"],
      dados: [
        ["CNPJ", "02.***.***/0001-51", "02.***.***/0001-51", "Conforme"],
        ["Classificação tributária", "05", "01", "Divergente"],
        ["Alíquota CPP", "20,00%", "20,00%", "Conforme"],
        ["Alíquota terceiros", "—", "5,80%", "Divergente"],
      ],
    },
  },
  lmc: {
    titulo: "Auditoria do LMC — postos de combustíveis",
    descricao:
      "Confronta volumes do Livro de Movimentação de Combustíveis com as notas e valida o ICMS-ST.",
    achados: [
      { codigo: "LMC-01", registro: "LMC", severidade: "Alta", descricao: "Volume de gasolina no LMC excede em 1.240 litros as entradas das notas.", correcao: "Ajuste o estoque e escriture a diferença." },
      { codigo: "LMC-02", registro: "LMC", severidade: "Média", descricao: "ICMS-ST destacado não confere com o valor da nota de entrada.", correcao: "Recalcule o ST pela alíquota vigente." },
      { codigo: "LMC-03", registro: "1310", severidade: "Baixa", descricao: "Estoque de fechamento do dia difere do estoque de abertura do dia seguinte.", correcao: "Corrija a sequência diária do 1310." },
    ],
    extra: {
      colunas: ["Produto", "Entradas (L)", "Saídas (L)", "Estoque LMC", "Divergência"],
      dados: [
        ["Gasolina comum", "42.300", "41.980", "1.240", "1.240"],
        ["Etanol hidratado", "28.400", "28.310", "690", "80"],
        ["Diesel S10", "35.600", "35.720", "480", "-120"],
      ],
    },
  },
  efd: {
    titulo: "Conferência da EFD Contribuições",
    descricao:
      "Lê os blocos M, confere M100 x M200 x M500 e valida a apuração de PIS/COFINS.",
    achados: [
      { codigo: "M-01", registro: "M200", severidade: "Alta", descricao: "Base do M200 difere da receita do M100 em R$ 12.400,00.", correcao: "Reconcilie a base e retotalize o bloco M." },
      { codigo: "M-02", registro: "M500", severidade: "Média", descricao: "Crédito de ICMS na base não informado no M500.", correcao: "Informe o crédito e ajuste a apuração." },
      { codigo: "M-03", registro: "M100", severidade: "Baixa", descricao: "Receita de exportação sem segregação no M100.", correcao: "Separe a receita e retifique." },
    ],
    extra: {
      colunas: ["Registro", "Declarado", "Conferido", "Diferença"],
      dados: [
        ["M100 — receita", money(850000), money(837600), money(12400)],
        ["M200 — base", money(850000), money(837600), money(12400)],
        ["M500 — crédito", money(0), money(15300), money(15300)],
      ],
    },
  },
};

export default function SpedTool({ modo = "inconsistencias" }: { modo?: string }) {
  const conf = config[(modo as Modo) in config ? (modo as Modo) : "inconsistencias"];
  const [upload, setUpload] = useState<{ nome: string; analise: AnaliseSped } | null>(null);
  const [erro, setErro] = useState("");
  const [arrastando, setArrastando] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function ler(file: File | undefined) {
    if (!file) return;
    setErro("");
    try {
      const texto = await file.text();
      const analise = analisarSped(texto);
      if (!analise.linhas || !Object.keys(analise.registros).length) {
        setErro("O arquivo não parece ser um SPED em formato texto (registros entre pipes).");
        return;
      }
      setUpload({ nome: file.name, analise });
    } catch {
      setErro("Não foi possível ler o arquivo. Verifique se ele é um .txt do SPED.");
    }
  }

  const analise = upload?.analise;
  const achados = analise ? analise.achados : conf.achados;
  const totalOcorrencias = analise
    ? analise.ocorrencias
    : conf.achados.reduce(
        (s, a) => s + (a.severidade === "Alta" ? 3 : a.severidade === "Média" ? 2 : 1),
        0,
      );

  const distribuicao = useMemo(() => {
    if (analise) {
      const lista = Object.entries(analise.registros).sort((a, b) => b[1] - a[1]);
      return lista.slice(0, 12) as [string, number][];
    }
    return [
      ["C100", 248],
      ["C170", 1240],
      ["C190", 486],
      ["E110", 1],
      ["M100", 1],
      ["M200", 1],
      ["M500", 3],
      ["9999", 1],
    ] as [string, number][];
  }, [analise]);

  const relatorio = textoRelatorio(conf.titulo, [
    `Fonte: ${upload?.nome ?? "amostra de demonstração"}`,
    analise?.empresa ? `Empresa: ${analise.empresa}` : "",
    analise?.cnpj ? `CNPJ: ${analise.cnpj}` : "",
    analise?.inicio ? `Período: ${analise.inicio} a ${analise.fim ?? "—"}` : "",
    `Linhas: ${analise?.linhas ?? 1980}`,
    `Notas no C100: ${analise?.notas ?? "—"}`,
    `Valor total escriturado: ${analise ? money(analise.valorTotal) : "—"}`,
    "",
    ...achados.map(
      (a) =>
        `[${a.severidade}] ${a.codigo} (${a.registro}) ${a.descricao} → ${a.correcao}`,
    ),
  ].filter(Boolean));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setArrastando(true);
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={(e) => {
            e.preventDefault();
            setArrastando(false);
            void ler(e.dataTransfer.files?.[0]);
          }}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-8 text-center transition ${
            arrastando ? "border-[#3f56c6] bg-[#f1f5ff]" : "border-[#d7dce7] bg-white"
          }`}
        >
          <span className="grid size-12 place-items-center rounded-full bg-[#eef2fd] text-[#3f56c6]">
            <FileText size={22} />
          </span>
          <p className="mt-3 max-w-[260px] truncate text-[12px] font-semibold text-[#4b5568]">
            {upload ? upload.nome : "Arraste o arquivo SPED"}
          </p>
          <p className="mt-1 text-[10.5px] leading-snug text-[#8b93a5]">
            .txt da EFD ICMS/IPI, EFD Contribuições, ECD ou ECF · ou use a amostra
          </p>
          <button
            onClick={() => input.current?.click()}
            className="mt-4 inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-3.5 py-2 text-[11.5px] font-semibold text-white transition hover:bg-[#3347ab]"
          >
            <Upload size={13} />
            Selecionar arquivo
          </button>
          <input
            ref={input}
            type="file"
            accept=".txt,.sped,.ecd,.ecf,text/plain"
            className="hidden"
            onChange={(e) => void ler(e.target.files?.[0])}
          />
          {upload && (
            <button
              onClick={() => setUpload(null)}
              className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#c9403c]"
            >
              <X size={12} /> Remover e usar amostra
            </button>
          )}
          {erro && <p className="mt-3 text-[10.5px] font-semibold text-[#c9403c]">{erro}</p>}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: "Linhas lidas", value: String(analise?.linhas ?? 1980) },
            {
              label: "Registros",
              value: String(analise ? Object.keys(analise.registros).length : 8),
            },
            {
              label: "Blocos",
              value: analise ? analise.blocos.join(" ") || "—" : "0 C E M 9",
            },
            { label: "Achados", value: String(achados.length), tone: "bad" },
          ].map((m) => (
            <div
              key={m.label}
              className={`rounded-lg border p-3 ${
                m.tone === "bad" ? "border-[#f0c9c7] bg-[#fdf6f5]" : "border-[#e2e7f0] bg-white"
              }`}
            >
              <div className="text-[9px] font-bold uppercase tracking-[0.06em] text-[#8b93a5]">
                {m.label}
              </div>
              <div
                className={`mt-1 text-[16px] font-bold ${
                  m.tone === "bad" ? "text-[#c04a45]" : "text-[#2f3b57]"
                }`}
              >
                {m.value}
              </div>
            </div>
          ))}
          <div className="col-span-2 rounded-lg border border-[#e2e7f0] bg-white p-3 sm:col-span-4">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#8b93a5]">
                {conf.descricao}
              </span>
              <span className="shrink-0 rounded-full bg-[#eef2fd] px-2 py-0.5 text-[9px] font-bold uppercase text-[#3f56c6]">
                {analise ? "Arquivo real" : "Amostra"}
              </span>
            </div>
            <div className="mt-1 text-[10.5px] text-[#7c8496]">
              {totalOcorrencias} ocorrência(s) ponderada(s) · relatório pronto para download
            </div>
            {analise && (analise.empresa || analise.cnpj || analise.notas > 0) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#edf0f5] pt-2 text-[10.5px] text-[#5f6779]">
                {analise.empresa && (
                  <span className="inline-flex items-center gap-1">
                    <Building2 size={11} className="text-[#8b93a5]" /> {analise.empresa}
                  </span>
                )}
                {analise.cnpj && <span>CNPJ {analise.cnpj}</span>}
                {analise.inicio && (
                  <span>
                    {analise.inicio} a {analise.fim ?? "—"}
                  </span>
                )}
                <span>{analise.notas} nota(s) no C100</span>
                <span>{money(analise.valorTotal)} escriturados</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-xl border border-[#e2e7f0] bg-white p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5b6478]">
              Achados da análise
            </h3>
            <span className="text-[10px] text-[#8b93a5]">
              {analise ? "gerados a partir do arquivo enviado" : "amostra de demonstração"}
            </span>
          </div>
          {achados.length === 0 ? (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#cfe6cd] bg-[#f5fbf4] p-3 text-[11px] text-[#3f7a3a]">
              <CheckCircle2 size={14} /> Nenhuma inconsistência estrutural encontrada nas
              verificações executadas.
            </div>
          ) : (
            <div className="mt-2 space-y-2">
              {achados.map((a) => (
                <div
                  key={a.codigo + a.descricao}
                  className={`rounded-lg border p-3 ${
                    a.severidade === "Alta"
                      ? "border-[#f0c9c7] bg-[#fdf8f7]"
                      : a.severidade === "Média"
                        ? "border-[#f0dfb8] bg-[#fffbf3]"
                        : "border-[#e2e7f0] bg-[#fafbfe]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {a.severidade === "Alta" ? (
                      <AlertTriangle size={13} className="text-[#c04a45]" />
                    ) : (
                      <CheckCircle2 size={13} className="text-[#c49a2e]" />
                    )}
                    <span className="text-[10px] font-bold text-[#5f6779]">{a.codigo}</span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-semibold text-[#7c8496] ring-1 ring-black/5">
                      {a.registro}
                    </span>
                    <span className="ml-auto text-[9px] font-bold uppercase text-[#8b93a5]">
                      {a.severidade}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-[#4b5568]">{a.descricao}</p>
                  <p className="mt-1 text-[10px] leading-snug text-[#7c8496]">
                    <span className="font-semibold">Correção:</span> {a.correcao}
                  </p>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => baixar("relatorio-auditoria.txt", relatorio)}
            className="mt-3 inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#3347ab]"
          >
            <Download size={12} /> Baixar relatório
          </button>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-[#e2e7f0] bg-white p-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5b6478]">
              Registros por tipo
            </h3>
            <div className="mt-2 space-y-1.5">
              {distribuicao.map(([reg, qtd]) => {
                const max = distribuicao[0][1] || 1;
                return (
                  <div key={reg} className="flex items-center gap-2">
                    <span className="w-10 font-mono text-[10px] font-semibold text-[#5f6779]">
                      {reg}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eef1f7]">
                      <div
                        className="h-full rounded-full bg-[#5d89e8]"
                        style={{ width: `${Math.max(6, (qtd / max) * 100)}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-[10px] tabular-nums text-[#7c8496]">
                      {qtd}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          {conf.extra && !analise && (
            <div className="rounded-xl border border-[#e2e7f0] bg-white p-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5b6478]">
                Conferência
              </h3>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-[10.5px]">
                  <thead className="text-[#8b93a5]">
                    <tr>
                      {conf.extra.colunas.map((c) => (
                        <th key={c} className="px-1.5 py-1 text-left font-semibold">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {conf.extra.dados.map((r, i) => (
                      <tr key={i} className="border-t border-[#edf0f5]">
                        {r.map((c, ci) => (
                          <td key={ci} className="px-1.5 py-1 text-[#4b5568]">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[#e2e7f0] bg-white p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5b6478]">
            Exportar achados
          </h3>
          <button
            onClick={() =>
              baixar(
                "achados.csv",
                csv(
                  ["Codigo", "Registro", "Severidade", "Descricao", "Correcao"],
                  achados.map((a) => [a.codigo, a.registro, a.severidade, a.descricao, a.correcao]),
                ),
              )
            }
            className="inline-flex items-center gap-1.5 rounded border border-[#d7dce7] px-2.5 py-1 text-[10.5px] font-semibold text-[#5f6779] hover:bg-[#f7f9fd]"
          >
            <Download size={11} /> CSV
          </button>
        </div>
        {analise && (
          <p className="mt-1 text-[10px] text-[#8b93a5]">
            Arquivo analisado: {upload?.nome} · {analise.linhas} linha(s) · {analise.blocos.length}{" "}
            bloco(s)
          </p>
        )}
      </div>
    </div>
  );
}
