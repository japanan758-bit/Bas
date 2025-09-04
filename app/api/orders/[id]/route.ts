import { NextResponse } from "next/server"
import { z } from "zod"
import { getSupabaseServer } from "@/lib/supabase-server"

const statusSchema = z.object({ status: z.enum(["جديد", "قيد التجهيز", "تم التوصيل", "ملغي"]) })

export async function PATCH(_req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id)
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 })

  let payload: unknown
  try {
    payload = await _req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = statusSchema.safeParse(payload)
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 400 })

  const supabase = getSupabaseServer()
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 500 })
  const { data, error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id)
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 })

  const supabase = getSupabaseServer()
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 500 })
  const { error } = await supabase.from("orders").delete().eq("id", id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
