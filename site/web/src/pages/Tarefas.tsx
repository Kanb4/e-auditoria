import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpenCheck, Search, SlidersHorizontal } from "lucide-react";
import Logo from "../components/Logo";
import GroupIcon from "../components/GroupIcon";
import { gruposRotinas, rotinas } from "../lib/rotinas";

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

export default function Tarefas() {
  const [params] = useSearchParams();
  const grupoInicial = params.get("grupo");
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState<string>(
    grupoInicial && gruposRotinas.includes(grupoInicial) ? grupoInicial : "Todas",
  );

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return rotinas.filter(
      (r) =>
        (grupo === "Todas" || r.grupo === grupo) &&
        (!q ||
          r.title.toLowerCase().includes(q) ||
          r.resumo.toLowerCase().includes(q) ||
          r.entrega.toLowerCase().includes(q) ||
          String(r.numero).includes(q)),
    );
  }, [busca, grupo]);

  const porGrupo = useMemo(() => {
    const map = new Map<string, typeof rotinas>();
    for (const r of filtradas) {
      if (!map.has(r.grupo)) map.set(r.grupo, []);
      map.get(r.grupo)!.push(r);
    }
    const ordem = gruposRotinas.filter((g) => map.has(g));
    return ordem.map((g) => [g, map.get(g)!] as const);
  }, [filtradas]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f5f9]">
      <header className="sticky top-0 z-40 flex h-[60px] items-center gap-3 border-b border-[#e6eaf2] bg-white/95 px-5 backdrop-blur">
        <Link to="/" title="Voltar ao portal">
          <Logo suffix="Ferramentas" size="md" />
        </Link>
        <div className="ml-4 hidden items-center gap-2 rounded-full bg-[#f0f3fa] px-3 py-1.5 text-[11px] text-[#6f7889] sm:flex">
          <BookOpenCheck size={14} className="text-[#3f56c6]" />
          Auditoria, cálculo, recuperação e monitoramento
        </div>
        <Link
          to="/"
          className="ml-auto rounded border border-[#d7dce7] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#4b5568] transition hover:bg-[#f7f9fd]"
        >
          Portal
        </Link>
      </header>

      <main className="mx-auto w-full max-w-[1320px] px-5 py-8">
        <div className="rounded-2xl bg-gradient-to-br from-[#1d2b5c] via-[#2f469f] to-[#3f56c6] px-7 py-7 text-white shadow-[0_18px_40px_-22px_rgba(20,35,100,0.8)]">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">
            Ferramentas da plataforma
          </span>
          <h1 className="mt-1 font-display text-[28px] font-bold leading-tight">
            O sistema de auditoria fiscal, do arquivo ao resultado
          </h1>
          <p className="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-white/75">
            Importe SPED, ECD, ECF, XML e folha; audite 100% da base, cruze obrigações,
            recupere créditos e monte o relatório. As ferramentas abaixo já executam o
            trabalho e entregam números, tabelas e arquivos prontos.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[10.5px] text-white/70">
            <span className="rounded-full bg-white/10 px-3 py-1">9 produtos integrados</span>
            <span className="rounded-full bg-white/10 px-3 py-1">
              Cálculo, conferência, cruzamento e geração de arquivos
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1">Dados de demonstração</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[240px] flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa1ad]" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar ferramenta, tributo ou análise…"
              className="h-10 w-full rounded-lg border border-[#dbe1ec] bg-white pl-9 pr-3 text-[12px] text-[#2f3b57] shadow-sm outline-none placeholder:text-[#a6adba] focus:border-[#8fa4dc]"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10.5px] text-[#8b93a5]">
            <SlidersHorizontal size={13} /> {filtradas.length} resultado(s)
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {["Todas", ...gruposRotinas].map((g) => (
            <button
              key={g}
              onClick={() => setGrupo(g)}
              className={`rounded-full border px-3 py-1 text-[10.5px] font-semibold transition ${
                grupo === g
                  ? "border-[#3f56c6] bg-[#3f56c6] text-white"
                  : "border-[#dbe1ec] bg-white text-[#5f6779] hover:border-[#a9b9ec]"
              }`}
            >
              {g}
              <span className={`ml-1.5 ${grupo === g ? "text-white/60" : "text-[#9aa1ad]"}`}>
                {g === "Todas" ? rotinas.length : rotinas.filter((r) => r.grupo === g).length}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-7">
          {porGrupo.map(([g, lista]) => (
            <section key={g}>
              <div className="mb-2.5 flex items-center gap-2">
                <span
                  className="size-2 rounded-full"
                  style={{ background: corGrupo[g] ?? "#3f56c6" }}
                />
                <h2 className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#4b5568]">
                  {g}
                </h2>
                <span className="text-[10px] text-[#9aa1ad]">{lista.length} ferramenta(s)</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {lista.map((r) => (
                  <Link
                    key={r.slug}
                    to={`/tarefas/${r.slug}`}
                    className="group flex flex-col rounded-xl border border-[#e3e8f1] bg-white p-4 shadow-[0_1px_2px_rgba(20,30,70,0.05)] transition hover:-translate-y-0.5 hover:border-[#b9c8ee] hover:shadow-[0_12px_28px_-18px_rgba(30,50,120,0.6)]"
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className="grid size-7 shrink-0 place-items-center rounded-full text-white"
                        style={{ background: corGrupo[g] ?? "#3f56c6" }}
                      >
                        <GroupIcon grupo={g} size={13} />
                      </span>
                      <h3 className="text-[12.5px] font-bold leading-snug text-[#2f3b57] group-hover:text-[#2f4bb8]">
                        {r.title}
                      </h3>
                    </div>
                    <p className="mt-2 line-clamp-3 text-[10.5px] leading-relaxed text-[#7c8496]">
                      {r.resumo}
                    </p>
                    <div className="mt-3 rounded-lg bg-[#f6f8fd] px-3 py-2">
                      <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-[#8b93a5]">
                        Resultado esperado
                      </span>
                      <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#5f6779]">
                        {r.entrega}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#3f56c6]">
                      Abrir ferramenta
                      <ArrowRight size={12} className="transition group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
          {!filtradas.length && (
            <div className="rounded-xl border border-dashed border-[#d7dce7] bg-white py-16 text-center text-[12px] text-[#8b93a5]">
              Nenhuma ferramenta encontrada. Tente outro termo ou remova o filtro de produto.
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-[#e6eaf2] bg-white px-5 py-3 text-center text-[10px] text-[#9aa1ad]">
        © 2024 e-Auditoria · Demonstração não oficial · Dados mascarados
      </footer>
    </div>
  );
}
