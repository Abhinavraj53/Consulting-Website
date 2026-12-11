export const LEAD_STATUSES = [
  "new",
  "interested",
  "not-interested",
  "follow-up",
  "callback",
  "converted",
] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]

export const LEAD_STATUS_META: Record<
  LeadStatus,
  {
    label: string
    badgeClass: string
    activeButtonClass: string
    idleButtonClass: string
  }
> = {
  new: {
    label: "New",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
    activeButtonClass: "border-slate-700 bg-slate-700 text-white",
    idleButtonClass:
      "border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50",
  },
  interested: {
    label: "Interested",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    activeButtonClass: "border-emerald-600 bg-emerald-600 text-white",
    idleButtonClass:
      "border-emerald-200 bg-emerald-50/60 text-emerald-700 hover:border-emerald-500 hover:bg-emerald-600 hover:text-white",
  },
  "not-interested": {
    label: "Not Interested",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
    activeButtonClass: "border-rose-600 bg-rose-600 text-white",
    idleButtonClass:
      "border-rose-200 bg-rose-50/60 text-rose-700 hover:border-rose-500 hover:bg-rose-600 hover:text-white",
  },
  "follow-up": {
    label: "Follow Up",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    activeButtonClass: "border-amber-500 bg-amber-500 text-white",
    idleButtonClass:
      "border-amber-200 bg-amber-50/60 text-amber-800 hover:border-amber-500 hover:bg-amber-500 hover:text-white",
  },
  callback: {
    label: "Call Back",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-700",
    activeButtonClass: "border-sky-600 bg-sky-600 text-white",
    idleButtonClass:
      "border-sky-200 bg-sky-50/60 text-sky-700 hover:border-sky-500 hover:bg-sky-600 hover:text-white",
  },
  converted: {
    label: "Converted",
    badgeClass: "border-violet-200 bg-violet-50 text-violet-700",
    activeButtonClass: "border-violet-600 bg-violet-600 text-white",
    idleButtonClass:
      "border-violet-200 bg-violet-50/60 text-violet-700 hover:border-violet-500 hover:bg-violet-600 hover:text-white",
  },
}

export function isLeadStatus(value: unknown): value is LeadStatus {
  return (
    typeof value === "string" &&
    (LEAD_STATUSES as readonly string[]).includes(value)
  )
}
