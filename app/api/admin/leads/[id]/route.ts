import { NextRequest, NextResponse } from "next/server"
import { isAdminAuthenticated } from "@/lib/admin-auth"
import { isLeadStatus } from "@/lib/lead-status"
import { deleteLead, updateLeadStatus } from "@/lib/leads"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const origin = request.headers.get("origin")
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
  }

  try {
    const { id } = await context.params
    const body = (await request.json()) as { status?: unknown }

    if (!isLeadStatus(body?.status)) {
      return NextResponse.json({ error: "Invalid lead status" }, { status: 400 })
    }

    const updated = await updateLeadStatus(id, body.status)

    if (!updated) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, status: body.status })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update lead status"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const origin = request.headers.get("origin")
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
  }

  try {
    const { id } = await context.params
    const deleted = await deleteLead(id)

    if (!deleted) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete lead"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
