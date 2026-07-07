import { test } from "node:test"
import assert from "node:assert/strict"
import { evaluateTenantAccess } from "../src/lib/tenancy/access.ts"

const orgA = { id: "org-a", status: "active" }
const orgAsuspended = { id: "org-a", status: "suspended" }

test("evaluateTenantAccess — non-tenant hosts always allowed", () => {
  assert.deepEqual(evaluateTenantAccess("marketing", null, { organisationId: null }), { ok: true })
  assert.deepEqual(evaluateTenantAccess("admin", null, { organisationId: "x" }), { ok: true })
  assert.deepEqual(evaluateTenantAccess("unknown", orgA, { organisationId: "org-a" }), { ok: true })
})

test("evaluateTenantAccess — unknown subdomain → workspace_not_found", () => {
  assert.deepEqual(evaluateTenantAccess("tenant", null, { organisationId: "org-a" }), {
    ok: false,
    error: "workspace_not_found",
  })
})

test("evaluateTenantAccess — suspended org → workspace_suspended", () => {
  assert.deepEqual(evaluateTenantAccess("tenant", orgAsuspended, { organisationId: "org-a" }), {
    ok: false,
    error: "workspace_suspended",
  })
})

test("evaluateTenantAccess — no org on profile → invite_required", () => {
  assert.deepEqual(evaluateTenantAccess("tenant", orgA, { organisationId: null }), {
    ok: false,
    error: "invite_required",
  })
})

test("evaluateTenantAccess — user of A on B's subdomain → wrong_workspace", () => {
  assert.deepEqual(evaluateTenantAccess("tenant", orgA, { organisationId: "org-b" }), {
    ok: false,
    error: "wrong_workspace",
  })
})

test("evaluateTenantAccess — matching org → ok", () => {
  assert.deepEqual(evaluateTenantAccess("tenant", orgA, { organisationId: "org-a" }), { ok: true })
})
