import { createClient } from "@supabase/supabase-js"

export function getSupabaseServer() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const key = serviceKey || anonKey
  if (!supabaseUrl || !key) return null
  return createClient(supabaseUrl, key, { auth: { persistSession: false } })
}
