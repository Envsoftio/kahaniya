import { defineStore } from 'pinia'
// Studio-style: use injected supabase client instead of Nuxt module composables
import { useSupabase } from '@/composables/useSupabase'

export const useAuth = defineStore('auth', {
  state: () => ({ loading: false, error: null }),
  getters: {
    // Provide reactive status via direct supabase session checks when needed
    user: null,
    isAuthenticated: () => false
  },
  actions: {
    async signUp(email, password) {
      this.loading = true
      this.error = null
      try {
        const supabase = useSupabase()
        const redirectTo = (typeof window !== 'undefined' && window.location && window.location.origin)
          ? `${window.location.origin}/auth/confirm`
          : '/auth/confirm'
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectTo
          }
        })
        if (error) throw error
      } catch (e) {
        this.error = e && e.message ? e.message : 'Signup failed'
        throw e
      } finally {
        this.loading = false
      }
    },
    async signIn(email, password) {
      this.loading = true
      this.error = null
      try {
        const supabase = useSupabase()
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } catch (e) {
        this.error = e && e.message ? e.message : 'Login failed'
        throw e
      } finally {
        this.loading = false
      }
    },
    async forgotPassword(email) {
      const supabase = useSupabase()
      const redirectTo = (typeof window !== 'undefined' && window.location && window.location.origin)
        ? `${window.location.origin}/auth/reset`
        : '/auth/reset'
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })
      if (error) throw error
    },
    async resetPassword(newPassword) {
      const supabase = useSupabase()
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
    },
    async signOut() {
      const supabase = useSupabase()
      await supabase.auth.signOut()
    }
  }
})


