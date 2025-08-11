import { createSupabaseClient, createSupabaseAdminClient } from '@/utils/supabase'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const url = config.public?.supabaseUrl
  const key = config.public?.supabaseKey
  if (!url || !key) {
    console.error('[Supabase][server] Missing SUPABASE_URL/SUPABASE_ANON_KEY in runtimeConfig.public')
    return
  }
  const supabase = createSupabaseClient()
  let supabaseAdmin
  try {
    supabaseAdmin = createSupabaseAdminClient()
  } catch {
    // optional admin
  }
  return {
    provide: {
      supabase,
      supabaseAdmin
    }
  }
})


