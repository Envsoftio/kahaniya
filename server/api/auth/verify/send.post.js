import { createClient } from '@supabase/supabase-js'
import { sendVerificationEmail } from '~/server/utils/email'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, name } = body || {}
  if (!email) {
    throw createError({ statusCode: 400, statusMessage: 'Email is required' })
  }
  const token = `verify_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

  // Persist token in a generic table using admin client
  try {
    const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    await admin.from('invitations').insert({ email, role: 'email_verification', token, expires_at: expiresAt, status: 'pending' })
  } catch {}

  const siteUrl = useRuntimeConfig().public?.siteUrl || ''
  await sendVerificationEmail({ email, name, token, siteUrl })
  return { success: true, message: 'Verification email sent' }
})


