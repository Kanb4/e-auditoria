type Props = {
  suffix: string;
  variant?: "grad" | "light" | "solid";
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizes: Record<NonNullable<Props["size"]>, string> = {
  sm: "text-[18px]",
  md: "text-[24px]",
  lg: "text-[30px]",
};

export default function Logo({ suffix, variant = "grad", className = "", size = "md" }: Props) {
  const tone =
    variant === "light" ? "logo--light" : variant === "solid" ? "text-[#4057c7]" : "logo--grad";
  return (
    <span className={`logo ${tone} ${sizes[size]} ${className}`} aria-label={`e-${suffix}`}>
      <span className="logo-e">ë</span>
      <span className="logo-sep">-</span>
      <span>{suffix}</span>
    </span>
  );
}
