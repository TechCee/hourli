import type React from "react"

/** True if the hex colour has enough luminance to need dark text on top. */
export function isLightColor(hex: string): boolean {
  if (!hex.startsWith("#") || hex.length < 7) return true
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  return L > 0.179
}

/**
 * Returns a complete set of CSS custom-property overrides for a company's
 * branding. When a custom background is chosen the whole token set is
 * derived so that cards, sidebar, borders, and text are always consistent
 * regardless of the system's prefers-color-scheme setting.
 */
export function getBrandVars(
  primaryColor?: string | null,
  backgroundColor?: string | null,
): React.CSSProperties {
  const vars: Record<string, string> = {}

  if (primaryColor) {
    vars["--primary"] = primaryColor
    vars["--ring"]    = primaryColor
  }

  if (backgroundColor) {
    const light = isLightColor(backgroundColor)
    vars["--background"] = backgroundColor

    if (light) {
      vars["--foreground"]            = "#111827"
      vars["--card"]                  = "#ffffff"
      vars["--card-foreground"]       = "#111827"
      vars["--popover"]               = "#ffffff"
      vars["--popover-foreground"]    = "#111827"
      vars["--secondary"]             = "#f1f5f9"
      vars["--secondary-foreground"]  = "#111827"
      vars["--muted"]                 = "#f1f5f9"
      vars["--muted-foreground"]      = "#64748b"
      vars["--accent"]                = "#eff0fc"
      vars["--accent-foreground"]     = "#111827"
      vars["--border"]                = "#e2e8f0"
      vars["--input"]                 = "#e2e8f0"
      vars["--sidebar"]               = "#f8fafc"
      vars["--destructive"]           = "#ef4444"
      vars["--destructive-foreground"]= "#ffffff"
    } else {
      vars["--foreground"]            = "#f1f5f9"
      vars["--card"]                  = "#1e293b"
      vars["--card-foreground"]       = "#f1f5f9"
      vars["--popover"]               = "#1e293b"
      vars["--popover-foreground"]    = "#f1f5f9"
      vars["--secondary"]             = "#334155"
      vars["--secondary-foreground"]  = "#f1f5f9"
      vars["--muted"]                 = "#334155"
      vars["--muted-foreground"]      = "#94a3b8"
      vars["--accent"]                = "#334155"
      vars["--accent-foreground"]     = "#f1f5f9"
      vars["--border"]                = "#334155"
      vars["--input"]                 = "#334155"
      vars["--sidebar"]               = "#0f172a"
      vars["--destructive"]           = "#ef4444"
      vars["--destructive-foreground"]= "#f1f5f9"
    }
  }

  return vars as React.CSSProperties
}
