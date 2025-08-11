import { useSupabase } from '@/composables/useSupabase'

export default defineNuxtRouteMiddleware(async (to) => {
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

  const isAuthRoute = to.path.startsWith('/auth')
  const allowAuthRoutes = ['/auth/login', '/auth/signup', '/auth/forgot', '/auth/reset', '/auth/confirm']
  const isAllowedAuth = allowAuthRoutes.includes(to.path)

  if (!session && !hasLocalSession) {
    if (!isAuthRoute || !isAllowedAuth) {
      return navigateTo('/auth/login')
    }
    return
  }

  // If logged in and on landing or auth pages, send to dashboard
  if (to.path === '/' || isAuthRoute) {
    return navigateTo('/writer')
  }
})


