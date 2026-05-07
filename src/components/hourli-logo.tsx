import { cn } from "@/lib/utils"

interface HourliLogoProps {
  className?: string
  size?: "sm" | "md" | "lg" | "xl"
  light?: boolean
}

const sizes = {
  sm: { fontSize: "1.25rem", letterSpacing: "-0.05em" },
  md: { fontSize: "1.7rem",  letterSpacing: "-0.05em" },
  lg: { fontSize: "2.6rem",  letterSpacing: "-0.06em" },
  xl: { fontSize: "4.5rem",  letterSpacing: "-0.06em" },
}

export function HourliLogo({ className, size = "md", light = false }: HourliLogoProps) {
  const { fontSize, letterSpacing } = sizes[size]

  return (
    <span
      className={cn("select-none leading-none", className)}
      style={{ fontFamily: "var(--font-syne)", fontWeight: 800, fontSize, letterSpacing }}
    >
      <span style={{ color: light ? "rgba(255,255,255,0.92)" : "var(--foreground)" }}>hour</span>
      <span style={{ color: "var(--primary)" }}>li</span>
    </span>
  )
}
