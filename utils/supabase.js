import { createClient } from '@supabase/supabase-js'

export const createSupabaseClient = () => {
  const config = useRuntimeConfig()
  const url = config.public?.supabaseUrl
  const key = config.public?.supabaseKey

  if (!url || !key) {
    console.error('Supabase environment variables are not configured')
    throw new Error('Supabase configuration is missing. Please check runtimeConfig.public.supabaseUrl and supabaseKey')
  }

  return createClient(url, key)
}

export const createSupabaseAdminClient = () => {
  const config = useRuntimeConfig()

  const url = config.public?.supabaseUrl
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    console.error('Supabase admin environment variables are not configured')
    throw new Error('Supabase admin configuration is missing. Please set SUPABASE_SERVICE_ROLE_KEY in env (server-only).')
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

export const getSupabase = () => createSupabaseClient()


