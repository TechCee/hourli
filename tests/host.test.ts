import { test } from "node:test"
import assert from "node:assert/strict"
import { parseHost } from "../src/lib/tenancy/host.ts"

function withRoot(root: string | undefined, fn: () => void) {
  const prev = process.env.NEXT_PUBLIC_ROOT_DOMAIN
  if (root === undefined) delete process.env.NEXT_PUBLIC_ROOT_DOMAIN
  else process.env.NEXT_PUBLIC_ROOT_DOMAIN = root
  try {
    fn()
  } finally {
    if (prev === undefined) delete process.env.NEXT_PUBLIC_ROOT_DOMAIN
    else process.env.NEXT_PUBLIC_ROOT_DOMAIN = prev
  }
}

test("parseHost — configured root (myapp.com)", () => {
  withRoot("myapp.com", () => {
    assert.deepEqual(parseHost("myapp.com"), { kind: "marketing", subdomain: null, host: "myapp.com" })
    assert.equal(parseHost("www.myapp.com").kind, "marketing")
    assert.deepEqual(parseHost("admin.myapp.com"), { kind: "admin", subdomain: null, host: "admin.myapp.com" })

    // tenant
    assert.deepEqual(parseHost("acme.myapp.com"), { kind: "tenant", subdomain: "acme", host: "acme.myapp.com" })

    // nested labels
    assert.equal(parseHost("a.b.myapp.com").kind, "tenant")
    assert.equal(parseHost("a.b.myapp.com").subdomain, "a.b")

    // port stripped
    assert.equal(parseHost("acme.myapp.com:443").subdomain, "acme")

    // case-insensitive
    assert.equal(parseHost("ACME.MyApp.com").subdomain, "acme")
  })
})

test("parseHost — localhost dev convention", () => {
  withRoot("myapp.com", () => {
    assert.equal(parseHost("localhost").kind, "marketing")
    assert.equal(parseHost("localhost:3000").kind, "marketing")
    assert.deepEqual(parseHost("demo.localhost:3000"), {
      kind: "tenant",
      subdomain: "demo",
      host: "demo.localhost",
    })
    assert.equal(parseHost("admin.localhost:3000").kind, "admin")
    assert.equal(parseHost("www.localhost").kind, "marketing")
  })
})

test("parseHost — lvh.me fallback when root unset", () => {
  withRoot(undefined, () => {
    assert.equal(parseHost("lvh.me").kind, "marketing")
    assert.deepEqual(parseHost("demo.lvh.me"), { kind: "tenant", subdomain: "demo", host: "demo.lvh.me" })
    assert.equal(parseHost("admin.lvh.me").kind, "admin")
  })
})

test("parseHost — previews, unknown domains, blank host", () => {
  withRoot("myapp.com", () => {
    // Vercel previews are never tenants
    assert.equal(parseHost("my-app-git-branch.vercel.app").kind, "marketing")
    // foreign / unrecognised host → marketing
    assert.equal(parseHost("someoneelse.com").kind, "marketing")
    assert.equal(parseHost("acme.otherroot.com").kind, "marketing")
    // blank / missing host → unknown
    assert.deepEqual(parseHost(""), { kind: "unknown", subdomain: null, host: "" })
    assert.equal(parseHost(null).kind, "unknown")
    assert.equal(parseHost(undefined).kind, "unknown")
  })
})
