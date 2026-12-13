import { SignIn } from "@clerk/clerk-react";
import { ShieldCheck, LayoutGrid } from "lucide-react";
import { useLocation } from "react-router-dom";
import Logo from "../components/Logo";

export default function Login() {
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || "/";

  return (
    <div className="login-bg flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Logo suffix="AUDITORIA" variant="light" size="sm" className="tracking-[0.14em]" />
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
        <div className="mx-auto max-w-md">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/85">
              <ShieldCheck size={13} />
              Acesso restrito — contas criadas pelo admin
            </div>
            <h1 className="font-display text-[27px] font-bold leading-tight text-white sm:text-[31px]">
              Entrar no e-Auditoria
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-white/75">
              Use o e-mail e senha fornecidos pelo administrador do sistema.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-6 shadow-[0_6px_20px_-10px_rgba(10,18,60,0.35)]">
            <SignIn
              routing="path"
              path="/login"
              forceRedirectUrl={from}
              appearance={{
                elements: {
                  formButtonPrimary: "bg-emerald-600 hover:bg-emerald-700 w-full",
                  card: "shadow-none border-0 bg-transparent",
                  formFieldInput: "bg-white/5 border-white/10 focus:border-emerald-500",
                  formFieldLabel: "text-white/90",
                  formFieldAction: "text-emerald-400 hover:text-emerald-300",
                  footer: "border-0",
                  footerActionLink: "text-emerald-400 hover:text-emerald-300",
                },
                variables: {
                  colorBackground: "transparent",
                  colorInputBackground: "rgba(255,255,255,0.05)",
                  colorInputText: "white",
                },
              }}
            />
          </div>

          <div className="mt-6 text-center text-[11px] text-white/50">
            <LayoutGrid size={12} className="inline" />
            <span className="ml-1"> e-Auditoria &copy; 2024 — Demonstração não oficial</span>
          </div>
        </div>
      </main>
    </div>
  );
}