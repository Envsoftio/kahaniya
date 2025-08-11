// Auth and profile helpers centralizing Supabase calls
// Nuxt auto-imports composables placed in `composables/`

import { useSupabase } from '@/composables/useSupabase'
import { useApi } from '@/stores/useApi'
import bcrypt from 'bcryptjs'

export const useAuthService = () => {
  const supabase = useSupabase()

  const setSession = (user) => {
    if (!process.client) return
    const token = `session_${user.id}_${Date.now()}`
    localStorage.setItem('app_token', token)
    localStorage.setItem('app_user', JSON.stringify({ id: user.id, email: user.email, display_name: user.display_name || '' }))
  }

  const clearSession = () => {
    if (!process.client) return
    localStorage.removeItem('app_token')
    localStorage.removeItem('app_user')
  }

  const signUp = async (email, password, displayName = '') => {
    const hashedPassword = await bcrypt.hash(password, 12)
    // Let DB generate the UUID to avoid FK coupling to auth.users
    const { data: created, error: userErr } = await supabase
      .from('users')
      .insert({ email, display_name: displayName || email.split('@')[0], password: hashedPassword })
      .select('id, email, display_name')
      .single()
    if (userErr) throw userErr

    await supabase.from('profiles').insert({ user_id: created.id })
    // Kick off email verification (best-effort)
    try {
      const api = useApi()
      await api.request({ path: '/auth/verify/send', method: 'POST', body: { email, name: displayName || '' }, auth: false })
    } catch {}
    // Do not auto sign-in; require email verification before login
  }

  const signIn = async (email, password) => {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, password, display_name')
      .eq('email', email)
      .single()
    if (error || !user) throw new Error('Invalid credentials')
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) throw new Error('Invalid credentials')
    // Enforce email verification: require a used verification token
    const { data: verifRow } = await supabase
      .from('invitations')
      .select('id')
      .eq('email', email)
      .eq('role', 'email_verification')
      .eq('status', 'used')
      .limit(1)
      .maybeSingle()
    if (!verifRow) throw new Error('Please verify your email before signing in.')
    setSession(user)
  }

  const signOut = async () => {
    clearSession()
  }

  const sendPasswordReset = async (email) => {
    // Delegate to server to generate token and send email (no account enumeration)
    const api = useApi()
    return await api.request({ path: '/password-reset/send', method: 'POST', body: { email }, auth: false })
  }

  const updatePasswordWithToken = async (token, newPassword) => {
    const { data: row, error } = await supabase
      .from('invitations')
      .select('email, expires_at, status')
      .eq('token', token)
      .eq('role', 'password_reset')
      .single()
    if (error || !row) throw new Error('Invalid reset token')
    if (row.status && row.status !== 'pending') throw new Error('Token already used')
    if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) throw new Error('Token expired')

    const hashed = await bcrypt.hash(newPassword, 12)
    const { error: updErr } = await supabase
      .from('users')
      .update({ password: hashed })
      .eq('email', row.email)
    if (updErr) throw updErr

    await supabase
      .from('invitations')
      .update({ status: 'used' })
      .eq('token', token)
      .eq('role', 'password_reset')
  }

  // Exchange token on confirm page by calling server endpoint
  const exchangeConfirmFromUrl = async () => {
    if (process.server) return
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token') || ''
    if (!token) return
    const api = useApi()
    // The server endpoint will handle marking token as used; we ignore the redirect since we are already on /auth/confirm
    try {
      await api.request({ path: '/auth/verify/confirm', method: 'GET', query: { token }, auth: false })
    } catch {}
  }

  return { signUp, signIn, signOut, sendPasswordReset, updatePasswordWithToken, exchangeConfirmFromUrl }
}


