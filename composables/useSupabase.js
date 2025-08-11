import { createSupabaseClient, createSupabaseAdminClient } from '@/utils/supabase'
export const useSupabase = () => {
  const app = useNuxtApp()
  if (app.$supabase) return app.$supabase
  // Lazy-init fallback to avoid undefined in early calls
  try {
    const client = createSupabaseClient()
    app.provide('supabase', client)
    return client
  } catch (e) {
    throw new Error('Supabase client is not available. Check SUPABASE_URL and SUPABASE_ANON_KEY in runtimeConfig/public or .env')
  }
}

export const useSupabaseAdmin = () => {
  const app = useNuxtApp()
  if (app.$supabaseAdmin) return app.$supabaseAdmin
  // Lazy-init admin only on server or trusted context
  try {
    const admin = createSupabaseAdminClient()
    app.provide('supabaseAdmin', admin)
    return admin
  } catch (e) {
    throw new Error('Supabase admin client is not available. Set SUPABASE_SERVICE_ROLE_KEY (server-only)')
  }
}


