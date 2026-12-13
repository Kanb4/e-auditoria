// Catálogo das 54 rotinas reconstruídas a partir dos vídeos.
// "resumo" explica o que a rotina faz; "entrega" é o resultado esperado
// mostrado no vídeo. Cada rotina abre uma ferramenta que executa a tarefa.

export type Rotina = {
  slug: string;
  numero: number;
  title: string;
  grupo: string;
  tool: string;
  resumo: string;
  entrega: string;
  preset?: Record<string, string>;
};

const R = (r: Rotina) => r;

export const rotinas: Rotina[] = [
  R({
    slug: "monitoramento-classificacao",
    numero: 57,
    title: "Classificação fiscal de mercadorias no Monitoramento",
    grupo: "Monitoramento",
    tool: "ncm",
    resumo:
      "Consulta o NCM, confere CST, cClassTrib e alíquotas e aponta divergências entre o cadastro do produto e a regra vigente.",
    entrega:
      "Relatório de diagnóstico com itens divergentes, tributação atual e enquadramento em IBS/CBS.",
    preset: { modo: "monitoramento" },
  }),
  R({
    slug: "recuperador-organizar-documentos",
    numero: 54,
    title: "Organizar documentos do cliente no e-Recuperador",
    grupo: "e-Recuperador",
    tool: "contratos",
    resumo:
      "Monta a pasta do cliente, classifica os documentos recebidos e libera a análise de oportunidades.",
    entrega:
      "Checklist documental completo, pendências por competência e pasta pronta para diagnóstico.",
    preset: { modo: "documentos" },
  }),
  R({
    slug: "rct-pis-cofins-postos",
    numero: 53,
    title: "RCT de PIS/COFINS em postos de combustíveis",
    grupo: "e-Recuperador",
    tool: "pis-cofins",
    resumo:
      "Aplica o regime especial de tributação do combustível, compara com a apuração normal e mede o crédito.",
    entrega:
      "Comparativo RCT x apuração normal com valor recuperável e memória de cálculo.",
    preset: { tese: "rct-postos" },
  }),
  R({
    slug: "irpf-pensao",
    numero: 52,
    title: "IRPF sobre pensão alimentícia",
    grupo: "e-Recuperador",
    tool: "irpf",
    resumo:
      "Calcula o imposto devido sobre rendimentos e a dedução integral da pensão alimentícia judicial.",
    entrega:
      "Base de cálculo ajustada, imposto devido, economia e restituição estimada.",
    preset: { modo: "pensao" },
  }),
  R({
    slug: "creditos-previdenciarios-teto",
    numero: 51,
    title: "Créditos previdenciários acima do teto",
    grupo: "e-Recuperador",
    tool: "inss",
    resumo:
      "Varre a folha, identifica contribuições acima do teto do INSS e apura o crédito mês a mês.",
    entrega:
      "Total recolhido acima do teto, crédito por competência e atualização pela SELIC.",
    preset: { modo: "teto" },
  }),
  R({
    slug: "restituicao-cigarros",
    numero: 50,
    title: "Pedido de restituição de PIS/COFINS sobre cigarros",
    grupo: "e-Recuperador",
    tool: "pis-cofins",
    resumo:
      "Identifica a tributação monofásica do cigarro, segrega as receitas e gera o pedido de restituição.",
    entrega:
      "Valor pago indevidamente, período apurado e minuta do pedido de restituição.",
    preset: { tese: "cigarros" },
  }),
  R({
    slug: "analise-y600-ecf",
    numero: 49,
    title: "Análise do registro Y600 da ECF",
    grupo: "e-Auditor",
    tool: "sped",
    resumo:
      "Localiza o Y600, confronta com o Y570 e com a ECD e aponta inconsistências de saldo e período.",
    entrega:
      "Mapa de conferência Y600 x Y570, diferenças e plano de correção da ECF.",
    preset: { modo: "y600" },
  }),
  R({
    slug: "auditoria-s1000",
    numero: 48,
    title: "Auditoria do evento S-1000",
    grupo: "e-Auditor",
    tool: "sped",
    resumo:
      "Confere o S-1000 do eSocial/EFD-Reinf contra o cadastro da empresa e as regras de contribuição.",
    entrega:
      "Eventos inconsistentes, campos divergentes e orientação de retificação.",
    preset: { modo: "s1000" },
  }),
  R({
    slug: "efd-contribuicoes-rct",
    numero: 47,
    title: "Gerar EFD Contribuições a partir das retificações da RCT",
    grupo: "e-Recuperador",
    tool: "efd",
    resumo:
      "Consolida as retificações da RCT e gera o arquivo EFD Contribuições com blocos e totais recalculados.",
    entrega:
      "Arquivo .txt validável, com M100/M200/M500 e recibo de geração.",
    preset: { modo: "rct" },
  }),
  R({
    slug: "restituicao-cigarros-2",
    numero: 46,
    title: "Recuperação tributária de PIS/COFINS sobre cigarros",
    grupo: "e-Recuperador",
    tool: "pis-cofins",
    resumo:
      "Quantifica o crédito de PIS/COFINS na venda de cigarro e organiza a documentação de suporte.",
    entrega:
      "Crédito estimado, base documental e proposta de recuperação.",
    preset: { tese: "cigarros" },
  }),
  R({
    slug: "auditar-lmc-postos",
    numero: 44,
    title: "Auditar o LMC para postos de combustíveis",
    grupo: "e-Auditor",
    tool: "sped",
    resumo:
      "Lê o Livro de Movimentação de Combustíveis, confronta com as notas e valida ICMS-ST e volumes.",
    entrega:
      "Divergências de volume, ICMS-ST e estoque, com relatório por produto.",
    preset: { modo: "lmc" },
  }),
  R({
    slug: "drive-organizar-xml",
    numero: 45,
    title: "Organizar os arquivos XML no e-Drive",
    grupo: "e-Drive",
    tool: "drive",
    resumo:
      "Importa XMLs, identifica o modelo, extrai emitente, valor e chave e organiza por período.",
    entrega:
      "Documentos classificados no e-Drive, com filtros por data, número e emitente.",
    preset: { acao: "importar" },
  }),
  R({
    slug: "retificacao-icms-pis-cofins",
    numero: 43,
    title: "Retificar a exclusão do ICMS da base de PIS/COFINS",
    grupo: "e-Recuperador",
    tool: "pis-cofins",
    resumo:
      "Recalcula a base excluindo o ICMS, apura o crédito e prepara a retificação da EFD Contribuições.",
    entrega:
      "Base correta, crédito por competência e rascunho de retificação.",
    preset: { tese: "exclusao-icms" },
  }),
  R({
    slug: "recuperador-diagnostico",
    numero: 42,
    title: "Diagnóstico de oportunidades RCT",
    grupo: "e-Recuperador",
    tool: "contratos",
    resumo:
      "Cruza o perfil da empresa com as 10 teses do e-Recuperador e prioriza as oportunidades.",
    entrega:
      "Diagnóstico com teses aplicáveis, valor estimado e proposta comercial.",
    preset: { modo: "diagnostico" },
  }),
  R({
    slug: "exclusao-icms-base",
    numero: 41,
    title: "Exclusão do ICMS da base do PIS e da COFINS",
    grupo: "e-Recuperador",
    tool: "pis-cofins",
    resumo:
      "Segrega o ICMS destacado nas saídas e devolve a base de PIS/COFINS sem o imposto estadual.",
    entrega:
      "Crédito de 9,25% sobre o ICMS excluído, com atualização pela SELIC.",
    preset: { tese: "exclusao-icms" },
  }),
  R({
    slug: "consulta-verbas-salariais",
    numero: 40,
    title: "Consulta de verbas salariais",
    grupo: "Calculador",
    tool: "verbas",
    resumo:
      "Consulta a incidência de INSS, FGTS e IRRF em cada verba e monta a folha analítica.",
    entrega:
      "Tabela de verbas com encargos, base de INSS e impacto mensal.",
    preset: {},
  }),
  R({
    slug: "multiplicador-operar-segregacao",
    numero: 39,
    title: "Operar a segregação de receitas no e-Multiplicador",
    grupo: "e-Multiplicador",
    tool: "multiplicador",
    resumo:
      "Classifica as receitas por anexo, monofásico, ST e exportação e apura a segregação do mês.",
    entrega:
      "Receita segregada, base por anexo e DAS estimado sem alterar a receita bruta.",
    preset: { modo: "segregacao" },
  }),
  R({
    slug: "multiplicador-personalizar",
    numero: 37,
    title: "Personalizar o sistema de segregação de receitas",
    grupo: "e-Multiplicador",
    tool: "multiplicador",
    resumo:
      "Configura atividades, anexos e regras de segregação por cliente do escritório.",
    entrega:
      "Regras salvas, prévia da segregação e checklist de validação.",
    preset: { modo: "configurar" },
  }),
  R({
    slug: "multiplicador-cadastrar-clientes",
    numero: 38,
    title: "Cadastrar clientes no e-Multiplicador",
    grupo: "e-Multiplicador",
    tool: "multiplicador",
    resumo:
      "Cadastra o cliente, o CNAE e o regime e vincula a configuração de segregação.",
    entrega:
      "Cliente ativo, configuração vinculada e status de prontidão.",
    preset: { modo: "clientes" },
  }),
  R({
    slug: "contribuicao-terceiros",
    numero: 35,
    title: "Contribuição de terceiros para outras entidades",
    grupo: "e-Recuperador",
    tool: "inss",
    resumo:
      "Limita a base de terceiros a 20 salários mínimos e apura o recolhimento indevido.",
    entrega:
      "Base excedente, crédito por entidade e memória de cálculo.",
    preset: { modo: "terceiros" },
  }),
  R({
    slug: "inss-verbas-indenizatorias",
    numero: 34,
    title: "Calculador do INSS sobre verbas indenizatórias",
    grupo: "Calculador",
    tool: "inss",
    resumo:
      "Separa verbas indenizatórias das remuneratórias e calcula a contribuição patronal indevida.",
    entrega:
      "Verbas não tributáveis, crédito de 20% e atualização do período.",
    preset: { modo: "verbas" },
  }),
  R({
    slug: "contratos-propostas",
    numero: 33,
    title: "Contratos e propostas do e-Recuperador",
    grupo: "e-Recuperador",
    tool: "contratos",
    resumo:
      "Gera proposta e contrato a partir do diagnóstico, com honorário de êxito e assinatura.",
    entrega:
      "Proposta comercial, contrato e painel de status por cliente.",
    preset: { modo: "proposta" },
  }),
  R({
    slug: "metodologia-iss",
    numero: 32,
    title: "Configurar a metodologia de cálculo do ISS",
    grupo: "Calculador",
    tool: "iss",
    resumo:
      "Define a metodologia (receita, valor agregado ou sociedade de profissionais) e calcula o ISS.",
    entrega:
      "Memória de cálculo do ISS, retenção e comparativo de metodologias.",
    preset: {},
  }),
  R({
    slug: "exclusao-issqn",
    numero: 30,
    title: "Exclusão do ISSQN da base de PIS/COFINS",
    grupo: "e-Recuperador",
    tool: "pis-cofins",
    resumo:
      "Exclui o ISSQN da base de PIS/COFINS e apura o crédito sobre serviços.",
    entrega:
      "Crédito de 9,25% sobre o ISSQN excluído, por competência.",
    preset: { tese: "exclusao-iss" },
  }),
  R({
    slug: "segregacao-receitas",
    numero: 29,
    title: "Segregação de receitas",
    grupo: "e-Multiplicador",
    tool: "multiplicador",
    resumo:
      "Separa receitas tributadas, monofásicas, substituídas e de exportação para o Simples.",
    entrega:
      "Mapa de segregação com base por anexo e impacto no DAS.",
    preset: { modo: "segregacao" },
  }),
  R({
    slug: "analise-estoque",
    numero: 28,
    title: "Análise eficiente do estoque",
    grupo: "e-Auditor",
    tool: "estoque",
    resumo:
      "Calcula giro, cobertura, estoque parado e divergências entre físico e fiscal.",
    entrega:
      "Curva ABC, itens sem giro e ajuste sugerido de estoque.",
    preset: {},
  }),
  R({
    slug: "planejamento-regime",
    numero: 27,
    title: "Planejamento tributário: escolher o melhor regime",
    grupo: "e-Consulta",
    tool: "regime",
    resumo:
      "Projeta Simples, Presumido e Real com os dados da empresa e compara a carga anual.",
    entrega:
      "Comparativo ano a ano, economia e regime recomendado com memória.",
    preset: {},
  }),
  R({
    slug: "mva-ajustada",
    numero: 26,
    title: "MVA ajustada",
    grupo: "Calculador",
    tool: "icms-st",
    resumo:
      "Calcula a MVA ajustada pela alíquota interestadual e interna e a base da substituição.",
    entrega:
      "MVA ajustada, base ST e ICMS-ST devido com memória de cálculo.",
    preset: { modo: "mva" },
  }),
  R({
    slug: "segregacao-simples",
    numero: 25,
    title: "Segregação da receita no Simples",
    grupo: "e-Multiplicador",
    tool: "simples",
    resumo:
      "Separa a receita por anexo e por tratamento tributário e calcula o DAS do período.",
    entrega:
      "DAS estimado, receita por anexo e alíquota efetiva.",
    preset: { modo: "segregacao" },
  }),
  R({
    slug: "monitoramento-ecac",
    numero: 24,
    title: "Monitoramento automático do e-CAC",
    grupo: "Monitoramento",
    tool: "monitor",
    resumo:
      "Verifica caixa postal, situação fiscal, DCTFWeb e parcelamentos e registra cada alteração.",
    entrega:
      "Painel de eventos, alertas novos e histórico por empresa.",
    preset: {},
  }),
  R({
    slug: "geracao-danfe",
    numero: 23,
    title: "Geração do DANFE",
    grupo: "e-Drive",
    tool: "drive",
    resumo:
      "Lê o XML da NF-e, monta o DANFE e permite imprimir ou salvar o documento.",
    entrega:
      "DANFE preenchido com emitente, destinatário, itens, impostos e chave.",
    preset: { acao: "danfe" },
  }),
  R({
    slug: "pgdas-sintegra",
    numero: 22,
    title: "Cruzamento PGDAS x SINTEGRA/SPED",
    grupo: "e-Auditor",
    tool: "cruzamento",
    resumo:
      "Compara receitas declaradas no PGDAS com as operações do SINTEGRA e da EFD.",
    entrega:
      "Divergências por competência, valores omitidos e relatório de risco.",
    preset: { par: "pgdas-sintegra" },
  }),
  R({
    slug: "escolher-regime",
    numero: 21,
    title: "Como escolher o melhor regime de tributação",
    grupo: "e-Consulta",
    tool: "regime",
    resumo:
      "Simula os regimes com receita, folha, custos e margem e aponta o menor custo tributário.",
    entrega:
      "Ranking dos regimes, carga efetiva e recomendaçãoJustificada.",
    preset: {},
  }),
  R({
    slug: "consulta-anexos-cnae",
    numero: 20,
    title: "Consulta dos anexos pelo CNAE",
    grupo: "e-Consulta",
    tool: "anexos",
    resumo:
      "Localiza o CNAE, identifica o anexo do Simples e a alíquota da faixa.",
    entrega:
      "Anexo aplicável, faixa, alíquota efetiva e observações da atividade.",
    preset: {},
  }),
  R({
    slug: "capturador-instalar",
    numero: 19,
    title: "Instalar o e-Capturador (Parte 1)",
    grupo: "e-Capturador",
    tool: "capturador",
    resumo:
      "Configura a pasta monitorada, o certificado e a conexão com a plataforma.",
    entrega:
      "Capturador conectado, pasta validada e teste de leitura concluído.",
    preset: { etapa: "instalar" },
  }),
  R({
    slug: "capturador-capturar",
    numero: 19,
    title: "Capturar arquivos fiscais (Parte 2)",
    grupo: "e-Capturador",
    tool: "capturador",
    resumo:
      "Executa a captura de XML, SPED e NFS-e e acompanha o envio para o e-Drive.",
    entrega:
      "Lote capturado, documentos enviados e log de ocorrências.",
    preset: { etapa: "capturar" },
  }),
  R({
    slug: "efd-icms-contribuicoes",
    numero: 18,
    title: "EFD ICMS/IPI x EFD Contribuições",
    grupo: "e-Auditor",
    tool: "cruzamento",
    resumo:
      "Cruza receitas, devoluções e cancelamentos das duas EFDs e aponta diferenças.",
    entrega:
      "Divergências por registro e competência, com valores e sugestão de ajuste.",
    preset: { par: "efd-efd" },
  }),
  R({
    slug: "calculo-difal",
    numero: 17,
    title: "Cálculo do DIFAL",
    grupo: "Calculador",
    tool: "difal",
    resumo:
      "Calcula o DIFAL e o FCP na operação interestadual para consumidor final e contribuinte.",
    entrega:
      "Base, ICMS origem/destino, DIFAL, FCP e total a recolher.",
    preset: {},
  }),
  R({
    slug: "atendimento-suporte",
    numero: 16,
    title: "Suporte especializado (e-Atendimento)",
    grupo: "e-Atendimento",
    tool: "atendimento",
    resumo:
      "Abre ticket, consulta a base de ajuda e acompanha o prazo de atendimento.",
    entrega:
      "Ticket numerado, histórico, FAQ e SLA de resposta.",
    preset: {},
  }),
  R({
    slug: "dirf-rais-sefip",
    numero: 15,
    title: "DIRF x RAIS x SEFIP",
    grupo: "e-Auditor",
    tool: "cruzamento",
    resumo:
      "Confronta rendimentos e contribuições declarados na DIRF, RAIS e SEFIP.",
    entrega:
      "Trabalhadores divergentes, valores de INSS e IRRF e plano de correção.",
    preset: { par: "dirf-rais" },
  }),
  R({
    slug: "consulta-ncm",
    numero: 14,
    title: "Classificação fiscal: consulta por NCM",
    grupo: "e-Consulta",
    tool: "ncm",
    resumo:
      "Consulta NCM, CST, cClassTrib, alíquotas e base legal, com comparação atual x Reforma.",
    entrega:
      "Ficha tributária do produto com CST, alíquota efetiva e base legal.",
    preset: { modo: "consulta" },
  }),
  R({
    slug: "creditos-simples",
    numero: 13,
    title: "Apuração de créditos no Simples Nacional",
    grupo: "e-Multiplicador",
    tool: "simples",
    resumo:
      "Calcula o crédito de PIS/COFINS sobre compras e serviços na apuração do Simples.",
    entrega:
      "Crédito por aquisição, base de cálculo e impacto no DAS.",
    preset: { modo: "creditos" },
  }),
  R({
    slug: "inconsistencias-arquivos",
    numero: 12,
    title: "Análise das inconsistências nos arquivos",
    grupo: "e-Auditor",
    tool: "sped",
    resumo:
      "Executa as verificações estruturais e fiscais da EFD, prioriza achados e sugere correções.",
    entrega:
      "Lista de achados por severidade, ocorrências e plano de correção.",
    preset: { modo: "inconsistencias" },
  }),
  R({
    slug: "dirf-ecac",
    numero: 11,
    title: "Conciliação DIRF x e-CAC",
    grupo: "e-Auditor",
    tool: "cruzamento",
    resumo:
      "Compara os valores declarados na DIRF com os relatórios de fontes pagadoras do e-CAC.",
    entrega:
      "Divergências por fonte pagadora, rendimento e IRRF retido.",
    preset: { par: "dirf-ecac" },
  }),
  R({
    slug: "fontes-pagadoras",
    numero: 10,
    title: "Relatório de fontes pagadoras do e-CAC",
    grupo: "e-Auditor",
    tool: "cruzamento",
    resumo:
      "Consolida as fontes pagadoras do e-CAC, valida rendimentos e gera o relatório de conferência.",
    entrega:
      "Relatório por fonte, rendimento tributável e IRRF, pronto para exportar.",
    preset: { par: "fontes" },
  }),
  R({
    slug: "plano-auditoria",
    numero: 9,
    title: "Crie um plano de auditoria",
    grupo: "e-Auditor",
    tool: "plano-auditoria",
    resumo:
      "Gera o plano de auditoria a partir do porte, regime e obrigações da empresa.",
    entrega:
      "Cronograma, procedimentos, riscos e responsáveis por etapa.",
    preset: {},
  }),
  R({
    slug: "calculo-simples-mensal",
    numero: 8,
    title: "Cálculo mensal para empresas do Simples",
    grupo: "e-Multiplicador",
    tool: "simples",
    resumo:
      "Apura a receita do mês, aplica a alíquota efetiva e calcula o DAS.",
    entrega:
      "DAS do mês, alíquota efetiva e memória de cálculo por anexo.",
    preset: { modo: "mensal" },
  }),
  R({
    slug: "analise-pis-cofins",
    numero: 7,
    title: "Análise de tributação do PIS e da COFINS",
    grupo: "e-Consulta",
    tool: "pis-cofins",
    resumo:
      "Compara regime cumulativo e não cumulativo, com créditos e impacto na carga.",
    entrega:
      "Carga de PIS/COFINS nos dois regimes e recomendação.",
    preset: { tese: "analise-regime" },
  }),
  R({
    slug: "plano-contas-referencial",
    numero: 6,
    title: "Plano de contas referencial",
    grupo: "e-Auditor",
    tool: "plano-contas",
    resumo:
      "Mapeia o plano de contas da empresa para o referencial da ECD e valida contas sem correspondência.",
    entrega:
      "De-para completo, contas pendentes e arquivo pronto para importar.",
    preset: {},
  }),
  R({
    slug: "calculo-icms-st",
    numero: 5,
    title: "Calcule o ICMS ST",
    grupo: "Calculador",
    tool: "icms-st",
    resumo:
      "Calcula a base da substituição, o ICMS próprio e o ICMS-ST devido na operação.",
    entrega:
      "Memória de cálculo com base ST, ICMS próprio, ST e total.",
    preset: { modo: "operacao" },
  }),
  R({
    slug: "exportar-notas-excel",
    numero: 4,
    title: "Exportar notas fiscais para o Excel",
    grupo: "e-Drive",
    tool: "drive",
    resumo:
      "Seleciona as notas do e-Drive e gera a planilha com chave, emitente, valor e impostos.",
    entrega:
      "Planilha .csv compatível com Excel, com as notas filtradas.",
    preset: { acao: "exportar" },
  }),
  R({
    slug: "consultas-tributacao",
    numero: 3,
    title: "Consultas de tributação em 2 passos",
    grupo: "e-Consulta",
    tool: "consultas",
    resumo:
      "Consulta CST, CFOP e cClassTrib por operação e devolve a regra vigente.",
    entrega:
      "Regra aplicável, alíquotas e base legal para a operação informada.",
    preset: {},
  }),
  R({
    slug: "ecd-efd-contribuicoes",
    numero: 2,
    title: "Cruzar ECD x EFD Contribuições no automático",
    grupo: "e-Auditor",
    tool: "cruzamento",
    resumo:
      "Cruza contas de resultado da ECD com receitas e custos da EFD Contribuições.",
    entrega:
      "Contas divergentes, diferenças de receita e relatório de conciliação.",
    preset: { par: "ecd-efd-contribuicoes" },
  }),
  R({
    slug: "ecd-efd-icms",
    numero: 1,
    title: "Cruzar ECD x EFD ICMS/IPI no automático",
    grupo: "e-Auditor",
    tool: "cruzamento",
    resumo:
      "Cruza receitas, estoques e custos da ECD com os registros da EFD ICMS/IPI.",
    entrega:
      "Divergências de receita, custo e estoque, por conta e competência.",
    preset: { par: "ecd-efd-icms" },
  }),
];

export const gruposRotinas = [
  "e-Auditor",
  "e-Drive",
  "e-Recuperador",
  "e-Multiplicador",
  "e-Consulta",
  "Calculador",
  "Monitoramento",
  "e-Capturador",
  "e-Atendimento",
];

export function rotinaPorSlug(slug: string) {
  return rotinas.find((r) => r.slug === slug);
}
