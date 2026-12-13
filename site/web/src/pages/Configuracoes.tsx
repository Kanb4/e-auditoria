import { Link } from "react-router-dom";
import { useAuthContext } from "../auth/AuthProvider";
import { ShieldCheck, User, Key, Palette, Bell, Database, LogOut, Save, Loader2 } from "lucide-react";
import Logo from "../components/Logo";
import { useState } from "react";

export default function Configuracoes() {
  const { user, signOut } = useAuthContext();
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    theme: "system",
    notifications: true,
    autoSave: true,
    language: "pt-BR",
  });

  const handleSave = async () => {
    setSaving(true);
    localStorage.setItem("userSettings", JSON.stringify(settings));
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
  };

  return (
    <div className="portal-bg flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Logo suffix="AUDITORIA" variant="light" size="sm" className="tracking-[0.14em]" />
        <div className="flex items-center gap-1.5 text-white/85">
          <Link to="/" className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/90 transition hover:bg-white/20 sm:flex">
            <ShieldCheck size={14} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-16">
        <div className="mx-auto mt-6 max-w-3xl text-center">
          <h1 className="font-display text-[27px] font-bold leading-tight text-white sm:text-[31px]">
            Configurações
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-[13.5px] leading-relaxed text-white/75">
            Gerencie sua conta, preferências e integrações.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-3xl space-y-6">
          <section className="rounded-lg bg-white/5 p-5 ring-1 ring-white/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-blue-500/10">
                <User size={18} className="text-blue-400" />
              </div>
              <h2 className="font-display text-[17px] font-bold text-white">Perfil</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="size-16 rounded-full bg-emerald-600/20 flex items-center justify-center">
                  <span className="font-display text-[21px] font-bold text-emerald-400">
                    {user?.firstName?.[0] || user?.emailAddresses[0]?.emailAddress?.[0] || "U"}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-white">{user?.fullName || "Usuário"}</p>
                  <p className="text-[12px] text-white/60">{user?.emailAddresses[0]?.emailAddress || "N/A"}</p>
                  <p className="text-[10px] text-white/50 mt-1">ID: {user?.id || "N/A"}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-white/60">Conta gerenciada pelo administrador</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  Ativa
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-lg bg-white/5 p-5 ring-1 ring-white/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-violet-500/10">
                <Palette size={18} className="text-violet-400" />
              </div>
              <h2 className="font-display text-[17px] font-bold text-white">Aparência</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium text-white/80 mb-2">Tema</label>
                <select
                  value={settings.theme}
                  onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                  className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-white placeholder-white/40 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="system">Sistema (padrão)</option>
                  <option value="dark">Escuro</option>
                  <option value="light">Claro</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-white/80 mb-2">Idioma</label>
                <select
                  value={settings.language}
                  onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                  className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-white placeholder-white/40 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="pt-BR">Português (Brasil)</option>
                  <option value="en-US">English (US)</option>
                  <option value="es-ES">Español</option>
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-lg bg-white/5 p-5 ring-1 ring-white/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10">
                <Bell size={18} className="text-amber-400" />
              </div>
              <h2 className="font-display text-[17px] font-bold text-white">Notificações & Dados</h2>
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })}
                  className="size-4 rounded border-white/20 bg-white/5 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-white/90">Notificações de conclusão de tarefas</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoSave}
                  onChange={(e) => setSettings({ ...settings, autoSave: e.target.checked })}
                  className="size-4 rounded border-white/20 bg-white/5 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-white/90">Salvar automaticamente histórico e preferências</span>
              </label>
            </div>
          </section>

          <section className="rounded-lg bg-white/5 p-5 ring-1 ring-white/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Key size={18} className="text-emerald-400" />
              </div>
              <h2 className="font-display text-[17px] font-bold text-white">Integrações (Admin)</h2>
            </div>
            <div className="space-y-3 text-[12px] text-white/70">
              <p>As chaves de API são configuradas pelo administrador no backend:</p>
              <ul className="ml-4 space-y-1 list-disc">
                <li>Gemini API Key (LLM + Embeddings)</li>
                <li>Clerk Publishable Key (Auth)</li>
                <li>Render/Railway Backend URL</li>
              </ul>
              <p className="mt-2 text-[11px] text-white/50">Variáveis de ambiente: <code className="bg-white/5 px-1.5 py-0.5 rounded">VITE_CLERK_PUBLISHABLE_KEY</code>, <code className="bg-white/5 px-1.5 py-0.5 rounded">VITE_API_URL</code></p>
            </div>
          </section>

          <section className="rounded-lg bg-white/5 p-5 ring-1 ring-white/10 border border-emerald-500/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Database size={18} className="text-emerald-400" />
              </div>
              <h2 className="font-display text-[17px] font-bold text-white">Dados Locais</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-[11.5px] font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {saving ? "Salvando..." : "Salvar preferências"}
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[10.5px] font-semibold text-white/80 transition hover:bg-white/20"
              >
                <Database size={13} />
                Exportar dados locais
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/50 bg-red-500/10 px-3 py-2 text-[10.5px] font-semibold text-red-400 transition hover:bg-red-500/20"
              >
                <LogOut size={13} />
                Limpar cache local
              </button>
            </div>
          </section>

          <section className="rounded-lg bg-white/5 p-5 ring-1 ring-white/10 border border-red-500/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-red-500/10">
                <LogOut size={18} className="text-red-400" />
              </div>
              <h2 className="font-display text-[17px] font-bold text-white">Zona de Perigo</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => signOut()}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/50 bg-red-500/10 px-4 py-2 text-[11.5px] font-bold text-red-400 transition hover:bg-red-500/20"
              >
                <LogOut size={13} />
                Sair da conta
              </button>
              <span className="text-[11px] text-white/50">Sua sessão será encerrada. Dados locais mantidos.</span>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-white/10 bg-black/10 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-[11px] text-white/55 sm:flex-row">
          <span>© 2024 e-Auditoria. Todos os direitos reservados. Demonstração não oficial.</span>
          <span className="flex items-center gap-3">
            <span className="size-1.5 rounded-full bg-emerald-300" />
            Ambiente de demonstração
          </span>
        </div>
      </footer>
    </div>
  );
}