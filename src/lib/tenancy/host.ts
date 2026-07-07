/**
 * Pure, edge-safe host parsing — no DB, no Next imports. Safe to call from the
 * proxy (middleware) with zero latency and from unit tests.
 *
 * Three host classes are decided purely from the Host header:
 *   marketing — apex, www, previews, foreign/unrecognised hosts
 *   admin     — the `admin.<root>` control-plane alias
 *   tenant    — any other `<sub>.<root>` (the white-labelled workspace)
 *   unknown   — blank / malformed host only
 */

export type HostKind = "marketing" | "admin" | "tenant" | "unknown"

export interface ParsedHost {
  kind: HostKind
  /** Tenant subdomain (left of the root), or null. May contain nested labels. */
  subdomain: string | null
  /** Host without port, lowercased. */
  host: string
}

/** Root domain: `NEXT_PUBLIC_ROOT_DOMAIN` in prod, `lvh.me` locally
 *  (`*.lvh.me` resolves to 127.0.0.1 so tenant subdomains work in dev). */
export function configuredRootDomain(): string {
  return (process.env.NEXT_PUBLIC_ROOT_DOMAIN || "lvh.me").toLowerCase().split(":")[0]
}

function stripPort(host: string): string {
  return host.split(":")[0]
}

export function parseHost(hostHeader: string | null | undefined): ParsedHost {
  const raw = (hostHeader ?? "").trim().toLowerCase()
  if (!raw) return { kind: "unknown", subdomain: null, host: "" }

  const host = stripPort(raw)
  const root = configuredRootDomain()

  // Vercel previews and bare localhost / loopback are marketing, never tenants.
  if (host.endsWith(".vercel.app")) return { kind: "marketing", subdomain: null, host }
  if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0") {
    return { kind: "marketing", subdomain: null, host }
  }

  // Which base does this host hang off? The configured root, or `localhost`
  // for the `<sub>.localhost:3000` local-dev convention.
  let base: string | null = null
  if (host === root || host.endsWith("." + root)) base = root
  else if (host === "localhost" || host.endsWith(".localhost")) base = "localhost"

  // Foreign / unrecognised host → marketing (fail toward the public site).
  if (base === null) return { kind: "marketing", subdomain: null, host }

  // Apex of the base is marketing.
  if (host === base) return { kind: "marketing", subdomain: null, host }

  const label = host.slice(0, host.length - base.length - 1)
  if (label === "" || label === "www") return { kind: "marketing", subdomain: null, host }
  if (label === "admin") return { kind: "admin", subdomain: null, host }

  return { kind: "tenant", subdomain: label, host }
}

/**
 * Best-effort apex domain used to build tenant URLs / show links. Prefers the
 * configured root; otherwise derives from the request host, defaulting to the
 * dev root.
 */
export function rootDomain(hostHeader: string | null | undefined): string {
  const configured = process.env.NEXT_PUBLIC_ROOT_DOMAIN
  if (configured) return configured

  const raw = hostHeader ?? ""
  const host = stripPort(raw.toLowerCase())
  if (!host || host === "localhost" || /^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    return raw || "lvh.me"
  }
  const parts = host.split(".")
  if (parts.length <= 2) return host
  return parts.slice(-2).join(".")
}

/**
 * Normalises a colour to a lowercase `#rrggbb` hex string, or null if the input
 * is empty/invalid. Accepts 3- or 6-digit hex with or without `#`.
 */
export function normalizeHex(value: string | null | undefined): string | null {
  if (!value) return null
  let v = value.trim().toLowerCase()
  if (!v) return null
  if (v.startsWith("#")) v = v.slice(1)
  if (/^[0-9a-f]{3}$/.test(v)) {
    v = v.split("").map((c) => c + c).join("")
  }
  if (!/^[0-9a-f]{6}$/.test(v)) return null
  return "#" + v
}
