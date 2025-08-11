import { useSupabase } from '@/composables/useSupabase'

export default defineNuxtRouteMiddleware(async () => {
  if (process.server) return
  const supabase = useSupabase()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return navigateTo('/auth/login')
})

