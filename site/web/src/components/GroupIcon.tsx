import {
  Calculator,
  DownloadCloud,
  FileSearch,
  FolderOpen,
  HandCoins,
  LifeBuoy,
  Radar,
  Search,
  Share2,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const icones: Record<string, LucideIcon> = {
  "e-Auditor": FileSearch,
  "e-Drive": FolderOpen,
  "e-Recuperador": HandCoins,
  "e-Multiplicador": Share2,
  "e-Consulta": Search,
  Calculador: Calculator,
  Monitoramento: Radar,
  "e-Capturador": DownloadCloud,
  "e-Atendimento": LifeBuoy,
};

export default function GroupIcon({
  grupo,
  size = 14,
  strokeWidth = 1.9,
  className,
}: {
  grupo: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const Icone = icones[grupo] ?? Wrench;
  return <Icone size={size} strokeWidth={strokeWidth} className={className} />;
}
