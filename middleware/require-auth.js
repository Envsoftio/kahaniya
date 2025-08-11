import { useSupabase } from '@/composables/useSupabase'

export default defineNuxtRouteMiddleware(async () => {
  if (process.server) return
  const supabase = useSupabase()
  const { data: { session } } = await supabase.auth.getSession()
  const hasLocalSession = (() => {
    try {
      return Boolean(localStorage.getItem('app_token') && localStorage.getItem('app_user'))
    } catch {
      return false
    }
  })()
  if (!session && !hasLocalSession) return navigateTo('/auth/login')
})


