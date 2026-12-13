import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, FolderOpen, Target, Wrench } from "lucide-react";
import Logo from "../components/Logo";
import GroupIcon from "../components/GroupIcon";
import CalcToolView from "../components/ferramentas/CalcToolView";
import SpedTool from "../components/ferramentas/SpedTool";
import CruzamentoTool from "../components/ferramentas/CruzamentoTool";
import PlanoContasTool from "../components/ferramentas/PlanoContasTool";
import MonitorTool from "../components/ferramentas/MonitorTool";
import ContratosTool from "../components/ferramentas/ContratosTool";
import MultiplicadorTool from "../components/ferramentas/MultiplicadorTool";
import AtendimentoTool from "../components/ferramentas/AtendimentoTool";
import CapturadorTool from "../components/ferramentas/CapturadorTool";
import { calcToolPorId } from "../lib/calcTools";
import { rotinas, rotinaPorSlug } from "../lib/rotinas";

const corGrupo: Record<string, string> = {
  "e-Auditor": "#2f4bb8",
  "e-Drive": "#3f56c6",
  "e-Recuperador": "#3f56c6",
  "e-Multiplicador": "#d1483f",
  "e-Consulta": "#37418f",
  Calculador: "#17a5a1",
  Monitoramento: "#2aa7a1",
  "e-Capturador": "#e08a2e",
  "e-Atendimento": "#4ea35b",
};

const nomeFerramenta: Record<string, string> = {
  drive: "e-Drive",
  sped: "e-Auditor — análise de arquivos",
  cruzamento: "e-Auditor — cruzamento de obrigações",
  "plano-contas": "e-Auditor — plano de contas referencial",
  monitor: "e-Monitor — monitoramento do e-CAC",
  contratos: "e-Recuperador — diagnóstico, propostas e documentos",
  multiplicador: "e-Multiplicador — clientes e segregação",
  atendimento: "e-Atendimento",
  capturador: "e-Capturador",
};

export default function Tarefa() {
  const { slug = "" } = useParams();
  const rotina = rotinaPorSlug(slug);

  if (!rotina) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f3f5f9] px-5 text-center">
        <div>
          <h1 className="text-[22px] font-bold text-[#2f3b57]">Ferramenta não encontrada</h1>
          <p className="mt-1 text-[12px] text-[#7c8496]">O link pode ter sido alterado.</p>
          <Link
            to="/tarefas"
            className="mt-4 inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-3 py-2 text-[11.5px] font-semibold text-white"
          >
            <ArrowLeft size={13} /> Voltar às ferramentas
          </Link>
        </div>
      </div>
    );
  }

  const dados = rotina;
  const cor = corGrupo[rotina.grupo] ?? "#3f56c6";
  const calc = calcToolPorId(rotina.tool);
  const relacionadas = rotinas
    .filter((r) => r.slug !== rotina.slug && (r.tool === rotina.tool || r.grupo === rotina.grupo))
    .slice(0, 4);

  function corpo() {
    if (calc) return <CalcToolView tool={calc} preset={dados.preset} />;
    switch (dados.tool) {
      case "sped":
        return <SpedTool modo={dados.preset?.modo} />;
      case "cruzamento":
        return <CruzamentoTool par={dados.preset?.par} />;
      case "plano-contas":
        return <PlanoContasTool />;
      case "monitor":
        return <MonitorTool />;
      case "contratos":
        return <ContratosTool modo={dados.preset?.modo} />;
      case "multiplicador":
        return <MultiplicadorTool modo={dados.preset?.modo} />;
      case "atendimento":
        return <AtendimentoTool />;
      case "capturador":
        return <CapturadorTool etapa={dados.preset?.etapa} />;
      case "drive":
        return <DriveLaunch acao={dados.preset?.acao ?? "importar"} />;
      default:
        return (
          <div className="rounded-xl border border-[#e2e7f0] bg-white p-6 text-[12px] text-[#7c8496]">
            Ferramenta em preparação.
          </div>
        );
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f5f9]">
      <header className="sticky top-0 z-40 flex h-[58px] items-center gap-3 border-b border-[#e6eaf2] bg-white/95 px-5 backdrop-blur">
        <Link to="/" title="Voltar ao portal">
          <Logo suffix="Ferramentas" size="md" />
        </Link>
        <span className="hidden h-5 w-px bg-[#e2e7f0] sm:block" />
        <nav className="hidden items-center gap-1.5 text-[10.5px] text-[#8b93a5] sm:flex">
          <Link to="/tarefas" className="hover:text-[#3f56c6]">
            Ferramentas
          </Link>
          <span>/</span>
          <span>{rotina.grupo}</span>
        </nav>
        <Link
          to="/tarefas"
          className="ml-auto inline-flex items-center gap-1.5 rounded border border-[#d7dce7] bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-[#4b5568] transition hover:bg-[#f7f9fd]"
        >
          <ArrowLeft size={12} /> Todas as ferramentas
        </Link>
      </header>

      <div className="border-b border-[#e6eaf2] bg-white">
        <div className="mx-auto w-full max-w-[1320px] px-5 py-6">
          <div className="flex items-start gap-4">
            <span
              className="grid size-11 shrink-0 place-items-center rounded-xl text-white shadow-sm"
              style={{ background: cor }}
            >
              <GroupIcon grupo={rotina.grupo} size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#8b93a5]">
                <span style={{ color: cor }}>{rotina.grupo}</span>
                <span>·</span>
                <span>{nomeFerramenta[rotina.tool] ?? calc?.name ?? "Ferramenta"}</span>
              </div>
              <h1 className="mt-0.5 font-display text-[22px] font-bold leading-tight text-[#263252]">
                {rotina.title}
              </h1>
              <p className="mt-1 max-w-4xl text-[11.5px] leading-relaxed text-[#6f7889]">
                {rotina.resumo}
              </p>
            </div>
            <div className="hidden shrink-0 rounded-xl border border-[#e2e7f0] bg-[#fafbfe] px-4 py-3 lg:block">
              <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#8b93a5]">
                <Target size={12} /> Resultado esperado
              </div>
              <p className="mt-1 max-w-[340px] text-[10.5px] leading-snug text-[#4b5568]">
                {rotina.entrega}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2fd] px-2.5 py-1 font-semibold text-[#3f56c6]">
              <Wrench size={12} />
              {nomeFerramenta[rotina.tool] ?? calc?.name ?? "Ferramenta"}
            </span>
            <span className="text-[#9aa1ad]">Dados</span>
            <ArrowRight size={10} className="text-[#c3cbd9]" />
            <span className="text-[#9aa1ad]">Processamento</span>
            <ArrowRight size={10} className="text-[#c3cbd9]" />
            <span className="font-semibold text-[#5f6779]">Resultado</span>
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1320px] flex-1 px-5 py-6">
        {corpo()}

        <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border border-[#e2e7f0] bg-white px-4 py-3">
          <CheckCircle2 size={14} className="text-[#3f56c6]" />
          <span className="text-[10.5px] text-[#6f7889]">
            Resultados e exportações gerados dentro da plataforma. Ajuste os dados acima e o
            cálculo é atualizado na hora.
          </span>
          <Link
            to="/tarefas"
            className="ml-auto inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#3f56c6]"
          >
            Ver outras ferramentas <ArrowRight size={11} />
          </Link>
        </div>

        {!!relacionadas.length && (
          <div className="mt-6">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5b6478]">
              Ferramentas relacionadas
            </h2>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {relacionadas.map((r) => (
                <Link
                  key={r.slug}
                  to={`/tarefas/${r.slug}`}
                  className="group rounded-lg border border-[#e2e7f0] bg-white px-3 py-2.5 transition hover:border-[#b9c8ee] hover:shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="grid size-5 place-items-center rounded-full text-white"
                      style={{ background: corGrupo[r.grupo] ?? "#3f56c6" }}
                    >
                      <GroupIcon grupo={r.grupo} size={10} />
                    </span>
                    <span className="text-[10.5px] font-semibold leading-snug text-[#4b5568] group-hover:text-[#2f4bb8]">
                      {r.title}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#e6eaf2] bg-white px-5 py-3 text-center text-[10px] text-[#9aa1ad]">
        © 2024 e-Auditoria · Demonstração não oficial · Dados mascarados
      </footer>
    </div>
  );
}

function DriveLaunch({ acao }: { acao: string }) {
  const map: Record<string, { titulo: string; texto: string; cta: string }> = {
    importar: {
      titulo: "Importar XMLs para o e-Drive",
      texto:
        "O e-Drive abre pronto para receber os XMLs. Os documentos entram classificados por modelo, período, emitente, valor e chave de acesso.",
      cta: "Abrir o e-Drive para importar",
    },
    exportar: {
      titulo: "Exportar notas para o Excel",
      texto:
        "A exportação abre o e-Drive com a seleção de notas do período. A planilha sai com chave, emitente, valor, impostos e situação da manifestação.",
      cta: "Abrir o e-Drive para exportar",
    },
    danfe: {
      titulo: "Gerar o DANFE a partir do XML",
      texto:
        "O DANFE é montado a partir do XML da nota, com emitente, destinatário, itens, impostos e chave de acesso — pronto para impressão ou PDF.",
      cta: "Abrir o e-Drive",
    },
  };
  const c = map[acao] ?? map.importar;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="rounded-xl border border-[#e2e7f0] bg-white p-6">
        <span className="grid size-11 place-items-center rounded-xl bg-[#eef2fd] text-[#3f56c6]">
          <FolderOpen size={20} />
        </span>
        <h2 className="mt-3 text-[16px] font-bold text-[#263252]">{c.titulo}</h2>
        <p className="mt-1.5 max-w-2xl text-[11.5px] leading-relaxed text-[#6f7889]">{c.texto}</p>
        <Link
          to={`/drive?acao=${acao}`}
          className="mt-4 inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-4 py-2 text-[11.5px] font-semibold text-white transition hover:bg-[#3347ab]"
        >
          {c.cta} <ArrowRight size={13} />
        </Link>
      </div>
      <div className="rounded-xl border border-[#e2e7f0] bg-white p-5">
        <h3 className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#5b6478]">
          O que o e-Drive entrega
        </h3>
        <ul className="mt-2 space-y-2 text-[10.5px] leading-snug text-[#6f7889]">
          {[
            "Importação em lote de XML, RAR e demais extensões",
            "Classificação por modelo, período, emitente e valor",
            "Filtros por data, número, chave e razão social",
            "Exportação para Excel e geração de DANFE",
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <span className="mt-1 size-1 shrink-0 rounded-full bg-[#5d89e8]" />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
