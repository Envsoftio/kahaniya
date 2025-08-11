import { createClient } from '@supabase/supabase-js'

const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

export default defineEventHandler(async (event) => {
  const token = getQuery(event)?.token
  if (!token) throw createError({ statusCode: 400, statusMessage: 'Missing token' })

  // Lookup token
  const { data: row } = await admin
    .from('invitations')
    .select('*')
    .eq('token', token)
    .eq('role', 'email_verification')
    .eq('status', 'pending')
    .limit(1)
    .single()

  if (!row) return sendRedirect(event, '/auth/confirm')

  // Optional: mark email_verified in profiles if present
  try {
    // You may have your own mapping from email to profile
    // Here we try to set a profile flag if a profile exists with same email column
    await admin.from('profiles').update({ email_verified: true }).eq('email', row.email)
  } catch {}

  // mark token as used
  try {
    await admin.from('invitations').update({ status: 'used' }).eq('id', row.id)
  } catch {}

  return sendRedirect(event, '/auth/confirm')
})


