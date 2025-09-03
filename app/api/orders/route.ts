import { NextResponse } from "next/server"
import { z } from "zod"
import { getSupabaseServer } from "@/lib/supabase-server"

const orderSchema = z.object({
  customer_name: z.string().min(2).max(100),
  customer_phone: z.string().regex(/^01\d{9}$/),
  customer_address: z.string().min(5).max(300),
  customer_notes: z.string().max(500).optional().nullable(),
})

type RateEntry = { count: number; ts: number }
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT = 5
const rateMap = new Map<string, RateEntry>()

function rateLimited(ip: string) {
  const now = Date.now()
  const e = rateMap.get(ip)
  if (!e || now - e.ts > RATE_WINDOW_MS) {
    rateMap.set(ip, { count: 1, ts: now })
    return false
  }
  e.count += 1
  e.ts = now
  if (e.count > RATE_LIMIT) return true
  return false
}

export async function GET() {
  const supabase = getSupabaseServer()
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 500 })
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0] || "unknown"
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  let payload: unknown
  try {
    payload = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = orderSchema.safeParse(payload)
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 })
  }

  const insertData = {
    ...parsed.data,
    product_name: "سيروم كيكه",
    product_price: 350,
    status: "جديد" as const,
  }

  const supabase = getSupabaseServer()
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 500 })
  const { data, error } = await supabase
    .from("orders")
    .insert([insertData])
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
