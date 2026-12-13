// ─────────────────────────────────────────────────────────────
// Motor das rotinas reconstruídas a partir dos 54 Guias Fáceis
// Cada rotina executa a tarefa mostrada no vídeo (cálculo,
// conferência, geração de arquivo), não apenas exibe o tutorial.
// ─────────────────────────────────────────────────────────────

export type FieldType =
  | "number"
  | "money"
  | "percent"
  | "text"
  | "select"
  | "date"
  | "textarea"
  | "flag";

export type Field = {
  key: string;
  label: string;
  type: FieldType;
  options?: { value: string; label: string }[];
  hint?: string;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  width?: "full" | "half";
};

export type Metric = {
  label: string;
  value: string;
  hint?: string;
  tone?: "neutral" | "good" | "bad" | "warn";
};

export type TableResult = {
  title?: string;
  columns: string[];
  data: (string | number)[][];
  total?: (string | number)[];
  align?: ("left" | "right" | "center")[];
};

export type CalcResult = {
  metrics: Metric[];
  tables?: TableResult[];
  notes?: string[];
  steps?: string[];
  downloads?: { name: string; content: string; mime?: string }[];
};

export type CalcTool = {
  id: string;
  name: string;
  product: string;
  blurb: string;
  fields: Field[];
  defaults: Record<string, string>;
  compute: (v: Record<string, string>) => CalcResult;
};

export const brl = (v: number, decimals = 2) =>
  v.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export const money = (v: number) => `R$ ${brl(v)}`;

export const pct = (v: number, decimals = 2) => `${brl(v, decimals)}%`;

export function num(value: string | number | undefined): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  const clean = String(value)
    .replace(/[^\d,.-]/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const n = Number(clean);
  return Number.isFinite(n) ? n : 0;
}

export function csv(columns: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v ?? "");
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "\uFEFF" + [columns, ...rows].map((r) => r.map(esc).join(";")).join("\r\n");
}

export function textoRelatorio(titulo: string, linhas: string[]) {
  return `${titulo}\r\n${"=".repeat(titulo.length)}\r\n\r\n${linhas.join("\r\n")}\r\n`;
}

// ── Tabelas do Simples Nacional (LC 123/2006, anexos I a V) ──
type Faixa = { ate: number; nominal: number; deducao: number };

export const anexosSimples: Record<string, { nome: string; faixas: Faixa[] }> = {
  I: {
    nome: "Anexo I — Comércio",
    faixas: [
      { ate: 180000, nominal: 4.0, deducao: 0 },
      { ate: 360000, nominal: 7.3, deducao: 5940 },
      { ate: 720000, nominal: 9.5, deducao: 13860 },
      { ate: 1800000, nominal: 10.7, deducao: 22500 },
      { ate: 3600000, nominal: 14.3, deducao: 87300 },
      { ate: 4800000, nominal: 19.0, deducao: 378000 },
    ],
  },
  II: {
    nome: "Anexo II — Indústria",
    faixas: [
      { ate: 180000, nominal: 4.5, deducao: 0 },
      { ate: 360000, nominal: 7.8, deducao: 5940 },
      { ate: 720000, nominal: 10.0, deducao: 13860 },
      { ate: 1800000, nominal: 11.2, deducao: 22500 },
      { ate: 3600000, nominal: 14.7, deducao: 85500 },
      { ate: 4800000, nominal: 30.0, deducao: 720000 },
    ],
  },
  III: {
    nome: "Anexo III — Serviços",
    faixas: [
      { ate: 180000, nominal: 6.0, deducao: 0 },
      { ate: 360000, nominal: 11.2, deducao: 9360 },
      { ate: 720000, nominal: 13.5, deducao: 17640 },
      { ate: 1800000, nominal: 16.0, deducao: 35640 },
      { ate: 3600000, nominal: 21.0, deducao: 125640 },
      { ate: 4800000, nominal: 33.0, deducao: 648000 },
    ],
  },
  IV: {
    nome: "Anexo IV — Serviços (construção, limpeza, advocacia etc.)",
    faixas: [
      { ate: 180000, nominal: 4.5, deducao: 0 },
      { ate: 360000, nominal: 9.0, deducao: 8100 },
      { ate: 720000, nominal: 10.2, deducao: 12420 },
      { ate: 1800000, nominal: 14.0, deducao: 39780 },
      { ate: 3600000, nominal: 22.0, deducao: 183780 },
      { ate: 4800000, nominal: 33.0, deducao: 828000 },
    ],
  },
  V: {
    nome: "Anexo V — Serviços (Fator R < 28%)",
    faixas: [
      { ate: 180000, nominal: 15.5, deducao: 0 },
      { ate: 360000, nominal: 18.0, deducao: 4500 },
      { ate: 720000, nominal: 19.5, deducao: 9900 },
      { ate: 1800000, nominal: 20.5, deducao: 17100 },
      { ate: 3600000, nominal: 23.0, deducao: 62100 },
      { ate: 4800000, nominal: 30.5, deducao: 540000 },
    ],
  },
};

export function faixaSimples(anexo: string, rbt12: number) {
  const tabela = anexosSimples[anexo] ?? anexosSimples.I;
  const faixa = tabela.faixas.find((f) => rbt12 <= f.ate) ?? tabela.faixas[5];
  const indice = tabela.faixas.indexOf(faixa) + 1;
  const efetiva = rbt12 > 0 ? ((rbt12 * (faixa.nominal / 100) - faixa.deducao) / rbt12) * 100 : 0;
  return { faixa, indice, efetiva: Math.max(0, efetiva), tabela };
}

export const salarioMinimo = 1518; // referência 2025
export const tetoInss = 8157.41; // referência 2025

// Tabela progressiva mensal do IRPF (2025)
export const irpfFaixas = [
  { ate: 2259.2, aliquota: 0, deducao: 0 },
  { ate: 2826.65, aliquota: 7.5, deducao: 169.44 },
  { ate: 3751.05, aliquota: 15, deducao: 381.44 },
  { ate: 4664.68, aliquota: 22.5, deducao: 662.77 },
  { ate: Infinity, aliquota: 27.5, deducao: 896.0 },
];

export function irpfMensal(base: number) {
  const f = irpfFaixas.find((x) => base <= x.ate) ?? irpfFaixas[4];
  return Math.max(0, base * (f.aliquota / 100) - f.deducao);
}

// NCMs usados nas consultas e no monitoramento de classificação
export type NcmInfo = {
  ncm: string;
  descricao: string;
  cst: string;
  cClassTrib: string;
  pis: number;
  cofins: number;
  icms: number;
  ipi: number;
  monofasico: boolean;
  reducaoIbsCbs: number;
  baseLegal: string;
};

export const ncms: NcmInfo[] = [
  { ncm: "24022000", descricao: "Cigarros que contenham tabaco", cst: "04", cClassTrib: "410001", pis: 0, cofins: 0, icms: 18, ipi: 300, monofasico: true, reducaoIbsCbs: 100, baseLegal: "LC 214/2025, Anexo I" },
  { ncm: "22030000", descricao: "Cervejas de malte", cst: "04", cClassTrib: "410002", pis: 0, cofins: 0, icms: 18, ipi: 0, monofasico: true, reducaoIbsCbs: 100, baseLegal: "LC 214/2025, Anexo I" },
  { ncm: "27101259", descricao: "Gasolina automotiva", cst: "04", cClassTrib: "410003", pis: 0, cofins: 0, icms: 18, ipi: 0, monofasico: true, reducaoIbsCbs: 100, baseLegal: "LC 214/2025, Anexo I" },
  { ncm: "30049099", descricao: "Medicamentos de uso humano", cst: "00", cClassTrib: "200001", pis: 1.65, cofins: 7.6, icms: 18, ipi: 0, monofasico: false, reducaoIbsCbs: 60, baseLegal: "LC 214/2025, art. 127" },
  { ncm: "47079000", descricao: "Papel e cartão para reciclagem", cst: "00", cClassTrib: "200002", pis: 1.65, cofins: 7.6, icms: 18, ipi: 0, monofasico: false, reducaoIbsCbs: 30, baseLegal: "LC 214/2025, art. 128" },
  { ncm: "84713012", descricao: "Notebooks e computadores portáteis", cst: "00", cClassTrib: "200003", pis: 1.65, cofins: 7.6, icms: 18, ipi: 0, monofasico: false, reducaoIbsCbs: 0, baseLegal: "LC 214/2025, Anexo IX" },
  { ncm: "10063021", descricao: "Arroz beneficiado", cst: "00", cClassTrib: "200004", pis: 1.65, cofins: 7.6, icms: 7, ipi: 0, monofasico: false, reducaoIbsCbs: 60, baseLegal: "LC 214/2025, Anexo VIII" },
  { ncm: "04012010", descricao: "Leite integral", cst: "00", cClassTrib: "200005", pis: 1.65, cofins: 7.6, icms: 7, ipi: 0, monofasico: false, reducaoIbsCbs: 100, baseLegal: "LC 214/2025, Anexo VIII" },
  { ncm: "61091000", descricao: "Camisetas de algodão", cst: "00", cClassTrib: "200006", pis: 1.65, cofins: 7.6, icms: 18, ipi: 0, monofasico: false, reducaoIbsCbs: 0, baseLegal: "LC 214/2025, Anexo IX" },
  { ncm: "94036000", descricao: "Móveis de madeira", cst: "00", cClassTrib: "200007", pis: 1.65, cofins: 7.6, icms: 18, ipi: 5, monofasico: false, reducaoIbsCbs: 0, baseLegal: "LC 214/2025, Anexo IX" },
  { ncm: "49019900", descricao: "Livros e impressos", cst: "00", cClassTrib: "200008", pis: 1.65, cofins: 7.6, icms: 18, ipi: 0, monofasico: false, reducaoIbsCbs: 100, baseLegal: "LC 214/2025, Anexo VIII" },
  { ncm: "90211010", descricao: "Próteses e órteses", cst: "00", cClassTrib: "200009", pis: 1.65, cofins: 7.6, icms: 18, ipi: 0, monofasico: false, reducaoIbsCbs: 60, baseLegal: "LC 214/2025, art. 127" },
];

// CNAEs → anexo do Simples (mapa resumido para a consulta do guia #20)
export const cnaeAnexos: { prefixo: string; cnae: string; atividade: string; anexo: string; observacao: string }[] = [
  { prefixo: "10", cnae: "10xx-x/xx", atividade: "Indústria de transformação", anexo: "II", observacao: "Industrialização por encomenda pode ir ao Anexo I." },
  { prefixo: "45", cnae: "45xx-x/xx", atividade: "Comércio de veículos e peças", anexo: "I", observacao: "Comércio varejista em regra no Anexo I." },
  { prefixo: "47", cnae: "47xx-x/xx", atividade: "Comércio varejista", anexo: "I", observacao: "Venda de mercadorias, salvo atividades específicas." },
  { prefixo: "49", cnae: "49xx-x/xx", atividade: "Transporte terrestre", anexo: "III", observacao: "Transporte municipal pode ter Anexo III ou V, conforme Fator R." },
  { prefixo: "56", cnae: "56xx-x/xx", atividade: "Alimentação e bebidas", anexo: "I", observacao: "Restaurantes e similares têm regra própria de segregação." },
  { prefixo: "62", cnae: "62xx-x/xx", atividade: "Tecnologia da informação", anexo: "V", observacao: "Com Fator R ≥ 28% migra para o Anexo III." },
  { prefixo: "69", cnae: "69xx-x/xx", atividade: "Contabilidade, advocacia e consultoria", anexo: "IV", observacao: "Advocacia e contabilidade têm Anexo IV; consultoria pode ser V/III." },
  { prefixo: "86", cnae: "86xx-x/xx", atividade: "Saúde humana", anexo: "III", observacao: "Serviços de saúde sem Fator R podem ter regra específica." },
  { prefixo: "96", cnae: "96xx-x/xx", atividade: "Beleza e estética", anexo: "III", observacao: "Anexo III, com Fator R para algumas atividades." },
  { prefixo: "41", cnae: "41xx-x/xx", atividade: "Construção civil", anexo: "IV", observacao: "Construção de imóveis e obras tem Anexo IV." },
];

// Contas do plano referencial (guia #06)
export const contasReferenciais = [
  { conta: "1.01.01.01.01", descricao: "Caixa", grupo: "Ativo Circulante", tipo: "Patrimonial" },
  { conta: "1.01.02.01.01", descricao: "Clientes — duplicatas a receber", grupo: "Ativo Circulante", tipo: "Patrimonial" },
  { conta: "1.01.03.01.01", descricao: "Estoques de mercadorias", grupo: "Ativo Circulante", tipo: "Patrimonial" },
  { conta: "2.01.01.01.01", descricao: "Fornecedores nacionais", grupo: "Passivo Circulante", tipo: "Patrimonial" },
  { conta: "2.01.02.01.01", descricao: "Obrigações fiscais — ICMS", grupo: "Passivo Circulante", tipo: "Patrimonial" },
  { conta: "3.01.01.01.01", descricao: "Receita bruta de vendas", grupo: "Resultado", tipo: "Resultado" },
  { conta: "3.01.02.01.01", descricao: "Receita de serviços", grupo: "Resultado", tipo: "Resultado" },
  { conta: "4.01.01.01.01", descricao: "Custo das mercadorias vendidas", grupo: "Resultado", tipo: "Resultado" },
  { conta: "4.02.01.01.01", descricao: "Despesas administrativas", grupo: "Resultado", tipo: "Resultado" },
  { conta: "5.01.01.01.01", descricao: "Receitas financeiras", grupo: "Resultado", tipo: "Resultado" },
];

// Planilha-resumo para as telas de conferência
export type Achado = {
  codigo: string;
  registro: string;
  severidade: "Alta" | "Média" | "Baixa";
  descricao: string;
  correcao: string;
};

export const achadosSped: Achado[] = [
  { codigo: "1430", registro: "C100/C170", severidade: "Alta", descricao: "Notas de devolução com CFOP 1202/2202 não escrituradas nos registros C100/C170/C190.", correcao: "Escriture as devoluções e retotalize os blocos C e E." },
  { codigo: "2404", registro: "1310", severidade: "Alta", descricao: "Estoque de fechamento difere do calculado (inicial + entradas − saídas).", correcao: "Recalcule o estoque e ajuste o registro 1310." },
  { codigo: "2402", registro: "1310", severidade: "Média", descricao: "VL_ICMS_ST não informado para operação de combustíveis.", correcao: "Informe o ICMS-ST destacado na nota de entrada." },
  { codigo: "2406", registro: "C190", severidade: "Média", descricao: "Totalizador C190 sem itens correspondentes no C170.", correcao: "Revise o C170 ou exclua o totalizador indevido." },
  { codigo: "1431", registro: "C170", severidade: "Baixa", descricao: "CST/IPI do item diverge do cadastro do produto.", correcao: "Alinhe o CST ao cadastro e retotalize." },
];
