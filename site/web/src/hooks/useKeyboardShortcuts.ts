import { useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

export function useKeyboardShortcuts() {
  const navigate = useNavigate();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      if (modifier && e.shiftKey && e.key === "K") {
        e.preventDefault();
        const chatButton = document.querySelector('[aria-label="Abrir assistente"], button:has(svg.lucide-sparkles)');
        if (chatButton instanceof HTMLElement) chatButton.click();
      }

      if (modifier && e.key === "k") {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="Buscar"], input[placeholder*="Pesquisar"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        } else {
          navigate("/tarefas");
        }
      }

      if (e.key === "Escape") {
        const modals = document.querySelectorAll('[role="dialog"], .fixed.inset-0, .fixed.bottom-24');
        modals.forEach((m) => {
          const closeBtn = m.querySelector('button[aria-label="Fechar"], button:has(svg.lucide-x)');
          if (closeBtn instanceof HTMLElement) closeBtn.click();
        });
      }

      if (modifier && e.key === "/") {
        e.preventDefault();
        navigate("/ajuda");
      }
    },
    [navigate]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}