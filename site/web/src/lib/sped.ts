import type { Achado } from "./tools";

export type AnaliseSped = {
  linhas: number;
  registros: Record<string, number>;
  blocos: string[];
  achados: Achado[];
  chaves: string[];
  notas: number;
  valorTotal: number;
  inicio?: string;
  fim?: string;
  empresa?: string;
  cnpj?: string;
  ocorrencias: number;
};

const SO_SEVERIDADE: Record<Achado["severidade"], number> = {
  Alta: 3,
  Média: 2,
  Baixa: 1,
};

function dataBr(v?: string) {
  if (!v || v.length !== 8) return undefined;
  return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
}

function numero(v?: string) {
  if (!v) return 0;
  const n = Number(v.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

/** Lê um arquivo SPED em texto e devolve contagens e achados reais do conteúdo. */
export function analisarSped(texto: string): AnaliseSped {
  const linhas = texto.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const registros: Record<string, number> = {};
  const blocos = new Set<string>();
  const chaves: string[] = [];
  const chavesVistas = new Map<string, number>();
  const achados: Achado[] = [];
  let notas = 0;
  let valorTotal = 0;
  let inicio: string | undefined;
  let fim: string | undefined;
  let empresa: string | undefined;
  let cnpj: string | undefined;
  let c100SemChave = 0;
  let valorZerado = 0;
  let cstInvalido = 0;
  let cfopInvalido = 0;

  for (const linha of linhas) {
    const campos = linha.split("|");
    const reg = (campos[1] ?? "").trim().toUpperCase();
    if (!/^[0-9A-Z]{4}$/.test(reg)) continue;
    registros[reg] = (registros[reg] ?? 0) + 1;
    blocos.add(reg[0]);

    if (reg === "0000") {
      inicio = dataBr(campos[4]);
      fim = dataBr(campos[5]);
      empresa = campos[6]?.trim() || undefined;
      cnpj = campos[7]?.replace(/\D/g, "") || undefined;
    }

    if (reg === "C100") {
      notas += 1;
      // Leiaute do C100: ...|COD_SIT|SER|NUM_DOC|CHV_NFE|DT_DOC|DT_E_S|VL_DOC|...
      valorTotal += numero(campos[11]);
      if (numero(campos[11]) <= 0) valorZerado += 1;
      const chave = (campos[8] ?? "").replace(/\D/g, "");
      if (chave.length === 44) {
        chaves.push(chave);
        chavesVistas.set(chave, (chavesVistas.get(chave) ?? 0) + 1);
      } else {
        c100SemChave += 1;
      }
    }

    if (reg === "C170") {
      const cst = (campos[10] ?? "").trim();
      const cfop = (campos[11] ?? "").trim();
      if (!/^\d{3}$/.test(cst)) cstInvalido += 1;
      if (!/^\d{4}$/.test(cfop)) cfopInvalido += 1;
    }
  }

  if (!registros["0000"]) {
    achados.push({
      codigo: "EST-0000",
      registro: "0000",
      severidade: "Alta",
      descricao: "O arquivo não possui o registro 0000 (abertura e identificação da empresa).",
      correcao: "Gere o SPED novamente com o registro 0000 preenchido antes de transmitir.",
    });
  }
  if (!registros["9999"]) {
    achados.push({
      codigo: "EST-9999",
      registro: "9999",
      severidade: "Alta",
      descricao: "O arquivo não possui o registro 9999 (encerramento).",
      correcao: "Inclua o 9999 ao final do arquivo para fechar a estrutura.",
    });
  }

  const c100 = registros["C100"] ?? 0;
  const c170 = registros["C170"] ?? 0;
  const c190 = registros["C190"] ?? 0;

  if (c100 > 0 && c170 < c100) {
    achados.push({
      codigo: "C100-C170",
      registro: "C100/C170",
      severidade: "Alta",
      descricao: `${c100 - c170} nota(s) do C100 estão sem os itens correspondentes no C170.`,
      correcao: "Escriture os itens de cada nota no C170 com CST e CFOP válidos.",
    });
  }
  if (c100 > 0 && c190 === 0) {
    achados.push({
      codigo: "C190-001",
      registro: "C190",
      severidade: "Média",
      descricao: "Há notas no C100 sem o registro C190 (resumo por CST/CFOP/alíquota).",
      correcao: "Gere o C190 a partir dos itens do C170 para totalizar a operação.",
    });
  }
  if (c100 > 0 && !registros["E110"]) {
    achados.push({
      codigo: "E110-001",
      registro: "E110",
      severidade: "Média",
      descricao: "A apuração do ICMS (E110) não foi encontrada, apesar de existirem notas no arquivo.",
      correcao: "Inclua o E110 com os totais de débitos, créditos e saldo do período.",
    });
  }
  if (c100SemChave > 0) {
    achados.push({
      codigo: "C100-CHV",
      registro: "C100",
      severidade: "Média",
      descricao: `${c100SemChave} nota(s) do C100 estão sem a chave de acesso da NF-e (44 dígitos).`,
      correcao: "Informe a chave de acesso para permitir o cruzamento com os XMLs e a SEFAZ.",
    });
  }
  const duplicadas = [...chavesVistas.entries()].filter(([, n]) => n > 1);
  if (duplicadas.length) {
    achados.push({
      codigo: "C100-DUP",
      registro: "C100",
      severidade: "Alta",
      descricao: `${duplicadas.length} chave(s) de NF-e aparecem mais de uma vez no arquivo (${duplicadas
        .slice(0, 3)
        .map(([c, n]) => `${c.slice(-8)} ×${n}`)
        .join(", ")}).`,
      correcao: "Remova as duplicidades e mantenha uma única escrituração por nota.",
    });
  }
  if (valorZerado > 0) {
    achados.push({
      codigo: "C100-VL",
      registro: "C100",
      severidade: "Média",
      descricao: `${valorZerado} nota(s) com valor total zerado ou inválido no C100.`,
      correcao: "Revise o valor do documento; notas com valor zerado distorcem a apuração.",
    });
  }
  if (cstInvalido > 0) {
    achados.push({
      codigo: "C170-CST",
      registro: "C170",
      severidade: "Baixa",
      descricao: `${cstInvalido} item(ns) do C170 com CST inválido ou vazio.`,
      correcao: "Preencha o CST de ICMS com três dígitos conforme a tabela vigente.",
    });
  }
  if (cfopInvalido > 0) {
    achados.push({
      codigo: "C170-CFOP",
      registro: "C170",
      severidade: "Baixa",
      descricao: `${cfopInvalido} item(ns) do C170 com CFOP vazio ou fora do padrão de quatro dígitos.`,
      correcao: "Ajuste o CFOP conforme a operação (entrada, saída, devolução, transferência).",
    });
  }
  if (registros["M200"] && !registros["M500"]) {
    achados.push({
      codigo: "M200-M500",
      registro: "M500",
      severidade: "Média",
      descricao: "Existe apuração no M200, mas o M500 (créditos de PIS/COFINS) não foi informado.",
      correcao: "Informe o M500 ou justifique a ausência de créditos no período.",
    });
  }
  if (registros["M100"] && !registros["M200"]) {
    achados.push({
      codigo: "M100-M200",
      registro: "M200",
      severidade: "Média",
      descricao: "O M100 (receita) foi escriturado sem o M200 (base de cálculo detalhada).",
      correcao: "Detalhe a base no M200 para fechar o bloco M.",
    });
  }
  if (linhas.length > 0 && !registros["9900"]) {
    achados.push({
      codigo: "EST-9900",
      registro: "9900",
      severidade: "Baixa",
      descricao: "O arquivo não possui o inventário de registros (9900).",
      correcao: "Gere o 9900 com a relação e a quantidade de cada registro do arquivo.",
    });
  }
  if (notas === 0 && (c170 > 0 || c190 > 0)) {
    achados.push({
      codigo: "C100-AUS",
      registro: "C100",
      severidade: "Alta",
      descricao: "Há itens no C170/C190, mas nenhuma nota no C100.",
      correcao: "Inclua os documentos no C100 para dar suporte aos itens escriturados.",
    });
  }

  const ordem = { Alta: 0, "Média": 1, Baixa: 2 };
  achados.sort((a, b) => ordem[a.severidade] - ordem[b.severidade]);

  const ocorrencias = achados.reduce((s, a) => s + SO_SEVERIDADE[a.severidade], 0);

  return {
    linhas: linhas.length,
    registros,
    blocos: [...blocos].sort(),
    achados,
    chaves,
    notas,
    valorTotal,
    inicio,
    fim,
    empresa,
    cnpj,
    ocorrencias,
  };
}
