import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL")

export const supabaseServer = createClient(
  supabaseUrl,
  serviceKey || anonKey || "",
  {
    auth: { persistSession: false },
  }
)
