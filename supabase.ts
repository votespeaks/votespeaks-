import { createClient } from '@supabase/supabase-js'
// Publishable key only. The service-role key must never be used in this app.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://wnxhmxgurkgwvlxdihhk.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_wXTgP4YM8IcHVXpQvp_HMA_rrx-YhE0'
export const supabase = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
export const SITE = { email: 'votespeaksplatform@gmail.com', whatsapp: '+2348147560000', whatsappLink: 'https://wa.me/2348147560000' }
