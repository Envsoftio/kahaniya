import { createClient } from '@supabase/supabase-js'
import { sendPasswordResetEmail } from '~/server/utils/email'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const email = body?.email
  if (!email) return { success: true, message: 'If an account with that email exists, a password reset link has been sent.' }

  // Try to fetch optional name from a user profile table if you have it
  // This implementation is tolerant: it will send email regardless of user presence (no account enumeration)
  const name = ''

  // Generate reset token and store in a generic tokens table
  const token = `reset_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString()
  try {
    const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    await admin.from('invitations').insert({
      email,
      role: 'password_reset',
      token,
      expires_at: expiresAt,
      status: 'pending'
    })
  } catch {}

  const config = useRuntimeConfig()
  const siteUrl = config.public?.siteUrl || ''
  await sendPasswordResetEmail({ email, name, token, siteUrl })
  return { success: true, message: 'Password reset link sent successfully' }
})


