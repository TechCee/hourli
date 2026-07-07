/** Tenant plans. Assigned from the control-plane Deployment Hub. */

export type PlanId = "starter" | "growth" | "scale"

export interface PlanLimits {
  /** Max member accounts (admins + workers) in the org. */
  maxUsers: number
}

export interface PlanDef {
  id: PlanId
  label: string
  limits: PlanLimits
}

export const PLANS: Record<PlanId, PlanDef> = {
  starter: { id: "starter", label: "Starter", limits: { maxUsers: 10 } },
  growth: { id: "growth", label: "Growth", limits: { maxUsers: 50 } },
  scale: { id: "scale", label: "Scale", limits: { maxUsers: 500 } },
}

export const PLAN_LIST: readonly PlanDef[] = [PLANS.starter, PLANS.growth, PLANS.scale]
export const PLAN_IDS: readonly PlanId[] = PLAN_LIST.map((p) => p.id)

/** Resolve a plan by id, defaulting to `starter` for unknown/missing values. */
export function planFor(plan: string | null | undefined): PlanDef {
  return (plan && PLANS[plan as PlanId]) || PLANS.starter
}

export function planLabel(plan: string | null | undefined): string {
  return planFor(plan).label
}
