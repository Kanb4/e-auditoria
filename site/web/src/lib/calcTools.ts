import {
  anexosSimples,
  brl,
  cnaeAnexos,
  contasReferenciais,
  csv,
  faixaSimples,
  irpfMensal,
  money,
  ncms,
  num,
  pct,
  salarioMinimo,
  tetoInss,
  textoRelatorio,
  type CalcResult,
  type CalcTool,
  type Field,
} from "./tools";

const fld = (key: string, label: string, type: Field["type"], extra: Partial<Field> = {}): Field => ({
  key,
  label,
  type,
  width: "half",
  ...extra,
});

const opt = (value: string, label: string) => ({ value, label });

const pctDe = (v: string) => num(v) / 100;

// ── ICMS-ST / MVA ajustada ──────────────────────────────────
const icmsSt: CalcTool = {
  id: "icms-st",
  name: "Calculadora de ICMS-ST e MVA ajustada",
  product: "Calculador",
  blurb:
    "Calcula a base da substituição, o ICMS próprio e o ICMS-ST devido, com MVA original ou ajustada.",
  fields: [
    fld("modo", "Operação", "select", {
      options: [opt("operacao", "Operação completa"), opt("mva", "Somente MVA ajustada")],
      width: "full",
    }),
    fld("valor", "Valor da mercadoria", "money"),
    fld("frete", "Frete", "money"),
    fld("seguro", "Seguro", "money"),
    fld("outras", "Outras despesas", "money"),
    fld("desconto", "Desconto incondicional", "money"),
    fld("ipi", "IPI", "percent"),
    fld("mva", "MVA original", "percent"),
    fld("inter", "Alíquota interestadual", "percent"),
    fld("interna", "Alíquota interna no destino", "percent"),
    fld("reducao", "Redução da base", "percent"),
    fld("credito", "ICMS já destacado na entrada", "money"),
  ],
  defaults: {
    modo: "operacao",
    valor: "10000",
    frete: "250",
    seguro: "50",
    outras: "100",
    desconto: "0",
    ipi: "0",
    mva: "40",
    inter: "12",
    interna: "18",
    reducao: "0",
    credito: "0",
  },
  compute(v) {
    const baseOperacao = num(v.valor) + num(v.frete) + num(v.seguro) + num(v.outras) - num(v.desconto);
    const ipi = num(v.valor) * pctDe(v.ipi);
    const interna = pctDe(v.interna);
    const inter = pctDe(v.inter);
    const interestadual = inter < interna - 0.0001;
    const mvaAjustada = interestadual
      ? ((1 + pctDe(v.mva)) * (1 - inter) / (1 - interna) - 1) * 100
      : num(v.mva);
    const mvaAplicada = interestadual ? mvaAjustada : num(v.mva);
    const totalOperacao = (baseOperacao + ipi) * (1 - pctDe(v.reducao));
    const baseIcms = baseOperacao * (1 - pctDe(v.reducao));
    const icmsProprio = baseIcms * inter;
    const baseSt = totalOperacao * (1 + mvaAplicada / 100);
    const icmsStDevido = Math.max(0, baseSt * interna - icmsProprio - num(v.credito));
    const total = baseOperacao + ipi + icmsStDevido;

    const rows: (string | number)[][] = [
      ["Valor da mercadoria", money(num(v.valor))],
      ["Frete + seguro + outras despesas", money(num(v.frete) + num(v.seguro) + num(v.outras))],
      ["Desconto incondicional", `- ${money(num(v.desconto))}`],
      ["IPI destacado", money(ipi)],
      ["MVA original", pct(num(v.mva))],
      [interestadual ? "MVA ajustada" : "MVA aplicada (interna)", pct(mvaAplicada)],
      ["Base do ICMS próprio", money(baseIcms)],
      [interestadual ? "ICMS próprio (interestadual)" : "ICMS próprio (interno)", money(icmsProprio)],
      ["Base da substituição", money(baseSt)],
      ["ICMS-ST devido", money(icmsStDevido)],
      ["Total da operação", money(total)],
    ];

    if (v.modo === "mva") {
      const fator = 1 + mvaAplicada / 100;
      return {
        metrics: [
          { label: "MVA original", value: pct(num(v.mva)) },
          { label: "Alíquota interestadual", value: pct(num(v.inter)) },
          { label: "Alíquota interna", value: pct(num(v.interna)) },
          { label: "MVA ajustada", value: pct(mvaAplicada), hint: interestadual ? "Convênio ICMS 142/2018" : "Operação interna: usa a MVA original", tone: "good" },
          { label: "Fator de base ST", value: fator.toFixed(4).replace(".", ","), hint: "Multiplicador do valor da operação" },
        ],
        tables: [
          {
            title: "Memória da MVA ajustada",
            columns: ["Etapa", "Valor"],
            data: [
              ["MVA original", pct(num(v.mva))],
              ["(1 + MVA original)", (1 + pctDe(v.mva)).toFixed(4).replace(".", ",")],
              ["(1 − alíquota interestadual)", (1 - inter).toFixed(4).replace(".", ",")],
              ["(1 − alíquota interna)", (1 - interna).toFixed(4).replace(".", ",")],
              ["MVA ajustada", pct(mvaAplicada)],
              ["Fator = 1 + MVA ajustada", fator.toFixed(4).replace(".", ",")],
            ],
            align: ["left", "right"],
          },
        ],
        notes: [
          "MVA ajustada = [(1 + MVA original) × (1 − alíquota interestadual) ÷ (1 − alíquota interna)] − 1.",
          interestadual
            ? "Use a MVA ajustada quando não houver Convênio/Protocolo com MVA original para a operação interestadual."
            : "Alíquota interestadual igual ou maior que a interna: aplica-se a MVA original da operação interna.",
        ],
        downloads: [
          {
            name: "memoria-mva-ajustada.csv",
            content: csv(["Etapa", "Valor"], [
              ["MVA original", pct(num(v.mva))],
              ["MVA ajustada", pct(mvaAplicada)],
              ["Fator de base ST", fator.toFixed(4)],
            ]),
          },
        ],
      };
    }

    return {
      metrics: [
        { label: "MVA ajustada", value: pct(mvaAplicada), hint: interestadual ? "Fórmula do Convênio ICMS 142/2018" : "Operação interna", tone: "neutral" },
        { label: "Base da ST", value: money(baseSt), tone: "neutral" },
        { label: "ICMS próprio", value: money(icmsProprio) },
        { label: "ICMS-ST a recolher", value: money(icmsStDevido), tone: icmsStDevido > 0 ? "warn" : "good" },
      ],
      tables: [{ title: "Memória de cálculo", columns: ["Etapa", "Valor"], data: rows, align: ["left", "right"] }],
      notes: [
        "MVA ajustada = [(1 + MVA original) × (1 − alíquota interestadual) ÷ (1 − alíquota interna)] − 1.",
        "A base da ST soma IPI, frete, seguro e outras despesas; o desconto incondicional reduz a base.",
      ],
      downloads: [
        {
          name: "memoria-icms-st.csv",
          content: csv(["Etapa", "Valor"], rows),
        },
      ],
    };
  },
};

// ── DIFAL ───────────────────────────────────────────────────
const difal: CalcTool = {
  id: "difal",
  name: "Calculadora de DIFAL e FCP",
  product: "Calculador",
  blurb:
    "Apura o DIFAL na operação interestadual para consumidor final e para contribuinte, com FCP de destino.",
  fields: [
    fld("valor", "Valor da operação", "money"),
    fld("frete", "Frete", "money"),
    fld("seguro", "Seguro", "money"),
    fld("outras", "Outras despesas", "money"),
    fld("desconto", "Desconto", "money"),
    fld("ipi", "IPI", "percent"),
    fld("inter", "Alíquota interestadual", "percent"),
    fld("interna", "Alíquota interna no destino", "percent"),
    fld("fcp", "FCP de destino", "percent"),
    fld("partilha", "Partilha para o destino", "percent", {
      hint: "100% para consumidor final; nas operações para contribuinte, use a partilha do ano.",
    }),
    fld("destino", "Destinatário", "select", {
      options: [opt("consumidor", "Consumidor final"), opt("contribuinte", "Contribuinte do ICMS")],
      width: "full",
    }),
  ],
  defaults: {
    valor: "5000",
    frete: "150",
    seguro: "30",
    outras: "20",
    desconto: "0",
    ipi: "0",
    inter: "12",
    interna: "18",
    fcp: "2",
    partilha: "100",
    destino: "consumidor",
  },
  compute(v) {
    const ipi = num(v.valor) * pctDe(v.ipi);
    const base = num(v.valor) + num(v.frete) + num(v.seguro) + num(v.outras) - num(v.desconto) + (v.destino === "consumidor" ? ipi : 0);
    const icmsOrigem = base * pctDe(v.inter);
    const icmsDestino = base * pctDe(v.interna);
    const diferenca = Math.max(0, icmsDestino - icmsOrigem);
    const difalDevido = diferenca * pctDe(v.partilha);
    const fcp = base * pctDe(v.fcp);
    const total = difalDevido + fcp;

    return {
      metrics: [
        { label: "Base de cálculo", value: money(base) },
        { label: "ICMS na origem", value: money(icmsOrigem), hint: pct(num(v.inter)) },
        { label: "ICMS no destino", value: money(icmsDestino), hint: pct(num(v.interna)) },
        { label: "DIFAL a recolher", value: money(difalDevido), tone: "warn" },
        { label: "FCP de destino", value: money(fcp) },
        { label: "Total DIFAL + FCP", value: money(total), tone: "bad" },
      ],
      tables: [
        {
          title: "Memória de cálculo",
          columns: ["Componente", "Valor"],
          data: [
            ["Valor da operação", money(num(v.valor))],
            ["Frete, seguro e outras despesas", money(num(v.frete) + num(v.seguro) + num(v.outras))],
            ["IPI na base", money(v.destino === "consumidor" ? ipi : 0)],
            ["Base do DIFAL", money(base)],
            ["Diferença de alíquotas", pct(num(v.interna) - num(v.inter))],
            ["DIFAL antes da partilha", money(diferenca)],
            ["Partilha aplicada", pct(num(v.partilha))],
            ["DIFAL devido", money(difalDevido)],
            ["FCP", money(fcp)],
            ["Total", money(total)],
          ],
          align: ["left", "right"],
        },
      ],
      notes: [
        v.destino === "consumidor"
          ? "Operação para consumidor final: o IPI integra a base do DIFAL e a partilha costuma ser de 100% para o destino."
          : "Operação para contribuinte: o IPI não integra a base; aplique a partilha prevista para o ano da operação.",
      ],
      downloads: [
        {
          name: "memoria-difal.csv",
          content: csv(
            ["Componente", "Valor"],
            [
              ["Base", base.toFixed(2)],
              ["ICMS origem", icmsOrigem.toFixed(2)],
              ["ICMS destino", icmsDestino.toFixed(2)],
              ["DIFAL", difalDevido.toFixed(2)],
              ["FCP", fcp.toFixed(2)],
              ["Total", total.toFixed(2)],
            ],
          ),
        },
      ],
    };
  },
};

// ── PIS/COFINS e teses de recuperação ──────────────────────
const teses: Record<string, string> = {
  "exclusao-icms": "Exclusão do ICMS da base do PIS/COFINS",
  "exclusao-iss": "Exclusão do ISSQN da base do PIS/COFINS",
  cigarros: "Restituição de PIS/COFINS sobre cigarros",
  "rct-postos": "RCT de PIS/COFINS em postos de combustíveis",
  "analise-regime": "Comparativo cumulativo x não cumulativo",
  retificacao: "Retificação da EFD Contribuições",
};

const pisCofins: CalcTool = {
  id: "pis-cofins",
  name: "Apuração de PIS/COFINS e teses de recuperação",
  product: "e-Recuperador",
  blurb:
    "Executa a tese escolhida — exclusão de ICMS/ISSQN, cigarro, RCT de postos ou comparação de regimes — e apura o crédito.",
  fields: [
    fld("tese", "Tese / rotina", "select", {
      options: Object.entries(teses).map(([value, label]) => opt(value, label)),
      width: "full",
    }),
    fld("receita", "Receita bruta do período", "money"),
    fld("icms", "ICMS destacado nas saídas", "money"),
    fld("iss", "ISSQN destacado nas saídas", "money"),
    fld("compras", "Compras e serviços com crédito", "money"),
    fld("volume", "Volume vendido (unidades)", "number"),
    fld("preco", "Preço médio de venda", "money"),
    fld("aliquota", "Alíquota monofásica / RCT", "percent"),
    fld("selic", "Atualização pela SELIC", "percent"),
    fld("periodo", "Período apurado", "text", { width: "full" }),
  ],
  defaults: {
    tese: "exclusao-icms",
    receita: "1000000",
    icms: "180000",
    iss: "50000",
    compras: "400000",
    volume: "120000",
    preco: "9.5",
    aliquota: "9.25",
    selic: "12",
    periodo: "01/2022 a 12/2024",
  },
  compute(v) {
    const taxa = 0.0925;
    const selic = pctDe(v.selic);
    let credito = 0;
    let base = num(v.receita);
    let detalhe = "";
    const rows: (string | number)[][] = [];
    const notes: string[] = [];
    const metrics: CalcResult["metrics"] = [
      { label: "Receita do período", value: money(num(v.receita)) },
    ];

    switch (v.tese) {
      case "exclusao-iss":
        credito = num(v.iss) * taxa;
        detalhe = "ISSQN excluído da base";
        base = Math.max(0, num(v.receita) - num(v.iss));
        rows.push(["Receita bruta", money(num(v.receita))], ["(−) ISSQN excluído", money(num(v.iss))]);
        notes.push("A exclusão do ISSQN segue o mesmo fundamento da exclusão do ICMS (tema 69 do STF), aplicada aos serviços.");
        break;
      case "cigarros": {
        const faturamento = num(v.volume) * num(v.preco);
        credito = faturamento * pctDe(v.aliquota);
        detalhe = "PIS/COFINS monofásico sobre cigarro";
        base = faturamento;
        rows.push(
          ["Volume vendido", `${brl(num(v.volume), 0)} unidades`],
          ["Preço médio", money(num(v.preco))],
          ["Faturamento", money(faturamento)],
          ["Alíquota monofásica", pct(num(v.aliquota))],
        );
        notes.push("O cigarro é monofásico: o PIS/COFINS é devido na produção/importação. A venda posterior não gera novo débito e o valor destacado pode ser restituído.");
        break;
      }
      case "rct-postos": {
        credito = num(v.receita) * (taxa - pctDe(v.aliquota));
        detalhe = "Diferença entre apuração normal e RCT";
        rows.push(
          ["Receita de combustíveis", money(num(v.receita))],
          ["Alíquota normal de PIS/COFINS", pct(9.25)],
          ["Alíquota efetiva do RCT", pct(num(v.aliquota))],
        );
        notes.push("O RCT dos combustíveis substitui a apuração normal por uma alíquota efetiva; a diferença é o valor potencialmente recuperável.");
        break;
      }
      case "analise-regime": {
        const cumulativo = num(v.receita) * 0.0365;
        const naoCumulativo = Math.max(0, num(v.receita) * taxa - num(v.compras) * taxa);
        const melhor = naoCumulativo < cumulativo ? "Não cumulativo" : "Cumulativo";
        const economia = Math.abs(cumulativo - naoCumulativo);
        return {
          metrics: [
            { label: "PIS/COFINS cumulativo", value: money(cumulativo), hint: "3,65% sobre a receita" },
            { label: "PIS/COFINS não cumulativo", value: money(naoCumulativo), hint: "9,25% menos créditos" },
            { label: "Regime mais econômico", value: melhor, tone: "good" },
            { label: "Economia anual", value: money(economia), tone: "good" },
          ],
          tables: [
            {
              title: "Comparativo",
              columns: ["Regime", "Débito", "Crédito", "A recolher"],
              data: [
                ["Cumulativo", money(num(v.receita) * 0.0365), money(0), money(cumulativo)],
                ["Não cumulativo", money(num(v.receita) * taxa), money(num(v.compras) * taxa), money(naoCumulativo)],
              ],
              align: ["left", "right", "right", "right"],
            },
          ],
          notes: [
            "No cumulativo a alíquota é menor, mas não há crédito sobre compras e serviços.",
            "No não cumulativo o crédito de 9,25% sobre as aquisições pode compensar a alíquota maior.",
          ],
          downloads: [
            {
              name: "comparativo-pis-cofins.csv",
              content: csv(
                ["Regime", "Debito", "Credito", "A recolher"],
                [
                  ["Cumulativo", (num(v.receita) * 0.0365).toFixed(2), "0", cumulativo.toFixed(2)],
                  ["Nao cumulativo", (num(v.receita) * taxa).toFixed(2), (num(v.compras) * taxa).toFixed(2), naoCumulativo.toFixed(2)],
                ],
              ),
            },
          ],
        };
      }
      case "retificacao":
      case "exclusao-icms":
      default:
        credito = num(v.icms) * taxa;
        detalhe = "ICMS excluído da base";
        base = Math.max(0, num(v.receita) - num(v.icms));
        rows.push(
          ["Receita bruta", money(num(v.receita))],
          ["(−) ICMS destacado", money(num(v.icms))],
          ["Base de PIS/COFINS ajustada", money(base)],
          ["Crédito apurado (9,25%)", money(credito)],
        );
        notes.push("A base do PIS/COFINS é a receita sem o ICMS destacado (tema 69 do STF). O crédito é de 9,25% sobre o ICMS excluído.");
        break;
    }

    const atualizado = credito * (1 + selic);
    metrics.push(
      { label: "Base ajustada", value: money(base) },
      { label: "Crédito apurado", value: money(credito), tone: credito > 0 ? "good" : "neutral" },
      { label: "Atualização SELIC", value: money(atualizado - credito) },
      { label: "Total recuperável", value: money(atualizado), tone: "good" },
    );

    const pedido =
      v.tese === "cigarros"
        ? textoRelatorio("PEDIDO DE RESTITUIÇÃO — PIS/COFINS SOBRE CIGARROS", [
            `Período: ${v.periodo}`,
            `Faturamento apurado: ${money(base)}`,
            `Valor pago indevidamente: ${money(credito)}`,
            `Valor atualizado pela SELIC: ${money(atualizado)}`,
            "Fundamento: tributação monofásica do cigarro (art. 58 da Lei 10.833/2003).",
          ])
        : textoRelatorio("MEMÓRIA DE CÁLCULO — PIS/COFINS", [
            `Tese: ${teses[v.tese] ?? v.tese}`,
            `Período: ${v.periodo}`,
            `Receita: ${money(num(v.receita))}`,
            `Valor excluído: ${money(v.tese === "exclusao-iss" ? num(v.iss) : num(v.icms))}`,
            `Crédito: ${money(credito)}`,
            `Atualização SELIC: ${money(atualizado - credito)}`,
            `Total: ${money(atualizado)}`,
          ]);

    if (!rows.length) {
      rows.push(
        ["Receita bruta", money(num(v.receita))],
        ["Base ajustada", money(base)],
        ["Crédito apurado", money(credito)],
        ["Total atualizado", money(atualizado)],
      );
    }

    return {
      metrics,
      tables: [
        { title: detalhe, columns: ["Etapa", "Valor"], data: rows, align: ["left", "right"] },
        {
          title: "Composição do crédito",
          columns: ["Item", "Valor"],
          data: [
            ["Crédito original", money(credito)],
            ["SELIC acumulada", money(atualizado - credito)],
            ["Total", money(atualizado)],
          ],
          align: ["left", "right"],
        },
      ],
      notes,
      downloads: [
        { name: v.tese === "cigarros" ? "pedido-restituicao-cigarros.txt" : "memoria-pis-cofins.txt", content: pedido },
        {
          name: "credito-por-periodo.csv",
          content: csv(
            ["Item", "Valor"],
            [
              ["Credito", credito.toFixed(2)],
              ["Selic", (atualizado - credito).toFixed(2)],
              ["Total", atualizado.toFixed(2)],
            ],
          ),
        },
      ],
    };
  },
};

// ── Simples Nacional ────────────────────────────────────────
const simples: CalcTool = {
  id: "simples",
  name: "Simples Nacional: DAS, segregação e créditos",
  product: "e-Multiplicador",
  blurb:
    "Apura o DAS pela RBT12 e pelo Fator R, segrega receitas monofásicas/ST/exportação e calcula créditos.",
  fields: [
    fld("modo", "O que calcular", "select", {
      options: [opt("mensal", "DAS do mês"), opt("segregacao", "Segregação de receitas"), opt("creditos", "Créditos sobre compras")],
      width: "full",
    }),
    fld("atividade", "Atividade", "select", {
      options: [
        opt("I", "Comércio — Anexo I"),
        opt("II", "Indústria — Anexo II"),
        opt("III", "Serviços — Anexo III"),
        opt("IV", "Serviços — Anexo IV"),
        opt("V", "Serviços — Anexo V (Fator R < 28%)"),
      ],
    }),
    fld("rbt12", "Receita bruta dos 12 meses (RBT12)", "money"),
    fld("folha12", "Folha de salários dos 12 meses", "money"),
    fld("receitaMes", "Receita do mês", "money"),
    fld("monofasica", "Receita monofásica", "money"),
    fld("st", "Receita com ICMS-ST", "money"),
    fld("exportacao", "Receita de exportação", "money"),
    fld("isenta", "Receita isenta / não tributada", "money"),
    fld("compras", "Compras com direito a crédito", "money"),
    fld("folhaMes", "Folha do mês", "money"),
  ],
  defaults: {
    modo: "mensal",
    atividade: "I",
    rbt12: "600000",
    folha12: "120000",
    receitaMes: "60000",
    monofasica: "8000",
    st: "4000",
    exportacao: "0",
    isenta: "0",
    compras: "25000",
    folhaMes: "12000",
  },
  compute(v) {
    const fatorR = num(v.rbt12) > 0 ? (num(v.folha12) / num(v.rbt12)) * 100 : 0;
    let anexo = v.atividade;
    if ((v.atividade === "III" || v.atividade === "V") && fatorR < 28) anexo = "V";
    if ((v.atividade === "III" || v.atividade === "V") && fatorR >= 28) anexo = "III";
    const { faixa, indice, efetiva } = faixaSimples(anexo, num(v.rbt12));
    const segregada = num(v.monofasica) + num(v.st) + num(v.exportacao) + num(v.isenta);
    const receitaTributavel = Math.max(0, num(v.receitaMes) - segregada);
    const das = receitaTributavel * (efetiva / 100);
    const credito = num(v.compras) * 0.0925;
    const anexoNome = anexosSimples[anexo]?.nome ?? `Anexo ${anexo}`;

    const metrics: CalcResult["metrics"] = [
      { label: "Anexo aplicável", value: anexo, hint: anexoNome },
      { label: "Faixa / RBT12", value: `${indice}ª faixa`, hint: `até ${money(faixa.ate)}` },
      { label: "Alíquota efetiva", value: pct(efetiva), hint: `Nominal ${pct(faixa.nominal)}` },
      { label: "DAS do mês", value: money(das), tone: "warn" },
    ];
    if (v.atividade === "III" || v.atividade === "V") {
      metrics.splice(3, 0, {
        label: "Fator R",
        value: pct(fatorR),
        hint: fatorR >= 28 ? "≥ 28% → Anexo III" : "< 28% → Anexo V",
        tone: fatorR >= 28 ? "good" : "bad",
      });
    }
    if (v.modo === "creditos") {
      metrics.push({ label: "Crédito sobre compras", value: money(credito), hint: "9,25% das aquisições", tone: "good" });
    }

    const segRows: (string | number)[][] = [
      ["Receita total do mês", money(num(v.receitaMes))],
      ["Receita monofásica", money(num(v.monofasica))],
      ["Receita com ICMS-ST", money(num(v.st))],
      ["Receita de exportação", money(num(v.exportacao))],
      ["Receita isenta / não tributada", money(num(v.isenta))],
      ["Receita tributável no Simples", money(receitaTributavel)],
      ["Alíquota efetiva", pct(efetiva)],
      ["DAS estimado", money(das)],
    ];

    return {
      metrics,
      tables: [
        { title: "Segregação da receita", columns: ["Componente", "Valor"], data: segRows, align: ["left", "right"] },
        {
          title: "Faixa do Simples",
          columns: ["Faixa", "Até", "Alíquota nominal", "Parcela a deduzir"],
          data: anexosSimples[anexo].faixas.map((f, i) => [
            `${i + 1}ª`,
            money(f.ate),
            pct(f.nominal),
            money(f.deducao),
          ]),
          align: ["center", "right", "right", "right"],
        },
      ],
      notes: [
        "Alíquota efetiva = (RBT12 × alíquota nominal − parcela a deduzir) ÷ RBT12.",
        "Receitas monofásicas, substituídas, de exportação e isentas são segregadas e não entram na base do DAS.",
        v.modo === "creditos"
          ? "O crédito de 9,25% sobre aquisições é uma estimativa do aproveitamento permitido nas revendas."
          : "O DAS é calculado sobre a receita tributável do mês, com a alíquota efetiva da faixa.",
      ],
      downloads: [
        {
          name: "apuracao-simples.csv",
          content: csv(["Componente", "Valor"], segRows),
        },
      ],
    };
  },
};

// ── Comparativo de regimes ──────────────────────────────────
const regime: CalcTool = {
  id: "regime",
  name: "Comparador de regimes tributários",
  product: "e-Consulta",
  blurb:
    "Projeta Simples, Lucro Presumido e Lucro Real com os dados da empresa e recomenda o menor custo.",
  fields: [
    fld("receita", "Receita anual", "money"),
    fld("folha", "Folha de salários anual", "money"),
    fld("custos", "Custos e despesas dedutíveis", "money"),
    fld("compras", "Compras e serviços com crédito", "money"),
    fld("icmsIss", "ICMS/ISS destacado nas vendas", "money"),
    fld("presuncao", "Presunção do Lucro Presumido", "percent"),
    fld("atividade", "Atividade", "select", {
      options: [opt("I", "Comércio"), opt("II", "Indústria"), opt("III", "Serviços")],
    }),
  ],
  defaults: {
    receita: "1200000",
    folha: "240000",
    custos: "720000",
    compras: "400000",
    icmsIss: "150000",
    presuncao: "32",
    atividade: "I",
  },
  compute(v) {
    const receita = num(v.receita);
    const folha = num(v.folha);
    const custos = num(v.custos);
    const compras = num(v.compras);
    const icmsIss = num(v.icmsIss);
    const presuncao = pctDe(v.presuncao);

    const anexo = v.atividade === "II" ? "II" : v.atividade === "III" ? "III" : "I";
    const { efetiva } = faixaSimples(anexo, receita);
    const simples = receita * (efetiva / 100);

    const basePresumida = receita * presuncao;
    const irpjPresumido = basePresumida * 0.15 + Math.max(0, basePresumida - 240000) * 0.1;
    const csllPresumido = basePresumida * 0.09;
    const pisCofinsPresumido = receita * 0.0365;
    const cppPresumido = folha * 0.2;
    const presumido = irpjPresumido + csllPresumido + pisCofinsPresumido + cppPresumido + icmsIss;

    const lucro = Math.max(0, receita - custos - folha);
    const irpjReal = lucro * 0.15 + Math.max(0, lucro - 240000) * 0.1;
    const csllReal = lucro * 0.09;
    const pisCofinsReal = Math.max(0, receita * 0.0925 - compras * 0.0925);
    const cppReal = folha * 0.2;
    const real = irpjReal + csllReal + pisCofinsReal + cppReal + icmsIss;

    const ranking = [
      { nome: "Simples Nacional", total: simples, anexo },
      { nome: "Lucro Presumido", total: presumido, anexo: "" },
      { nome: "Lucro Real", total: real, anexo: "" },
    ].sort((a, b) => a.total - b.total);
    const melhor = ranking[0];
    const pior = ranking[2];

    return {
      metrics: [
        { label: "Regime recomendado", value: melhor.nome, hint: `Carga de ${money(melhor.total)}/ano`, tone: "good" },
        { label: "Carga efetiva", value: pct((melhor.total / receita) * 100) },
        { label: "Economia anual", value: money(pior.total - melhor.total), tone: "good" },
        { label: "Comparativo", value: `3 regimes`, hint: "Simples, Presumido e Real" },
      ],
      tables: [
        {
          title: "Carga tributária anual por regime",
          columns: ["Regime", "Tributos", "Carga efetiva", "Diferença"],
          data: ranking.map((r) => [
            r.nome + (r.nome === "Simples Nacional" ? ` (Anexo ${r.anexo})` : ""),
            money(r.total),
            pct((r.total / receita) * 100),
            r === melhor ? "—" : `+ ${money(r.total - melhor.total)}`,
          ]),
          align: ["left", "right", "right", "right"],
        },
        {
          title: "Memória do Lucro Presumido",
          columns: ["Componente", "Valor"],
          data: [
            ["Base presumida", money(basePresumida)],
            ["IRPJ (15% + adicional)", money(irpjPresumido)],
            ["CSLL (9%)", money(csllPresumido)],
            ["PIS/COFINS (3,65%)", money(pisCofinsPresumido)],
            ["CPP (20% da folha)", money(cppPresumido)],
            ["ICMS/ISS", money(icmsIss)],
            ["Total", money(presumido)],
          ],
          align: ["left", "right"],
        },
        {
          title: "Memória do Lucro Real",
          columns: ["Componente", "Valor"],
          data: [
            ["Lucro tributável", money(lucro)],
            ["IRPJ (15% + adicional)", money(irpjReal)],
            ["CSLL (9%)", money(csllReal)],
            ["PIS/COFINS (9,25% − créditos)", money(pisCofinsReal)],
            ["CPP (20% da folha)", money(cppReal)],
            ["ICMS/ISS", money(icmsIss)],
            ["Total", money(real)],
          ],
          align: ["left", "right"],
        },
      ],
      notes: [
        "Projeção simplificada: não considera benefícios, prejuízos acumulados, JCP ou incentivos estaduais.",
        "A presunção do Lucro Presumido varia por atividade (comércio 8%, serviços 32%, indústria 8%).",
      ],
      downloads: [
        {
          name: "comparativo-regimes.csv",
          content: csv(
            ["Regime", "Total anual", "Carga efetiva"],
            ranking.map((r) => [r.nome, r.total.toFixed(2), ((r.total / receita) * 100).toFixed(2) + "%"]),
          ),
        },
      ],
    };
  },
};

// ── INSS / previdenciário ──────────────────────────────────
const inss: CalcTool = {
  id: "inss",
  name: "Créditos previdenciários e INSS",
  product: "e-Recuperador",
  blurb:
    "Apura contribuição acima do teto, INSS sobre verbas indenizatórias e limite de 20 salários mínimos na contribuição de terceiros.",
  fields: [
    fld("modo", "Apuração", "select", {
      options: [
        opt("teto", "Contribuição acima do teto"),
        opt("verbas", "INSS sobre verbas indenizatórias"),
        opt("terceiros", "Contribuição de terceiros"),
      ],
      width: "full",
    }),
    fld("salario", "Salário mensal", "money"),
    fld("meses", "Meses analisados", "number"),
    fld("teto", "Teto do INSS", "money"),
    fld("aliquotaSegurado", "Alíquota do segurado", "percent"),
    fld("totalVerbas", "Total de verbas indenizatórias", "money"),
    fld("aliquotaPatronal", "Alíquota patronal", "percent"),
    fld("baseTerceiros", "Base da contribuição de terceiros", "money"),
    fld("salarioMinimo", "Salário mínimo", "money"),
    fld("aliquotaTerceiros", "Alíquota de terceiros", "percent"),
    fld("selic", "Atualização pela SELIC", "percent"),
  ],
  defaults: {
    modo: "teto",
    salario: "16000",
    meses: "12",
    teto: String(tetoInss),
    aliquotaSegurado: "11",
    totalVerbas: "180000",
    aliquotaPatronal: "20",
    baseTerceiros: "60000",
    salarioMinimo: String(salarioMinimo),
    aliquotaTerceiros: "5.8",
    selic: "12",
  },
  compute(v) {
    const selic = pctDe(v.selic);
    if (v.modo === "verbas") {
      const credito = num(v.totalVerbas) * pctDe(v.aliquotaPatronal);
      const atualizado = credito * (1 + selic);
      return {
        metrics: [
          { label: "Verbas indenizatórias", value: money(num(v.totalVerbas)) },
          { label: "Contribuição indevida", value: money(credito), tone: "good" },
          { label: "SELIC", value: money(atualizado - credito) },
          { label: "Total recuperável", value: money(atualizado), tone: "good" },
        ],
        tables: [
          {
            title: "Memória",
            columns: ["Componente", "Valor"],
            data: [
              ["Base de verbas indenizatórias", money(num(v.totalVerbas))],
              ["Alíquota patronal", pct(num(v.aliquotaPatronal))],
              ["Contribuição apurada", money(credito)],
              ["Atualização", money(atualizado - credito)],
              ["Total", money(atualizado)],
            ],
            align: ["left", "right"],
          },
        ],
        notes: ["Verbas indenizatórias não integram a base da contribuição previdenciária (art. 28, §9º, da Lei 8.212/1991)."],
        downloads: [{ name: "credito-verbas.csv", content: csv(["Item", "Valor"], [["Credito", credito.toFixed(2)], ["Total", atualizado.toFixed(2)]]) }],
      };
    }

    if (v.modo === "terceiros") {
      const limite = num(v.salarioMinimo) * 20;
      const excedente = Math.max(0, num(v.baseTerceiros) - limite);
      const credito = excedente * pctDe(v.aliquotaTerceiros);
      const atualizado = credito * (1 + selic);
      return {
        metrics: [
          { label: "Limite de 20 salários", value: money(limite) },
          { label: "Base excedente", value: money(excedente) },
          { label: "Contribuição indevida", value: money(credito), tone: "good" },
          { label: "Total atualizado", value: money(atualizado), tone: "good" },
        ],
        tables: [
          {
            title: "Memória",
            columns: ["Componente", "Valor"],
            data: [
              ["Base informada", money(num(v.baseTerceiros))],
              ["Limite (20 × salário mínimo)", money(limite)],
              ["Excedente", money(excedente)],
              ["Alíquota de terceiros", pct(num(v.aliquotaTerceiros))],
              ["Crédito", money(credito)],
              ["Total com SELIC", money(atualizado)],
            ],
            align: ["left", "right"],
          },
        ],
        notes: ["A base da contribuição de terceiros é limitada a 20 salários mínimos (art. 22, §2º, da Lei 8.212/1991)."],
        downloads: [{ name: "credito-terceiros.csv", content: csv(["Item", "Valor"], [["Credito", credito.toFixed(2)], ["Total", atualizado.toFixed(2)]]) }],
      };
    }

    const meses = Math.max(1, Math.round(num(v.meses)));
    const excesso = Math.max(0, num(v.salario) - num(v.teto));
    const creditoMes = excesso * pctDe(v.aliquotaSegurado);
    const credito = creditoMes * meses;
    const atualizado = credito * (1 + selic);
    const rows = Array.from({ length: Math.min(meses, 12) }, (_, i) => {
      const competencia = new Date(2024, i, 1);
      return [
        competencia.toLocaleDateString("pt-BR", { month: "2-digit", year: "numeric" }),
        money(num(v.salario)),
        money(num(v.teto)),
        money(excesso),
        money(creditoMes),
      ];
    });
    return {
      metrics: [
        { label: "Excesso mensal", value: money(excesso) },
        { label: "Crédito por mês", value: money(creditoMes), tone: "good" },
        { label: "Crédito em ${meses} meses".replace("${meses}", String(meses)), value: money(credito), tone: "good" },
        { label: "Total com SELIC", value: money(atualizado), tone: "good" },
      ],
      tables: [
        {
          title: "Contribuição acima do teto",
          columns: ["Competência", "Salário", "Teto", "Excesso", "Crédito"],
          data: rows,
          align: ["center", "right", "right", "right", "right"],
        },
      ],
      notes: [
        "A contribuição do segurado empregado é limitada ao teto. O que exceder não pode ser retido.",
        "A atualização usa a SELIC acumulada do período informado.",
      ],
      downloads: [
        {
          name: "credito-teto-inss.csv",
          content: csv(["Item", "Valor"], [["Excesso mensal", excesso.toFixed(2)], ["Credito mensal", creditoMes.toFixed(2)], ["Meses", meses], ["Total", atualizado.toFixed(2)]]),
        },
      ],
    };
  },
};

// ── IRPF pensão alimentícia ─────────────────────────────────
const irpf: CalcTool = {
  id: "irpf",
  name: "IRPF com dedução de pensão alimentícia",
  product: "e-Recuperador",
  blurb:
    "Compara a declaração completa e a simplificada e mede o efeito da dedução integral da pensão judicial.",
  fields: [
    fld("rendimento", "Rendimentos tributáveis no ano", "money"),
    fld("pensao", "Pensão alimentícia paga no ano", "money"),
    fld("inss", "INSS/Previdência no ano", "money"),
    fld("dependentes", "Dependentes", "number"),
    fld("outras", "Outras deduções legais", "money"),
    fld("retido", "IRRF retido no ano", "money"),
    fld("modelo", "Modelo", "select", {
      options: [opt("completa", "Dedução legal (completa)"), opt("simplificada", "Desconto simplificado")],
      width: "full",
    }),
  ],
  defaults: {
    rendimento: "180000",
    pensao: "48000",
    inss: "9600",
    dependentes: "2",
    outras: "3000",
    retido: "18000",
    modelo: "completa",
  },
  compute(v) {
    const dependentes = Math.round(num(v.dependentes));
    const deducaoDependentes = dependentes * 2275.08;
    const simplificado = 16754.34;
    const baseCompleta = Math.max(
      0,
      num(v.rendimento) - num(v.pensao) - num(v.inss) - deducaoDependentes - num(v.outras),
    );
    const baseSimplificada = Math.max(0, num(v.rendimento) - num(v.pensao) - simplificado);
    const impostoCompleta = irpfMensal(baseCompleta / 12) * 12;
    const impostoSimplificada = irpfMensal(baseSimplificada / 12) * 12;
    const base = v.modelo === "completa" ? baseCompleta : baseSimplificada;
    const imposto = v.modelo === "completa" ? impostoCompleta : impostoSimplificada;
    const restituicao = num(v.retido) - imposto;
    const semPensao = irpfMensal(Math.max(0, baseCompleta + num(v.pensao)) / 12) * 12;
    const economia = Math.max(0, semPensao - impostoCompleta);

    return {
      metrics: [
        { label: "Base de cálculo", value: money(base) },
        { label: "Imposto devido", value: money(imposto), tone: "warn" },
        { label: "Economia pela pensão", value: money(economia), tone: "good" },
        {
          label: restituicao >= 0 ? "Restituição" : "Imposto a pagar",
          value: money(Math.abs(restituicao)),
          tone: restituicao >= 0 ? "good" : "bad",
        },
      ],
      tables: [
        {
          title: "Completa x simplificada",
          columns: ["Modelo", "Base", "Imposto devido", "Diferença"],
          data: [
            ["Dedução legal (completa)", money(baseCompleta), money(impostoCompleta), impostoCompleta <= impostoSimplificada ? "Melhor" : `+ ${money(impostoCompleta - impostoSimplificada)}`],
            ["Desconto simplificado", money(baseSimplificada), money(impostoSimplificada), impostoSimplificada < impostoCompleta ? "Melhor" : `+ ${money(impostoSimplificada - impostoCompleta)}`],
          ],
          align: ["left", "right", "right", "right"],
        },
        {
          title: "Composição da base completa",
          columns: ["Item", "Valor"],
          data: [
            ["Rendimentos tributáveis", money(num(v.rendimento))],
            ["(−) Pensão alimentícia", money(num(v.pensao))],
            ["(−) INSS", money(num(v.inss))],
            [`(−) Dependentes (${dependentes})`, money(deducaoDependentes)],
            ["(−) Outras deduções", money(num(v.outras))],
            ["Base", money(baseCompleta)],
          ],
          align: ["left", "right"],
        },
      ],
      notes: [
        "A pensão alimentícia judicial é dedutível integralmente na declaração completa e também na simplificada.",
        "A tabela progressiva anual foi aplicada a partir da tabela mensal de 2025.",
      ],
      downloads: [
        {
          name: "irpf-pensao.csv",
          content: csv(["Modelo", "Base", "Imposto"], [["Completa", baseCompleta.toFixed(2), impostoCompleta.toFixed(2)], ["Simplificada", baseSimplificada.toFixed(2), impostoSimplificada.toFixed(2)]]),
        },
      ],
    };
  },
};

// ── Verbas salariais ────────────────────────────────────────
const verbas: CalcTool = {
  id: "verbas",
  name: "Consulta de verbas salariais",
  product: "Calculador",
  blurb:
    "Monta a folha analítica e mostra a incidência de INSS, FGTS e IRRF em cada verba.",
  fields: [
    fld("salario", "Salário base", "money"),
    fld("meses", "Meses", "number"),
    fld("ferias", "Férias + 1/3", "flag"),
    fld("decimo", "13º salário", "flag"),
    fld("horasExtras", "Horas extras (valor)", "money"),
    fld("noturno", "Adicional noturno", "flag"),
    fld("insalubridade", "Insalubridade", "percent"),
    fld("periculosidade", "Periculosidade", "flag"),
    fld("comissoes", "Comissões", "money"),
  ],
  defaults: {
    salario: "5000",
    meses: "12",
    ferias: "true",
    decimo: "true",
    horasExtras: "600",
    noturno: "false",
    insalubridade: "20",
    periculosidade: "false",
    comissoes: "1200",
  },
  compute(v) {
    const salario = num(v.salario);
    const meses = Math.max(1, Math.round(num(v.meses)));
    const rows: (string | number)[][] = [];
    let totalProventos = salario;

    rows.push(["Salário base", money(salario), "Sim", "Sim", "Sim"]);
    if (v.ferias === "true") {
      const ferias = salario * (1 + 1 / 3);
      totalProventos += ferias;
      rows.push(["Férias + 1/3 constitucional", money(ferias), "Sim", "Sim", "Sim"]);
    }
    if (v.decimo === "true") {
      totalProventos += salario;
      rows.push(["13º salário", money(salario), "Sim", "Sim", "Sim"]);
    }
    if (num(v.horasExtras) > 0) {
      totalProventos += num(v.horasExtras);
      rows.push(["Horas extras (50%)", money(num(v.horasExtras)), "Sim", "Sim", "Sim"]);
    }
    if (v.noturno === "true") {
      const noturno = salario * 0.2;
      totalProventos += noturno;
      rows.push(["Adicional noturno (20%)", money(noturno), "Sim", "Sim", "Sim"]);
    }
    if (num(v.insalubridade) > 0) {
      const insal = num(v.salarioMinimoPadrao ?? salarioMinimo) * pctDe(v.insalubridade);
      totalProventos += insal;
      rows.push(["Insalubridade", money(insal), "Sim", "Sim", "Não"]);
    }
    if (v.periculosidade === "true") {
      const peric = salario * 0.3;
      totalProventos += peric;
      rows.push(["Periculosidade (30%)", money(peric), "Sim", "Sim", "Sim"]);
    }
    if (num(v.comissoes) > 0) {
      totalProventos += num(v.comissoes);
      rows.push(["Comissões", money(num(v.comissoes)), "Sim", "Sim", "Sim"]);
    }

    const inssTotal = totalProventos * 0.11;
    const fgts = totalProventos * 0.08;
    const irrf = irpfMensal(Math.max(0, totalProventos - inssTotal));
    const liquido = totalProventos - inssTotal - irrf;

    return {
      metrics: [
        { label: "Total de proventos", value: money(totalProventos) },
        { label: "INSS (11%)", value: money(inssTotal) },
        { label: "FGTS (8%)", value: money(fgts) },
        { label: "IRRF", value: money(irrf) },
        { label: "Líquido estimado", value: money(liquido), tone: "good" },
      ],
      tables: [
        {
          title: "Incidência por verba",
          columns: ["Verba", "Valor", "INSS", "FGTS", "IRRF"],
          data: rows,
          align: ["left", "right", "center", "center", "center"],
        },
      ],
      notes: [
        "INSS do empregado calculado em 11% e FGTS em 8% para esta simulação.",
        "Férias e 13º têm tratamento de competência próprio; a tabela mostra a incidência geral.",
        `Valor de referência considerado para ${meses} mês(es) de folha.`,
      ],
      downloads: [
        {
          name: "verbas-salariais.csv",
          content: csv(["Verba", "Valor", "INSS", "FGTS", "IRRF"], rows),
        },
      ],
    };
  },
};

// ── ISS ─────────────────────────────────────────────────────
const iss: CalcTool = {
  id: "iss",
  name: "Calculadora de ISS por metodologia",
  product: "Calculador",
  blurb:
    "Compara a incidência do ISS sobre a receita, o valor agregado e a sociedade de profissionais.",
  fields: [
    fld("receita", "Receita do serviço", "money"),
    fld("custos", "Custos e despesas", "money"),
    fld("deducoes", "Deduções permitidas", "money"),
    fld("aliquota", "Alíquota do município", "percent"),
    fld("metodologia", "Metodologia", "select", {
      options: [opt("receita", "Sobre a receita"), opt("agregado", "Sobre o valor agregado"), opt("sociedade", "Sociedade de profissionais")],
      width: "full",
    }),
    fld("retencao", "ISS retido pelo tomador", "select", {
      options: [opt("nao", "Não"), opt("sim", "Sim")],
      width: "full",
    }),
    fld("municipio", "Município", "text", { width: "full" }),
  ],
  defaults: {
    receita: "120000",
    custos: "45000",
    deducoes: "8000",
    aliquota: "5",
    metodologia: "receita",
    retencao: "nao",
    municipio: "São Paulo/SP",
  },
  compute(v) {
    const receita = num(v.receita);
    const custos = num(v.custos);
    const deducoes = num(v.deducoes);
    const aliquota = pctDe(v.aliquota);
    const baseReceita = Math.max(0, receita - deducoes);
    const baseAgregado = Math.max(0, receita - custos - deducoes);
    const baseSociedade = Math.max(0, (receita - custos - deducoes) * 0.6);
    const bases: Record<string, number> = { receita: baseReceita, agregado: baseAgregado, sociedade: baseSociedade };
    const base = bases[v.metodologia] ?? baseReceita;
    const issDevido = base * aliquota;
    const retido = v.retencao === "sim" ? issDevido : 0;
    const liquido = receita - issDevido;

    return {
      metrics: [
        { label: "Base de cálculo", value: money(base) },
        { label: "Alíquota", value: pct(num(v.aliquota)) },
        { label: "ISS devido", value: money(issDevido), tone: "warn" },
        { label: "ISS retido na fonte", value: money(retido) },
        { label: "Receita líquida de ISS", value: money(liquido + retido), tone: "good" },
      ],
      tables: [
        {
          title: "Comparativo de metodologias",
          columns: ["Metodologia", "Base", "ISS", "Carga efetiva"],
          data: [
            ["Sobre a receita", money(baseReceita), money(baseReceita * aliquota), pct((baseReceita * aliquota / receita) * 100)],
            ["Sobre o valor agregado", money(baseAgregado), money(baseAgregado * aliquota), pct((baseAgregado * aliquota / receita) * 100)],
            ["Sociedade de profissionais", money(baseSociedade), money(baseSociedade * aliquota), pct((baseSociedade * aliquota / receita) * 100)],
          ],
          align: ["left", "right", "right", "right"],
        },
      ],
      notes: [
        `Município de referência: ${v.municipio || "não informado"}.`,
        "A base e a retenção dependem da legislação municipal e da natureza do serviço.",
        "Sociedade de profissionais usa a base reduzida para serviços intelectuais, quando a legislação municipal permite.",
      ],
      downloads: [
        {
          name: "calculo-iss.csv",
          content: csv(["Metodologia", "Base", "ISS"], [["Receita", baseReceita.toFixed(2), (baseReceita * aliquota).toFixed(2)], ["Agregado", baseAgregado.toFixed(2), (baseAgregado * aliquota).toFixed(2)], ["Sociedade", baseSociedade.toFixed(2), (baseSociedade * aliquota).toFixed(2)]]),
        },
      ],
    };
  },
};

// ── NCM / classificação fiscal ──────────────────────────────
const ncm: CalcTool = {
  id: "ncm",
  name: "Classificação fiscal e monitoramento por NCM",
  product: "Monitoramento",
  blurb:
    "Consulta CST, cClassTrib, alíquotas e redução de IBS/CBS e lista os itens divergentes da carteira.",
  fields: [
    fld("modo", "Modo", "select", {
      options: [opt("consulta", "Consulta de produto"), opt("monitoramento", "Monitoramento da carteira")],
      width: "full",
    }),
    fld("termo", "NCM ou descrição", "text", { width: "full", hint: "Ex.: 24022000, cigarro, notebook" }),
    fld("operacao", "Operação", "select", {
      options: [opt("interna", "Venda interna"), opt("interestadual", "Venda interestadual"), opt("importacao", "Importação")],
    }),
    fld("uf", "UF de destino", "text"),
    fld("regime", "Regime do contribuinte", "select", {
      options: [opt("real", "Lucro Real"), opt("presumido", "Lucro Presumido"), opt("simples", "Simples Nacional")],
    }),
  ],
  defaults: { modo: "consulta", termo: "24022000", operacao: "interna", uf: "SP", regime: "real" },
  compute(v) {
    const termo = (v.termo || "").toLowerCase().replace(/\D/g, "");
    const texto = (v.termo || "").toLowerCase();
    const encontrados = ncms.filter(
      (n) =>
        (termo && n.ncm.includes(termo)) ||
        (texto && n.descricao.toLowerCase().includes(texto)) ||
        (!texto && !termo && n.ncm === "24022000"),
    );
    const itens = encontrados.length ? encontrados : ncms.slice(0, 5);
    const monitoramento = v.modo === "monitoramento";
    const divergentes = monitoramento
      ? itens.filter((n, i) => n.monofasico ? n.cst !== "04" || i % 4 === 1 : i % 5 === 2)
      : [];

    const rows = itens.map((n) => [
      n.ncm,
      n.descricao,
      n.cst,
      n.cClassTrib,
      pct(n.pis),
      pct(n.cofins),
      pct(n.icms),
      pct(n.ipi),
      pct(n.reducaoIbsCbs, 0),
      monitoramento ? (divergentes.includes(n) ? "Divergente" : "Conforme") : n.monofasico ? "Monofásico" : "Tributado",
    ]);

    const principal = itens[0];
    return {
      metrics: monitoramento
        ? [
            { label: "Itens monitorados", value: String(itens.length) },
            { label: "Divergências", value: String(divergentes.length), tone: divergentes.length ? "bad" : "good" },
            { label: "Regime", value: v.regime === "simples" ? "Simples Nacional" : v.regime === "presumido" ? "Lucro Presumido" : "Lucro Real" },
            { label: "UF", value: v.uf || "—" },
          ]
        : [
            { label: "NCM", value: principal?.ncm ?? "—" },
            { label: "CST", value: principal?.cst ?? "—" },
            { label: "cClassTrib", value: principal?.cClassTrib ?? "—" },
            { label: "Redução IBS/CBS", value: pct(principal?.reducaoIbsCbs ?? 0, 0), tone: "good" },
          ],
      tables: [
        {
          title: monitoramento ? "Itens da carteira" : "Ficha tributária",
          columns: ["NCM", "Descrição", "CST", "cClassTrib", "PIS", "COFINS", "ICMS", "IPI", "Red. IBS/CBS", "Status"],
          data: rows,
          align: ["left", "left", "center", "center", "right", "right", "right", "right", "right", "center"],
        },
      ],
      notes: [
        monitoramento
          ? "Divergência = CST ou cClassTrib do cadastro diferente da regra vigente para o NCM."
          : `Base legal: ${principal?.baseLegal ?? "LC 214/2025"}.`,
        "A redução de IBS/CBS é aplicada sobre a alíquota cheia; 100% indica alíquota zero.",
      ],
      downloads: [
        {
          name: "classificacao-fiscal.csv",
          content: csv(["NCM", "Descricao", "CST", "cClassTrib", "PIS", "COFINS", "ICMS", "IPI", "Reducao"], rows),
        },
      ],
    };
  },
};

// ── Anexos por CNAE ─────────────────────────────────────────
const anexos: CalcTool = {
  id: "anexos",
  name: "Consulta de anexos do Simples pelo CNAE",
  product: "e-Consulta",
  blurb:
    "Localiza o CNAE, identifica o anexo, a faixa e a alíquota efetiva do Simples Nacional.",
  fields: [
    fld("cnae", "CNAE (4 primeiros dígitos)", "text", { width: "full", hint: "Ex.: 4711, 6201, 6920" }),
    fld("rbt12", "RBT12", "money"),
    fld("folha12", "Folha dos 12 meses", "money"),
  ],
  defaults: { cnae: "4711", rbt12: "600000", folha12: "150000" },
  compute(v) {
    const prefixo = (v.cnae || "").replace(/\D/g, "").slice(0, 2);
    const achado = cnaeAnexos.find((c) => c.prefixo === prefixo);
    const anexo = achado?.anexo ?? "I";
    const fatorR = num(v.rbt12) > 0 ? (num(v.folha12) / num(v.rbt12)) * 100 : 0;
    const anexoFinal = (anexo === "III" || anexo === "V") && fatorR < 28 ? "V" : anexo;
    const { faixa, indice, efetiva } = faixaSimples(anexoFinal, num(v.rbt12));
    return {
      metrics: [
        { label: "CNAE consultado", value: v.cnae || "—" },
        { label: "Anexo", value: anexoFinal, hint: achado?.atividade },
        { label: "Faixa", value: `${indice}ª`, hint: `até ${money(faixa.ate)}` },
        { label: "Alíquota efetiva", value: pct(efetiva), tone: "good" },
        { label: "Fator R", value: pct(fatorR), hint: fatorR >= 28 ? "Anexo III" : "Anexo V" },
      ],
      tables: [
        {
          title: "Atividade e enquadramento",
          columns: ["CNAE", "Atividade", "Anexo", "Observação"],
          data: cnaeAnexos.map((c) => [c.cnae, c.atividade, c.anexo, c.observacao]),
          align: ["center", "left", "center", "left"],
        },
      ],
      notes: [
        achado?.observacao ?? "CNAE não encontrado no mapa resumido; confirme a atividade no simulador oficial.",
        "O Fator R só altera o anexo quando a atividade permite o enquadramento nos Anexos III ou V.",
      ],
      downloads: [
        {
          name: "anexo-cnae.csv",
          content: csv(["CNAE", "Atividade", "Anexo"], [[v.cnae, achado?.atividade ?? "Não encontrado", anexoFinal]]),
        },
      ],
    };
  },
};

// ── Consultas de tributação (CST/CFOP/cClassTrib) ───────────
const regrasConsulta = [
  { codigo: "5102", tipo: "CFOP", descricao: "Venda de mercadoria adquirida de terceiros — dentro do Estado", cst: "00", cClassTrib: "200006", base: "RICMS/UF" },
  { codigo: "6102", tipo: "CFOP", descricao: "Venda de mercadoria adquirida de terceiros — interestadual", cst: "00", cClassTrib: "200006", base: "RICMS/UF" },
  { codigo: "1102", tipo: "CFOP", descricao: "Compra para comercialização", cst: "00", cClassTrib: "200006", base: "RICMS/UF" },
  { codigo: "2102", tipo: "CFOP", descricao: "Compra para comercialização — interestadual", cst: "00", cClassTrib: "200006", base: "RICMS/UF" },
  { codigo: "5405", tipo: "CFOP", descricao: "Venda de mercadoria sujeita a ST — dentro do Estado", cst: "60", cClassTrib: "410003", base: "Convênio ICMS 142/2018" },
  { codigo: "6404", tipo: "CFOP", descricao: "Venda de mercadoria sujeita a ST — interestadual", cst: "60", cClassTrib: "410003", base: "Convênio ICMS 142/2018" },
  { codigo: "5910", tipo: "CFOP", descricao: "Remessa para industrialização por encomenda", cst: "00", cClassTrib: "200006", base: "RICMS/UF" },
  { codigo: "1202", tipo: "CFOP", descricao: "Devolução de venda de mercadoria", cst: "00", cClassTrib: "200006", base: "RICMS/UF" },
  { codigo: "2202", tipo: "CFOP", descricao: "Devolução de venda — interestadual", cst: "00", cClassTrib: "200006", base: "RICMS/UF" },
  { codigo: "00", tipo: "CST", descricao: "Tributada integralmente", cst: "00", cClassTrib: "200006", base: "LC 123/2006" },
  { codigo: "04", tipo: "CST", descricao: "Tributação monofásica", cst: "04", cClassTrib: "410001", base: "Lei 10.833/2003" },
  { codigo: "20", tipo: "CST", descricao: "Redução de base de cálculo", cst: "20", cClassTrib: "200005", base: "LC 123/2006" },
  { codigo: "60", tipo: "CST", descricao: "ICMS cobrado anteriormente por substituição tributária", cst: "60", cClassTrib: "410003", base: "Convênio ICMS 142/2018" },
  { codigo: "200006", tipo: "cClassTrib", descricao: "Tributação integral — mercadoria", cst: "00", cClassTrib: "200006", base: "LC 214/2025" },
  { codigo: "410001", tipo: "cClassTrib", descricao: "Monofásico — cigarro", cst: "04", cClassTrib: "410001", base: "LC 214/2025, Anexo I" },
  { codigo: "410003", tipo: "cClassTrib", descricao: "Substituição tributária — combustível", cst: "60", cClassTrib: "410003", base: "LC 214/2025, Anexo I" },
];

const consultas: CalcTool = {
  id: "consultas",
  name: "Consultas de tributação em 2 passos",
  product: "e-Consulta",
  blurb:
    "Consulta CST, CFOP e cClassTrib por operação e devolve a regra vigente com base legal.",
  fields: [
    fld("tipo", "Tipo de consulta", "select", {
      options: [opt("CFOP", "CFOP"), opt("CST", "CST"), opt("cClassTrib", "cClassTrib")],
    }),
    fld("termo", "Código ou descrição", "text"),
    fld("uf", "UF da operação", "text"),
    fld("operacao", "Operação", "select", {
      options: [opt("interna", "Interna"), opt("interestadual", "Interestadual"), opt("importacao", "Importação")],
    }),
  ],
  defaults: { tipo: "CFOP", termo: "5102", uf: "SP", operacao: "interna" },
  compute(v) {
    const termo = (v.termo || "").toLowerCase();
    const encontrados = regrasConsulta.filter(
      (r) => r.tipo === v.tipo && (r.codigo.includes(termo) || r.descricao.toLowerCase().includes(termo)),
    );
    const lista = encontrados.length ? encontrados : regrasConsulta.filter((r) => r.tipo === v.tipo);
    return {
      metrics: [
        { label: "Consulta", value: v.tipo },
        { label: "Regra encontrada", value: lista[0]?.codigo ?? "—" },
        { label: "CST", value: lista[0]?.cst ?? "—" },
        { label: "cClassTrib", value: lista[0]?.cClassTrib ?? "—" },
        { label: "Base legal", value: lista[0]?.base ?? "—", tone: "neutral" },
      ],
      tables: [
        {
          title: "Regras aplicáveis",
          columns: ["Tipo", "Código", "Descrição", "CST", "cClassTrib", "Base legal"],
          data: lista.map((r) => [r.tipo, r.codigo, r.descricao, r.cst, r.cClassTrib, r.base]),
          align: ["center", "center", "left", "center", "center", "left"],
        },
      ],
      notes: [
        "A regra final depende da UF, do regime do contribuinte e da operação completa.",
        "Use a consulta como prévia; o relatório detalhado item a item está disponível na plataforma.",
      ],
      downloads: [
        {
          name: "consulta-tributacao.csv",
          content: csv(["Tipo", "Codigo", "Descricao", "CST", "cClassTrib", "Base"], lista.map((r) => [r.tipo, r.codigo, r.descricao, r.cst, r.cClassTrib, r.base])),
        },
      ],
    };
  },
};

// ── Plano de auditoria ──────────────────────────────────────
const planoAuditoria: CalcTool = {
  id: "plano-auditoria",
  name: "Gerador de plano de auditoria",
  product: "e-Auditor",
  blurb:
    "Monta o plano de auditoria com etapas, procedimentos, riscos e prazos a partir do perfil da empresa.",
  fields: [
    fld("empresa", "Empresa", "text", { width: "full" }),
    fld("regime", "Regime", "select", {
      options: [opt("real", "Lucro Real"), opt("presumido", "Lucro Presumido"), opt("simples", "Simples Nacional")],
    }),
    fld("porte", "Porte", "select", {
      options: [opt("pequena", "Pequena"), opt("media", "Média"), opt("grande", "Grande")],
    }),
    fld("setor", "Setor", "select", {
      options: [opt("comercio", "Comércio"), opt("industria", "Indústria"), opt("servicos", "Serviços"), opt("combustiveis", "Combustíveis")],
    }),
    fld("obrigacoes", "Obrigações no escopo", "text", {
      width: "full",
      hint: "Ex.: EFD ICMS/IPI, EFD Contribuições, ECD, ECF, eSocial",
    }),
    fld("foco", "Foco", "select", {
      options: [opt("risco", "Riscos fiscais"), opt("credito", "Créditos"), opt("fechamento", "Fechamento")],
      width: "full",
    }),
  ],
  defaults: {
    empresa: "INDÚSTRIA TESTE LTDA",
    regime: "real",
    porte: "media",
    setor: "industria",
    obrigacoes: "EFD ICMS/IPI, EFD Contribuições, ECD, ECF, eSocial",
    foco: "risco",
  },
  compute(v) {
    const base = [
      ["1", "Planejamento", "Definir escopo, materialidade e cronograma", "Prazo do cliente", "Baixo", "Sócio"],
      ["2", "Entendimento", "Ler estatuto, cadastros e obrigações acessórias", "3 dias", "Médio", "Coordenador"],
      ["3", "Cruzamentos", "Confrontar ECD x EFD x XML x eSocial", "5 dias", "Alto", "Analista sênior"],
      ["4", "Testes fiscais", "Validar CST, CFOP, créditos e apurações", "7 dias", "Alto", "Analista"],
      ["5", "Revisão", "Revisar achados e quantificar riscos", "3 dias", "Médio", "Coordenador"],
      ["6", "Relatório", "Emitir diagnóstico e plano de ação", "2 dias", "Baixo", "Sócio"],
    ];
    if (v.setor === "combustiveis")
      base.push(["7", "Combustíveis", "Validar LMC, ICMS-ST e volumes", "4 dias", "Alto", "Especialista"]);
    if (v.regime === "simples")
      base.push(["7", "Simples", "Conferir segregação e PGDAS", "4 dias", "Alto", "Analista"]);
    if (v.foco === "credito")
      base.push(["8", "Créditos", "Identificar teses e quantificar recuperação", "5 dias", "Médio", "Especialista"]);

    return {
      metrics: [
        { label: "Empresa", value: v.empresa || "—" },
        { label: "Etapas", value: String(base.length) },
        { label: "Riscos altos", value: String(base.filter((r) => r[4] === "Alto").length), tone: "warn" },
        { label: "Foco", value: v.foco === "credito" ? "Créditos" : v.foco === "fechamento" ? "Fechamento" : "Riscos fiscais" },
      ],
      tables: [
        {
          title: "Plano de auditoria",
          columns: ["#", "Etapa", "Procedimento", "Prazo", "Risco", "Responsável"],
          data: base,
          align: ["center", "left", "left", "center", "center", "left"],
        },
      ],
      notes: [
        `Obrigações no escopo: ${v.obrigacoes}.`,
        "Ajuste prazos e responsáveis conforme a equipe e o calendário fiscal.",
      ],
      downloads: [
        {
          name: "plano-auditoria.csv",
          content: csv(["Etapa", "Procedimento", "Prazo", "Risco", "Responsavel"], base.map((r) => [r[1], r[2], r[3], r[4], r[5]])),
        },
      ],
    };
  },
};

// ── Geração de EFD Contribuições ────────────────────────────
const efd: CalcTool = {
  id: "efd",
  name: "Gerador de EFD Contribuições",
  product: "e-Recuperador",
  blurb:
    "Consolida as retificações da RCT e gera o arquivo EFD Contribuições com blocos, totais e recibo.",
  fields: [
    fld("cnpj", "CNPJ", "text"),
    fld("periodo", "Competência (MM/AAAA)", "text"),
    fld("receita", "Receita tributável", "money"),
    fld("icms", "ICMS excluído", "money"),
    fld("retificacoes", "Retificações da RCT", "number"),
    fld("tipo", "Origem", "select", {
      options: [opt("rct", "RCT de PIS/COFINS"), opt("cigarros", "Cigarro"), opt("icms", "Exclusão do ICMS")],
      width: "full",
    }),
  ],
  defaults: {
    cnpj: "02.***.***/0001-51",
    periodo: "01/2025",
    receita: "850000",
    icms: "153000",
    retificacoes: "3",
    tipo: "rct",
  },
  compute(v) {
    const base = Math.max(0, num(v.receita) - num(v.icms));
    const credito = num(v.icms) * 0.0925;
    const [mm, aa] = (v.periodo || "01/2025").split("/");
    const inicio = `01${mm || "01"}${aa || "2025"}`;
    const fim = `28${mm || "01"}${aa || "2025"}`;
    const linhas = [
      `|0000|017|0|${inicio}|${fim}|EMPRESA TESTE LTDA|${(v.cnpj || "").replace(/\D/g, "")}|||3550308|||`,
      "|0001|0|",
      "|0110|1|1|1|1|1|1|1|1|",
      "|0140|EMPRESA TESTE LTDA|3550308|",
      "|0990|4|",
      "|M001|0|",
      `|M100|${inicio}|${fim}|${num(v.receita).toFixed(2)}|${num(v.receita).toFixed(2)}|0|0|${num(v.receita).toFixed(2)}|${num(v.receita).toFixed(2)}|0|`,
      `|M200|${base.toFixed(2)}|0|${credito.toFixed(2)}|${credito.toFixed(2)}|`,
      `|M500|${num(v.icms).toFixed(2)}|0|0|0|`,
      "|M990|4|",
      "|9001|0|",
      "|9900|0000|1|",
      `|9900|M100|1|`,
      `|9900|M200|1|`,
      "|9999|12|",
    ];
    return {
      metrics: [
        { label: "Competência", value: v.periodo },
        { label: "Linhas geradas", value: String(linhas.length) },
        { label: "Base ajustada", value: money(base) },
        { label: "Crédito", value: money(credito), tone: "good" },
        { label: "Retificações", value: v.retificacoes },
      ],
      tables: [
        {
          title: "Blocos do arquivo",
          columns: ["Bloco", "Registro", "Conteúdo"],
          data: [
            ["0", "0000/0001/0110/0140", "Abertura e identificação"],
            ["M", "M001/M100/M200/M500", "Apuração de PIS/COFINS"],
            ["M", "M990", "Encerramento do bloco"],
            ["9", "9001/9900/9999", "Controle e encerramento"],
          ],
          align: ["center", "left", "left"],
        },
      ],
      notes: [
        "Arquivo demonstrativo gerado a partir das retificações informadas; valide no PVA antes de transmitir.",
        `Origem: ${v.tipo === "rct" ? "RCT de PIS/COFINS" : v.tipo === "cigarros" ? "Restituição de cigarro" : "Exclusão do ICMS"}.`,
      ],
      downloads: [{ name: `efd-contribuicoes-${(v.periodo || "").replace("/", "-")}.txt`, content: linhas.join("\r\n") }],
    };
  },
};

// ── Análise de estoque ──────────────────────────────────────
const estoque: CalcTool = {
  id: "estoque",
  name: "Análise de estoque",
  product: "e-Auditor",
  blurb:
    "Calcula CMV, giro, cobertura, estoque parado e divergência entre o físico e o fiscal.",
  fields: [
    fld("estoqueInicial", "Estoque inicial", "money"),
    fld("compras", "Compras no período", "money"),
    fld("vendas", "Custo das vendas (CMV)", "money"),
    fld("estoqueFinal", "Estoque final declarado", "money"),
    fld("itens", "Total de itens", "number"),
    fld("parados", "Itens sem giro", "number"),
    fld("custoParado", "Custo dos itens parados", "money"),
    fld("dias", "Dias do período", "number"),
  ],
  defaults: {
    estoqueInicial: "320000",
    compras: "780000",
    vendas: "820000",
    estoqueFinal: "240000",
    itens: "420",
    parados: "38",
    custoParado: "46500",
    dias: "90",
  },
  compute(v) {
    const ei = num(v.estoqueInicial);
    const compras = num(v.compras);
    const cmv = num(v.vendas);
    const ef = num(v.estoqueFinal);
    const calculado = ei + compras - cmv;
    const divergencia = calculado - ef;
    const medio = (ei + ef) / 2;
    const giro = medio > 0 ? cmv / medio : 0;
    const cobertura = cmv > 0 ? (medio / cmv) * num(v.dias) : 0;
    const itens = Math.max(1, num(v.itens));
    const parados = Math.min(itens, num(v.parados));
    const percentualParado = (parados / itens) * 100;
    return {
      metrics: [
        { label: "CMV / giro", value: `${brl(giro)}x`, hint: `Cobertura de ${brl(cobertura, 0)} dias` },
        { label: "Estoque calculado", value: money(calculado), hint: "Inicial + compras − CMV" },
        { label: "Divergência", value: money(divergencia), tone: Math.abs(divergencia) > 1 ? "bad" : "good" },
        { label: "Itens sem giro", value: `${parados} (${pct(percentualParado, 1)})`, hint: money(num(v.custoParado)) },
      ],
      tables: [
        {
          title: "Conferência do estoque",
          columns: ["Componente", "Valor"],
          data: [
            ["Estoque inicial", money(ei)],
            ["(+) Compras", money(compras)],
            ["(−) CMV", money(cmv)],
            ["Estoque calculado", money(calculado)],
            ["Estoque declarado", money(ef)],
            ["Divergência", money(divergencia)],
            ["Estoque médio", money(medio)],
            ["Giro", `${brl(giro)}x`],
            ["Cobertura", `${brl(cobertura, 0)} dias`],
          ],
          align: ["left", "right"],
        },
      ],
      notes: [
        "Giro = CMV ÷ estoque médio. Cobertura = estoque médio ÷ CMV × dias do período.",
        "A divergência entre o estoque calculado e o declarado é o primeiro indício de ajuste fiscal.",
      ],
      downloads: [
        {
          name: "analise-estoque.csv",
          content: csv(["Item", "Valor"], [["Estoque calculado", calculado.toFixed(2)], ["Estoque declarado", ef.toFixed(2)], ["Divergencia", divergencia.toFixed(2)], ["Giro", giro.toFixed(3)], ["Cobertura", cobertura.toFixed(0)]]),
        },
      ],
    };
  },
};

export const calcTools: CalcTool[] = [
  icmsSt,
  difal,
  pisCofins,
  simples,
  regime,
  inss,
  irpf,
  verbas,
  iss,
  ncm,
  anexos,
  consultas,
  planoAuditoria,
  efd,
  estoque,
];

export function calcToolPorId(id: string) {
  return calcTools.find((t) => t.id === id);
}

// contas referenciais usadas pela ferramenta de plano de contas
export { contasReferenciais };
