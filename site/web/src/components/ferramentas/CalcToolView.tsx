import { useMemo, useState } from "react";
import { RotateCcw, Download, Sparkles } from "lucide-react";
import type { CalcTool, Field } from "../../lib/tools";
import { brl, money, num } from "../../lib/tools";

function baixar(nome: string, conteudo: string) {
  const blob = new Blob([conteudo], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

function campoVazio(f: Field) {
  if (f.type === "flag") return "false";
  return "";
}

export default function CalcToolView({
  tool,
  preset,
}: {
  tool: CalcTool;
  preset?: Record<string, string>;
}) {
  const inicial = useMemo(() => {
    const base: Record<string, string> = { ...tool.defaults };
    if (preset) for (const [k, v] of Object.entries(preset)) if (k in base) base[k] = v;
    return base;
  }, [tool, preset]);

  const [values, setValues] = useState<Record<string, string>>(inicial);
  const resultado = useMemo(() => {
    try {
      return tool.compute(values);
    } catch {
      return { metrics: [], notes: ["Não foi possível calcular com os valores informados."] };
    }
  }, [tool, values]);

  function set(key: string, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function limpar() {
    const v: Record<string, string> = {};
    for (const f of tool.fields) v[f.key] = campoVazio(f);
    setValues(v);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
      {/* entrada */}
      <section className="rounded-xl border border-[#e2e7f0] bg-white p-5 shadow-[0_1px_2px_rgba(20,30,70,0.06)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#5b6478]">
            Dados do cálculo
          </h2>
          <div className="flex gap-1.5">
            <button
              onClick={() => setValues(inicial)}
              className="inline-flex items-center gap-1 rounded border border-[#d7dce7] bg-white px-2 py-1 text-[10.5px] font-semibold text-[#5f6779] transition hover:bg-[#f7f9fd]"
            >
              <RotateCcw size={11} />
              Exemplo
            </button>
            <button
              onClick={limpar}
              className="rounded border border-[#d7dce7] bg-white px-2 py-1 text-[10.5px] font-semibold text-[#8b93a5] transition hover:bg-[#f7f9fd]"
            >
              Limpar
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {tool.fields.map((f) => (
            <label
              key={f.key}
              className={f.width === "full" || f.type === "textarea" ? "col-span-2" : ""}
            >
              <span className="mb-1 block text-[10.5px] font-semibold text-[#6f7889]">
                {f.label}
              </span>
              {f.type === "select" ? (
                <select
                  value={values[f.key] ?? ""}
                  onChange={(e) => set(f.key, e.target.value)}
                  className="h-9 w-full rounded border border-[#d5dbe6] bg-white px-2 text-[12px] text-[#2f3b57] outline-none focus:border-[#8fa4dc]"
                >
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.type === "flag" ? (
                <button
                  onClick={() => set(f.key, values[f.key] === "true" ? "false" : "true")}
                  className={`flex h-9 w-full items-center gap-2 rounded border px-2 text-[11.5px] font-medium transition ${
                    values[f.key] === "true"
                      ? "border-[#5bbf50] bg-[#f1fbef] text-[#3f8f38]"
                      : "border-[#d5dbe6] bg-white text-[#7c8496]"
                  }`}
                >
                  <span
                    className={`grid size-4 place-items-center rounded border ${
                      values[f.key] === "true"
                        ? "border-[#4aa83f] bg-[#5cc24f] text-white"
                        : "border-[#b9c2d4]"
                    }`}
                  >
                    {values[f.key] === "true" ? "✓" : ""}
                  </span>
                  {values[f.key] === "true" ? "Incluída" : "Não incluída"}
                </button>
              ) : f.type === "textarea" ? (
                <textarea
                  value={values[f.key] ?? ""}
                  onChange={(e) => set(f.key, e.target.value)}
                  rows={3}
                  className="w-full rounded border border-[#d5dbe6] px-2 py-1.5 text-[12px] text-[#2f3b57] outline-none focus:border-[#8fa4dc]"
                />
              ) : f.type === "money" || f.type === "percent" ? (
                <div className="flex h-9 overflow-hidden rounded border border-[#d5dbe6] bg-white focus-within:border-[#8fa4dc]">
                  {f.type === "money" && (
                    <span className="grid place-items-center bg-[#f5f7fb] px-2 text-[10.5px] font-semibold text-[#8b93a5]">
                      R$
                    </span>
                  )}
                  <input
                    value={values[f.key] ?? ""}
                    onChange={(e) => set(f.key, e.target.value)}
                    inputMode="decimal"
                    className="min-w-0 flex-1 px-2 text-[12px] text-[#2f3b57] outline-none"
                  />
                  {f.type === "percent" && (
                    <span className="grid place-items-center bg-[#f5f7fb] px-2 text-[10.5px] font-semibold text-[#8b93a5]">
                      %
                    </span>
                  )}
                </div>
              ) : (
                <input
                  value={values[f.key] ?? ""}
                  onChange={(e) => set(f.key, e.target.value)}
                  inputMode={f.type === "number" ? "numeric" : "text"}
                  className="h-9 w-full rounded border border-[#d5dbe6] px-2 text-[12px] text-[#2f3b57] outline-none focus:border-[#8fa4dc]"
                />
              )}
              {f.hint && (
                <span className="mt-1 block text-[9.5px] leading-snug text-[#9aa1ad]">{f.hint}</span>
              )}
            </label>
          ))}
        </div>

        <div className="mt-5 rounded-lg bg-[#f6f8fd] p-3 text-[10.5px] leading-relaxed text-[#6f7889]">
          <span className="font-semibold text-[#4a5265]">Cálculo ao vivo.</span> O resultado é
          atualizado a cada alteração. Use <span className="font-semibold">Exemplo</span> para
          recarregar os valores de partida.
        </div>
      </section>

      {/* saída */}
      <section className="min-w-0 space-y-4">
        <div className="rounded-xl border border-[#e2e7f0] bg-white p-5 shadow-[0_1px_2px_rgba(20,30,70,0.06)]">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles size={15} className="text-[#3f56c6]" />
            <h2 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#5b6478]">
              Resultado
            </h2>
            <span className="ml-auto rounded-full bg-[#eef9ec] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#3f9a36]">
              Executado
            </span>
          </div>

          {resultado.metrics.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {resultado.metrics.map((m) => (
                <div
                  key={m.label}
                  className={`rounded-lg border p-3 ${
                    m.tone === "good"
                      ? "border-[#cfe9cb] bg-[#f6fcf4]"
                      : m.tone === "bad"
                        ? "border-[#f0c9c7] bg-[#fdf6f5]"
                        : m.tone === "warn"
                          ? "border-[#f0dfb8] bg-[#fffaf0]"
                          : "border-[#e2e7f0] bg-[#fafbfe]"
                  }`}
                >
                  <div className="text-[9.5px] font-bold uppercase leading-tight tracking-[0.06em] text-[#8b93a5]">
                    {m.label}
                  </div>
                  <div
                    className={`mt-1 text-[15px] font-bold leading-tight ${
                      m.tone === "good"
                        ? "text-[#2f8a27]"
                        : m.tone === "bad"
                          ? "text-[#c04a45]"
                          : "text-[#2f3b57]"
                    }`}
                  >
                    {m.value}
                  </div>
                  {m.hint && <div className="mt-0.5 text-[9.5px] leading-snug text-[#8b93a5]">{m.hint}</div>}
                </div>
              ))}
            </div>
          )}

          {resultado.tables?.map((t, i) => (
            <div key={i} className="mt-5">
              {t.title && (
                <h3 className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6f7889]">
                  {t.title}
                </h3>
              )}
              <div className="overflow-x-auto rounded border border-[#e6eaf2]">
                <table className="w-full min-w-[520px] text-[11.5px]">
                  <thead className="bg-[#f1f4f9] text-[#5f6779]">
                    <tr>
                      {t.columns.map((c, ci) => (
                        <th
                          key={c}
                          className={`px-2.5 py-2 font-semibold ${
                            t.align?.[ci] === "right"
                              ? "text-right"
                              : t.align?.[ci] === "center"
                                ? "text-center"
                                : "text-left"
                          }`}
                        >
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {t.data.map((r, ri) => (
                      <tr key={ri} className="border-t border-[#edf0f5] odd:bg-white even:bg-[#fbfcfe]">
                        {r.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`px-2.5 py-1.5 text-[#39456b] ${
                              t.align?.[ci] === "right"
                                ? "text-right tabular-nums"
                                : t.align?.[ci] === "center"
                                  ? "text-center"
                                  : "text-left"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {!!resultado.notes?.length && (
            <ul className="mt-4 space-y-1.5 border-t border-[#edf0f5] pt-3">
              {resultado.notes.map((n, i) => (
                <li key={i} className="flex gap-2 text-[10.5px] leading-relaxed text-[#6f7889]">
                  <span className="mt-1 size-1 shrink-0 rounded-full bg-[#8fa4dc]" />
                  {n}
                </li>
              ))}
            </ul>
          )}

          {!!resultado.downloads?.length && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#edf0f5] pt-3">
              {resultado.downloads.map((d) => (
                <button
                  key={d.name}
                  onClick={() => baixar(d.name, d.content)}
                  className="inline-flex items-center gap-1.5 rounded bg-[#3f56c6] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#3347ab]"
                >
                  <Download size={12} />
                  {d.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export function MiniField({
  label,
  value,
  onChange,
  type = "text",
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: "text" | "number" | "select";
  options?: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-semibold text-[#6f7889]">{label}</span>
      {type === "select" ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-full rounded border border-[#d5dbe6] bg-white px-2 text-[11.5px] outline-none focus:border-[#8fa4dc]"
        >
          {options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          inputMode={type === "number" ? "decimal" : "text"}
          className="h-8 w-full rounded border border-[#d5dbe6] px-2 text-[11.5px] outline-none focus:border-[#8fa4dc]"
        />
      )}
    </label>
  );
}

export { baixar, brl, money, num };
