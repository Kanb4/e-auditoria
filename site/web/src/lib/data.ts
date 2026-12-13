// ─────────────────────────────────────────────────────────────
// Dados de demonstração da plataforma e-Auditoria
// ─────────────────────────────────────────────────────────────

export type Tool = {
  key: string;
  name: string;
  short: string;
  tint: string;
  desc: string;
  to: string;
};

export const tools: Tool[] = [
  { key: "aud", name: "e-Auditor", short: "ë-Aud", tint: "#2f4bb8", desc: "Auditoria digital de SPED, ECD, ECF e XML", to: "/auditor" },
  { key: "sim", name: "e-Simulador", short: "ë-Sim", tint: "#2aa7a1", desc: "Simulações e planejamento tributário", to: "/tarefas?grupo=Calculador" },
  { key: "dri", name: "e-Drive", short: "ë-Dri", tint: "#3f56c6", desc: "Gestão de documentos fiscais", to: "/drive" },
  { key: "con", name: "e-Consulta", short: "ë-Con", tint: "#37418f", desc: "Consulta de regras e tributação", to: "/tarefas?grupo=e-Consulta" },
  { key: "rec", name: "e-Recuperador", short: "ë-Rec", tint: "#3f56c6", desc: "Recuperação de créditos tributários", to: "/recuperador" },
  { key: "mon", name: "e-Monitor", short: "ë-Mon", tint: "#2aa7a1", desc: "Monitoramento fiscal contínuo", to: "/monitoramento" },
  { key: "cap", name: "e-Capturador", short: "ë-Cap", tint: "#e08a2e", desc: "Captura automática de arquivos fiscais", to: "/tarefas?grupo=e-Capturador" },
  { key: "ate", name: "e-Atendimento", short: "ë-Ate", tint: "#4ea35b", desc: "Central de ajuda, FAQ e tickets", to: "/tarefas?grupo=e-Atendimento" },
];

export type Module = {
  number: string;
  title: string;
  tagline: string;
  summary: string;
  highlights: string[];
  category: string;
};

export const modules: Module[] = [
  {
    number: "01",
    title: "Corretor Automático do SPED",
    tagline: "Corrigir, validar e transmitir arquivos SPED",
    summary:
      "Lê o SPED como base de dados, audita o conteúdo, identifica inconsistências técnicas e fiscais e aplica correções automáticas dentro da plataforma.",
    highlights: [
      "98 análises na EFD ICMS/IPI e 22 na EFD Contribuições",
      "Correção automática com retotalização em cadeia",
      "Fábrica de Regras: a correção vira regra reutilizável",
    ],
    category: "SPED",
  },
  {
    number: "02",
    title: "Transmissão de SPED",
    tagline: "Da validação ao recibo, sem abrir o PVA",
    summary:
      "Item adicional de contrato com certificado digital A1: valida no PVA, assina, transmite e consolida relatórios na mesma plataforma.",
    highlights: [
      "Validação, assinatura e transmissão em 4 etapas",
      "Recibo disponível sem sair da plataforma",
      "Restrições e impedimentos visíveis na própria tela",
    ],
    category: "SPED",
  },
  {
    number: "03",
    title: "Conversão para Excel",
    tagline: "SPED e XML em Excel — e de volta para o arquivo texto",
    summary:
      "Converte EFD ICMS/IPI, EFD Contribuições e XML (55, 65 e 59) em planilhas, e reconverte a planilha editada em arquivo texto já nos padrões do validador.",
    highlights: [
      "Até 100 MB por conversão, vários arquivos de uma vez",
      "Conferência e correção em massa na planilha",
      "Retotaliza registros ao reconverter para .txt",
    ],
    category: "Documentos",
  },
  {
    number: "04",
    title: "Tributação na Reforma",
    tagline: "Classificação fiscal (IBS/CBS) item a item",
    summary:
      "Consulta pontual que devolve o enquadramento no IBS e na CBS a partir do NCM ou NBS, além da tributação vigente hoje para o mesmo item.",
    highlights: [
      "8 faixas de redução de IBS/CBS",
      "Alíquota efetiva estimada e base legal",
      "Comparação com PIS, COFINS, ICMS, IPI e II atuais",
    ],
    category: "Reforma",
  },
  {
    number: "05",
    title: "Consulta cClassTrib em lote",
    tagline: "Possibilidades de tributação por produto e conferência da NF-e",
    summary:
      "Recebe a lista de produtos por planilha ou pelos XMLs/EFD e devolve todas as possibilidades de enquadramento, conferindo a tributação destacada nas notas.",
    highlights: [
      "cClassTrib, CST, alíquota efetiva e base legal por produto",
      "Conferência campo a campo nos XMLs com IBS/CBS",
      "Exportação para Excel com a marca do escritório",
    ],
    category: "Reforma",
  },
  {
    number: "06",
    title: "Planejamento Tributário",
    tagline: "Comparação dos regimes na transição (2027–2033)",
    summary:
      "Projeta a carga tributária global da empresa e compara Simples Unificado, Simples Híbrido, Lucro Presumido e Lucro Real ano a ano.",
    highlights: [
      "Memória de cálculo em todas as linhas",
      "ICMS por UF com regimes especiais mapeados",
      "Sugestão de segmento a partir do CNAE",
    ],
    category: "Reforma",
  },
  {
    number: "07",
    title: "Precificação com Reforma Tributária",
    tagline: "Formação de preços com inteligência tributária",
    summary:
      "Integra o ambiente tributário à formação de preços de compra e venda, calculando custos, preços e margens e simulando o impacto da Reforma até 2033.",
    highlights: [
      "Sugere preço de venda a partir do preço de compra",
      "Compara fornecedores de UFs e perfis diferentes",
      "Consulta produtos por GTIN e exporta para Excel",
    ],
    category: "Reforma",
  },
  {
    number: "08",
    title: "Motor do Simples Nacional",
    tagline: "Automação completa da rotina de apuração",
    summary:
      "Organiza captura de documentos, classificação tributária, segregação de receitas, consolidação da base, apuração, transmissão ao PGDAS-D e emissão do DAS.",
    highlights: [
      "Elimina 21 tarefas manuais do fechamento",
      "Segregação automática por anexo, monofásico e ST",
      "Transmissão em lote no PGDAS-D e DAS automático",
    ],
    category: "Simples",
  },
  {
    number: "09",
    title: "Agente Fiscal do Motor do Simples",
    tagline: "Muito mais que uma IA: conversa, entende e executa",
    summary:
      "Agente de IA integrado ao Motor do Simples que consulta empresas, aponta pendências, orienta correções e executa operações com autorização.",
    highlights: [
      "Entende a etapa, as configurações e as pendências",
      "Executa do cadastro à transmissão do PGDAS-D",
      "Explica cálculos, Fator R e gera relatórios sob medida",
    ],
    category: "Simples",
  },
  {
    number: "10",
    title: "Auditoria Digital — e-Auditor",
    tagline: "Cruzamento de obrigações e diagnóstico fiscal",
    summary:
      "Lê EFD ICMS/IPI, EFD Contribuições, ECD, ECF, eSocial/EFD-Reinf e SINTEGRA como base de dados, aplica milhares de verificações e cruza informações entre obrigações.",
    highlights: [
      "Cruza SPED x XML e ECD x DCTF x ECF",
      "15.000 a 30.000 linhas por segundo, 100% da base",
      "Relatório interpretado por IA com proposta comercial",
    ],
    category: "Auditoria",
  },
  {
    number: "11",
    title: "Regras Fiscais — e-Consulta e Monitoramento",
    tagline: "Consulta e monitoramento contínuo da classificação fiscal",
    summary:
      "Base própria com mais de 80 milhões de produtos e 143 milhões de regras tributárias, usada na consulta e no monitoramento da carteira.",
    highlights: [
      "Consulta por GTIN, descrição, NCM e operação (CFOP/UF)",
      "Relatório de Diagnóstico e Detalhado item a item",
      "Auditoria de arquivos fiscais por GTIN",
    ],
    category: "Regras Fiscais",
  },
  {
    number: "12",
    title: "Recuperação Tributária — e-Recuperador",
    tagline: "Recuperação de créditos por auditoria eletrônica",
    summary:
      "Carrega documentos fiscais, cruza dados e aponta valores recuperáveis por pagamento indevido ou a maior em Simples, Lucro Real, Presumido e pessoa física.",
    highlights: [
      "Varre todo o período, com atualização pela SELIC",
      "Retifica a EFD Contribuições e gera relatório técnico",
      "10 teses no módulo, do monofásico ao INSS",
    ],
    category: "Recuperação",
  },
  {
    number: "13",
    title: "Captura de Documentos e Simplificação",
    tagline: "e-Capturador, e-Drive e integrações",
    summary:
      "Alimenta continuamente a base documental com captura automática de SPED, DF-e e NFS-e, integração com e-CAC e com o cofre da SIEG.",
    highlights: [
      "SPEDs capturados via certificado digital da empresa",
      "e-CAC, SEFAZ e SIEG integrados",
      "Painel único de empresas e documentos",
    ],
    category: "Documentos",
  },
  {
    number: "14",
    title: "e-Atendimento",
    tagline: "Central de suporte por ticket",
    summary:
      "Suporte por ticket integrado à conta única da plataforma, com numeração própria e acompanhamento pelo cliente e pela Diretoria de Atendimento.",
    highlights: [
      "Ticket aberto em qualquer produto da plataforma",
      "Histórico e status em Gestão de tickets",
      "Segunda a sexta, 8h30–12h e 13h–17h30",
    ],
    category: "Suporte",
  },
];

// ─────────────────────────────────────────────────────────────
// e-Drive — documentos fiscais
// ─────────────────────────────────────────────────────────────

export type Doc = {
  id: number;
  kind: "NFE" | "CTE" | "CTEOS" | "NFCE" | "CFE";
  document: string;
  manifest: string;
  cce: string;
  origin: string;
  date: string;
  value: number;
  number: string;
  cnpj: string;
  emitter: string;
  key: string;
  xml?: string;
  recipient?: string;
  destCnpj?: string;
};

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const emitters = [
  "INDÚSTRIA TESTE LTDA",
  "COMÉRCIO DE ALIMENTOS TESTE LTDA",
  "ADEGA TESTE LTDA",
  "DISTRIBUIDORA TESTE S.A.",
  "TRANSPORTES TESTE LTDA",
  "ATACADO TESTE COMÉRCIO LTDA",
];

const firstValues = [
  850.2, 5614.88, 2684.45, 1726.8, 15368.72, 10263.75, 1000.0, 8695.5, 3250.9, 5050.1,
];

function makeKey(rand: () => number, i: number) {
  const digits = `0225067335001000000000000000000000000000${String(1000 + i).padStart(4, "0")}`;
  let out = "";
  for (let p = 0; p < 44; p++) {
    const base = digits.charCodeAt(p % digits.length) - 48;
    out += String((base + Math.floor(rand() * 3)) % 10);
  }
  return out;
}

export const documents: Doc[] = (() => {
  const rand = mulberry32(20170531);
  const rows: Doc[] = [];
  for (let i = 0; i < 158; i++) {
    // junho/2017: 112 documentos (4 por dia) · maio/2017: 46 documentos
    const d =
      i < 112
        ? new Date(2017, 5, 30 - Math.floor(i / 4))
        : new Date(2017, 4, 31 - Math.floor((i - 112) / 1.5));
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const value =
      i < firstValues.length
        ? firstValues[i]
        : Math.round((400 + rand() * 14500) * 100) / 100;
    rows.push({
      id: i + 1,
      kind: "NFE",
      document: "REGULAR",
      manifest: "CIÊNCIA DA OPERAÇÃO",
      cce: "-",
      origin: "PRÓPRIA",
      date: `${dd}/${mm}/${d.getFullYear()}`,
      value,
      number: String(7865 - i),
      cnpj: "02.***.***/0001-51",
      emitter: emitters[Math.floor(rand() * emitters.length)],
      key: makeKey(rand, i),
    });
  }
  return rows;
})();

export const brl = (v: number) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ─────────────────────────────────────────────────────────────
// e-Auditor — inconsistências da EFD ICMS/IPI
// ─────────────────────────────────────────────────────────────

export type Finding = {
  id: number;
  title: string;
  registro: string;
  ocorrencias: number;
  codigo: string;
  categoria: string;
  dica: string;
};

export const findings: Finding[] = [
  {
    id: 1,
    title:
      "As notas fiscais de entrada e saída de mercadoria do período de análise não estão citadas nos registros C100, C170, C190, C500 e C590, com CFOP de devolução de compra e venda.",
    registro: "C100/C170",
    ocorrencias: 10,
    codigo: "1430",
    categoria: "Cruzamento de Dados",
    dica: "Escriture as notas fiscais de entrada e de saída com os CFOP de devolução (1202/2202 e 5202/6202) nos registros C100, C170, C190 e nos registros de transporte quando houver.",
  },
  {
    id: 2,
    title:
      "O saldo de estoque de abertura do período de análise deve ser apresentado com um único CFOP de saída por item, conforme o Registro C170.",
    registro: "C170",
    ocorrencias: 9,
    codigo: "1429",
    categoria: "Estrutura de Arquivo",
    dica: "Unifique o CFOP de saída por item no estoque de abertura. Divergências entre CFOPs para o mesmo produto geram inconsistência estrutural no registro C170.",
  },
  {
    id: 3,
    title:
      "O código CST/IPI do item de nota fiscal eletrônica (NF-e) deve ser o mesmo informado no cadastro do produto para o período.",
    registro: "C170",
    ocorrencias: 5,
    codigo: "1431",
    categoria: "Cruzamento de Dados",
    dica: "Compare o CST/IPI do item da NF-e com o cadastro do produto e corrija o campo correspondente no registro C170 antes de retotalizar o bloco.",
  },
  {
    id: 4,
    title:
      "O valor total das saídas declarado no Registro 1300 não confere com os valores de saída escriturados nos Registros 1310 e C100.",
    registro: "E110",
    ocorrencias: 1,
    codigo: "2301",
    categoria: "Tributação",
    dica: "Recalcule o total de saídas do período e ajuste o Registro 1300. O valor deve refletir a soma das saídas de mercadorias e dos serviços prestados.",
  },
  {
    id: 5,
    title:
      "O estoque no início do dia informado no Registro 1310 é inconsistente com o estoque final do dia anterior.",
    registro: "1310",
    ocorrencias: 1,
    codigo: "2201",
    categoria: "Estrutura de Arquivo",
    dica: "Verifique a sequência diária dos Registros 1310: o estoque de abertura do dia deve ser igual ao estoque de fechamento do dia anterior do mesmo item.",
  },
  {
    id: 6,
    title:
      "O campo VL_ICMS_ST (ICMS Substituição Tributária) do Registro 1310 é inconsistente em relação aos valores declarados na nota fiscal de entrada.",
    registro: "1310",
    ocorrencias: 1,
    codigo: "2402",
    categoria: "Estrutura de Arquivo",
    dica: "O ICMS-ST destacado na nota de entrada não foi informado para a operação de combustíveis. Para o mercado interno de combustíveis, o ICMS-ST deve ser escriturado no Registro 1310 com o valor destacado no documento fiscal.",
  },
  {
    id: 7,
    title:
      "O campo VL_ICMS_ST não informado no Registro 1300 impede a conferência do estoque escriturado do período.",
    registro: "E110",
    ocorrencias: 1,
    codigo: "2403",
    categoria: "Tributação",
    dica: "Informe o ICMS-ST no Registro 1300 para permitir a apuração e a conferência do estoque. Campos obrigatórios não preenchidos bloqueiam a análise de inconsistências.",
  },
  {
    id: 8,
    title:
      "O estoque de fechamento informado no Registro 1310 difere do estoque calculado a partir das entradas e saídas do período.",
    registro: "1310",
    ocorrencias: 1,
    codigo: "2404",
    categoria: "Cruzamento de Dados",
    dica: "Recalcule o estoque de fechamento: estoque inicial + entradas − saídas. Ajuste o Registro 1310 e retotalize os registros de apuração impactados.",
  },
  {
    id: 9,
    title:
      "O valor do desconto incondicional informado no item difere do desconto totalizado no documento fiscal.",
    registro: "C170",
    ocorrencias: 1,
    codigo: "2405",
    categoria: "Tributação",
    dica: "Confira os campos VL_DESC do item (C170) e do documento (C100). O desconto incondicional deve ser rateado entre os itens quando informado no total da nota.",
  },
  {
    id: 10,
    title:
      "O CFOP informado no Registro C190 não possui correspondência com nenhum item escriturado no Registro C170.",
    registro: "C190",
    ocorrencias: 1,
    codigo: "2406",
    categoria: "Estrutura de Arquivo",
    dica: "O Registro C190 é totalizador: cada combinação de CST, CFOP e alíquota deve ter itens correspondentes no C170. Revise os itens ou exclua o totalizador indevido.",
  },
];

// ─────────────────────────────────────────────────────────────
// Monitoramento Fiscal
// ─────────────────────────────────────────────────────────────

export type Company = {
  id: number;
  name: string;
  cnpj: string;
  regime: string;
  items: number;
  divergences: number;
  status: "Em dia" | "Pendente" | "Analisando";
};

export const companies: Company[] = [
  { id: 1, name: "INDÚSTRIA TESTE LTDA", cnpj: "02.***.***/0001-51", regime: "Lucro Real", items: 284, divergences: 12, status: "Pendente" },
  { id: 2, name: "ADEGA TESTE LTDA", cnpj: "04.***.***/0001-08", regime: "Simples Nacional", items: 146, divergences: 9, status: "Pendente" },
  { id: 3, name: "COMÉRCIO DE ALIMENTOS TESTE", cnpj: "11.***.***/0001-20", regime: "Lucro Presumido", items: 312, divergences: 0, status: "Em dia" },
  { id: 4, name: "DISTRIBUIDORA TESTE S.A.", cnpj: "17.***.***/0001-36", regime: "Lucro Real", items: 198, divergences: 6, status: "Pendente" },
  { id: 5, name: "TRANSPORTES TESTE LTDA", cnpj: "23.***.***/0001-04", regime: "Simples Nacional", items: 87, divergences: 2, status: "Analisando" },
  { id: 6, name: "ATACADO TESTE COMÉRCIO", cnpj: "31.***.***/0001-77", regime: "Lucro Presumido", items: 257, divergences: 8, status: "Pendente" },
];

export type NcmRow = {
  id: number;
  item: string;
  ncmEcon: string;
  ncmConsidered: string;
  cest: string;
  status: "Divergente" | "Conforme";
};

export const ncmRows: NcmRow[] = [
  { id: 1, item: "Papel e cartão para reciclagem", ncmEcon: "47079000", ncmConsidered: "47079000", cest: "—", status: "Conforme" },
  { id: 2, item: "Cigarro Black Menthol", ncmEcon: "24022000", ncmConsidered: "24022000", cest: "0100100", status: "Conforme" },
  { id: 3, item: "Cigarro Chesterfield Original", ncmEcon: "24022000", ncmConsidered: "24022000", cest: "0100100", status: "Divergente" },
  { id: 4, item: "Notebook 15\" i5", ncmEcon: "84713012", ncmConsidered: "84713012", cest: "—", status: "Conforme" },
  { id: 5, item: "Medicamento de uso humano", ncmEcon: "30049099", ncmConsidered: "30049099", cest: "0105002", status: "Divergente" },
];

// ─────────────────────────────────────────────────────────────
// Calculador — classificação de itens
// ─────────────────────────────────────────────────────────────

export type CalcItem = {
  id: number;
  code: string;
  description: string;
  ncm: string;
  ex: string;
  ean: string;
};

export const calcItems: CalcItem[] = [
  { id: 1, code: "78939912", description: "Cigarro Black Menthol", ncm: "24022000", ex: "—", ean: "7893218000473" },
  { id: 2, code: "78939913", description: "Cigarro Black Menthol (PRAZO)", ncm: "24022000", ex: "—", ean: "7893218000473" },
  { id: 3, code: "78939914", description: "Cigarro Black Menthol (VISTA)", ncm: "24022000", ex: "—", ean: "" },
  { id: 4, code: "78941827", description: "Cigarro Camel Box (VISTA)", ncm: "24022000", ex: "—", ean: "7896090252378" },
  { id: 5, code: "78941826", description: "Cigarro Chesterfield Original (PRAZO)", ncm: "24022000", ex: "—", ean: "" },
  { id: 6, code: "78941825", description: "Cigarro Chesterfield Original (VISTA)", ncm: "24022000", ex: "—", ean: "7891149100204" },
  { id: 7, code: "78937867", description: "Cigarro Chesterfield Original Blue", ncm: "24022000", ex: "—", ean: "7891149100300" },
  { id: 8, code: "78937866", description: "Cigarro Chesterfield Original Blue (PRAZO)", ncm: "24022000", ex: "—", ean: "7891149103300" },
  { id: 9, code: "78937870", description: "Cigarro Chesterfield Original Blue (VISTA)", ncm: "24022000", ex: "—", ean: "" },
  { id: 10, code: "78940000", description: "Cigarro Dunhill International", ncm: "24022000", ex: "—", ean: "7891149103301" },
];

// ─────────────────────────────────────────────────────────────
// e-Recuperador
// ─────────────────────────────────────────────────────────────

export const recupCards = [
  {
    title: "Diagnóstico de Oportunidades de Recuperação de Créditos Tributários",
    icon: "scan",
    color: "#d99a2b",
    desc: "Varredura completa do período com cálculo automático e atualização pela SELIC.",
  },
  {
    title: "Oportunidades para Empresas Optantes pelo Simples Nacional",
    icon: "simples",
    color: "#35a06b",
    desc: "PIS/COFINS por segregação incorreta de receitas, sem alterar a receita bruta.",
  },
  {
    title: "Oportunidades para Empresas Optantes pelo Lucro Real e Presumido",
    icon: "money",
    color: "#d8a516",
    desc: "Exclusão do ICMS/ST, DIFAL e ISSQN da base, INSS sobre verbas e mais 6 teses.",
  },
  {
    title: "Gerenciador de Propostas e Contratos",
    icon: "contract",
    color: "#3f6fd8",
    desc: "Contratos e propostas do e-Recuperador em um só lugar, com histórico do cliente.",
  },
  {
    title: "e-Multiplicador",
    icon: "network",
    color: "#d1483f",
    desc: "Segregação de receitas e gestão de clientes para escritórios contábeis.",
  },
];
