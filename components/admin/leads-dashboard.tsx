"use client"

import { useMemo, useState } from "react"
import {
  Check,
  Clipboard,
  Mail,
  Phone,
  Search,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Users,
} from "lucide-react"
import { WhatsApp } from "@/components/consua/brand-icons"
import {
  LEAD_STATUS_META,
  LEAD_STATUSES,
  type LeadStatus,
} from "@/lib/lead-status"

export type AdminLead = {
  id: string
  name: string
  email: string
  phone: string
  service: string
  message: string
  sources: string[]
  status: LeadStatus
  submissionCount: number
  createdAt: string
  updatedAt: string
}

export function LeadsDashboard({ leads: initialLeads }: { leads: AdminLead[] }) {
  const [leads, setLeads] = useState(initialLeads)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all")
  const [copied, setCopied] = useState("")
  const [updatingId, setUpdatingId] = useState("")
  const [deletingId, setDeletingId] = useState("")
  const [actionError, setActionError] = useState("")

  const statusCounts = useMemo(() => {
    const counts: Record<LeadStatus, number> = {
      new: 0,
      interested: 0,
      "not-interested": 0,
      "follow-up": 0,
      callback: 0,
      converted: 0,
    }
    for (const lead of leads) {
      counts[lead.status] = (counts[lead.status] ?? 0) + 1
    }
    return counts
  }, [leads])

  const filteredLeads = useMemo(() => {
    const term = query.trim().toLowerCase()
    return leads.filter((lead) => {
      if (statusFilter !== "all" && lead.status !== statusFilter) {
        return false
      }
      if (!term) return true
      return [
        lead.name,
        lead.phone,
        lead.email,
        lead.service,
        lead.sources.join(" "),
        LEAD_STATUS_META[lead.status].label,
      ].some((value) => value.toLowerCase().includes(term))
    })
  }, [leads, query, statusFilter])

  const copyNumber = async (phone: string) => {
    await navigator.clipboard.writeText(phone)
    setCopied(phone)
    window.setTimeout(() => setCopied(""), 1_500)
  }

  const updateStatus = async (lead: AdminLead, nextStatus: LeadStatus) => {
    if (lead.status === nextStatus) return

    setActionError("")
    setUpdatingId(lead.id)

    try {
      const response = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      })
      const result = (await response.json()) as {
        error?: string
        status?: LeadStatus
      }

      if (!response.ok) {
        throw new Error(result.error || "Unable to update lead status.")
      }

      setLeads((current) =>
        current.map((item) =>
          item.id === lead.id
            ? {
                ...item,
                status: result.status ?? nextStatus,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      )
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update lead status.",
      )
    } finally {
      setUpdatingId("")
    }
  }

  const deleteLead = async (lead: AdminLead) => {
    const confirmed = window.confirm(
      `Delete ${lead.name}'s lead permanently? This action cannot be undone.`,
    )
    if (!confirmed) return

    setActionError("")
    setDeletingId(lead.id)

    try {
      const response = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "DELETE",
      })
      const result = (await response.json()) as { error?: string }

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete this lead.")
      }

      setLeads((current) => current.filter((item) => item.id !== lead.id))
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete this lead.",
      )
    } finally {
      setDeletingId("")
    }
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-5">
          <Users className="h-5 w-5 text-primary" />
          <p className="mt-4 font-heading text-3xl font-extrabold text-navy">
            {leads.length}
          </p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            Unique phone numbers
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <ThumbsUp className="h-5 w-5 text-emerald-600" />
          <p className="mt-4 font-heading text-3xl font-extrabold text-navy">
            {statusCounts.interested}
          </p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            Interested leads
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <Clipboard className="h-5 w-5 text-primary" />
          <p className="mt-4 font-heading text-3xl font-extrabold text-navy">
            {leads.reduce((total, lead) => total + lead.submissionCount, 0)}
          </p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            Total form submissions
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5">
          <Mail className="h-5 w-5 text-primary" />
          <p className="mt-4 font-heading text-3xl font-extrabold text-navy">
            {leads.filter((lead) => lead.email).length}
          </p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            Leads with email
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-white shadow-[0_24px_70px_-55px_rgba(16,47,88,0.5)]">
        <div className="flex flex-col justify-between gap-4 border-b border-border p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-xl font-extrabold text-foreground">
              All website leads
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Duplicate numbers are combined into one lead.
            </p>
          </div>
          <label className="relative block w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, phone, service..."
              className="h-11 w-full rounded-xl border border-border bg-secondary pl-10 pr-4 text-sm outline-none focus:border-primary focus:bg-white"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-secondary/40 px-5 py-3">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
              statusFilter === "all"
                ? "border-navy bg-navy text-white"
                : "border-border bg-white text-foreground hover:border-navy/40"
            }`}
          >
            All ({leads.length})
          </button>
          {LEAD_STATUSES.map((status) => {
            const meta = LEAD_STATUS_META[status]
            const active = statusFilter === status
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                  active ? meta.activeButtonClass : meta.idleButtonClass
                }`}
              >
                {meta.label} ({statusCounts[status]})
              </button>
            )
          })}
        </div>

        {actionError ? (
          <p
            role="alert"
            className="border-b border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700"
          >
            {actionError}
          </p>
        ) : null}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1220px] text-left">
            <thead className="bg-secondary text-xs font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
              <tr>
                <th className="px-5 py-4">Lead</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Service / Message</th>
                <th className="px-5 py-4">Status &amp; Quick Mark</th>
                <th className="px-5 py-4">Source</th>
                <th className="px-5 py-4">Updated</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLeads.map((lead) => {
                const currentMeta = LEAD_STATUS_META[lead.status]
                const isUpdating = updatingId === lead.id

                return (
                  <tr
                    key={lead.id}
                    className="align-top transition-colors hover:bg-accent/35"
                  >
                    <td className="px-5 py-4">
                      <p className="font-heading text-sm font-extrabold text-foreground">
                        {lead.name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {lead.email || "No email"}
                      </p>
                      {lead.submissionCount > 1 && (
                        <span className="mt-2 inline-flex rounded-full bg-accent px-2.5 py-1 text-[0.68rem] font-extrabold text-accent-foreground">
                          {lead.submissionCount} submissions
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:+91${lead.phone}`}
                          className="font-heading text-sm font-extrabold text-navy hover:text-primary"
                        >
                          +91 {lead.phone}
                        </a>
                        <button
                          type="button"
                          onClick={() => copyNumber(lead.phone)}
                          aria-label={`Copy ${lead.phone}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-white text-muted-foreground transition-all hover:border-primary hover:text-navy"
                        >
                          {copied === lead.phone ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Clipboard className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="max-w-xs px-5 py-4">
                      <p className="text-sm font-bold text-foreground">
                        {lead.service || "General enquiry"}
                      </p>
                      <p className="mt-1 line-clamp-3 text-xs leading-5 text-muted-foreground">
                        {lead.message || "No message provided"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[0.68rem] font-extrabold ${currentMeta.badgeClass}`}
                      >
                        {currentMeta.label}
                      </span>
                      <div className="mt-2.5 flex max-w-[280px] flex-wrap gap-1.5">
                        {LEAD_STATUSES.map((status) => {
                          const meta = LEAD_STATUS_META[status]
                          const isActive = lead.status === status
                          return (
                            <button
                              key={status}
                              type="button"
                              disabled={isUpdating || deletingId === lead.id}
                              onClick={() => updateStatus(lead, status)}
                              aria-pressed={isActive}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[0.7rem] font-bold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                                isActive
                                  ? meta.activeButtonClass
                                  : meta.idleButtonClass
                              }`}
                            >
                              {status === "interested" && (
                                <ThumbsUp className="h-3 w-3" />
                              )}
                              {status === "not-interested" && (
                                <ThumbsDown className="h-3 w-3" />
                              )}
                              {meta.label}
                            </button>
                          )
                        })}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {lead.sources.map((source) => (
                          <span
                            key={source}
                            className="rounded-full bg-secondary px-2.5 py-1 text-[0.68rem] font-bold text-foreground"
                          >
                            {source.replaceAll("-", " ")}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">
                      {new Intl.DateTimeFormat("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(lead.updatedAt))}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={`tel:+91${lead.phone}`}
                          aria-label={`Call ${lead.name}`}
                          title="Call"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700 transition-all hover:-translate-y-0.5 hover:border-sky-600 hover:bg-sky-600 hover:text-white"
                        >
                          <Phone className="h-4 w-4" />
                        </a>
                        <a
                          href={`https://wa.me/91${lead.phone}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`WhatsApp ${lead.name}`}
                          title="WhatsApp"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition-all hover:-translate-y-0.5 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white"
                        >
                          <WhatsApp className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteLead(lead)}
                          disabled={deletingId === lead.id}
                          aria-label={`Delete ${lead.name}`}
                          title="Delete"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition-all hover:-translate-y-0.5 hover:border-red-500 hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2
                            className={`h-4 w-4 ${
                              deletingId === lead.id ? "animate-pulse" : ""
                            }`}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filteredLeads.length === 0 && (
          <div className="p-10 text-center text-sm text-muted-foreground">
            No leads match this search.
          </div>
        )}
      </div>
    </>
  )
}
