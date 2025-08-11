import nodemailer from 'nodemailer'

const createTransporter = () => {
  const config = useRuntimeConfig()
  const smtp = config.smtp || {}
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.user && smtp.password ? { user: smtp.user, pass: smtp.password } : undefined
  })
}

const emailTemplates = {
  verification: (data) => ({
    subject: `Verify Your Email`,
    html: `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Verify Email</title></head>
      <body style="font-family: Arial, sans-serif;">
        <div style="max-width:600px;margin:0 auto;padding:20px;">
          <h1>Verify your email</h1>
          <p>Hello${data.name ? ` ${data.name}` : ''}, please verify your email address by clicking the button below.</p>
          <p><a href="${data.verifyLink}" style="display:inline-block;background:#111;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;">Verify Email</a></p>
          <p>This link expires on <strong>${new Date(data.expiresAt).toLocaleString()}</strong>.</p>
        </div>
      </body></html>
    `,
    text: `Verify your email: ${data.verifyLink} (expires ${new Date(data.expiresAt).toLocaleString()})`
  }),
  passwordReset: (data) => ({
    subject: `Reset Your Password`,
    html: `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Password Reset</title></head>
      <body style="font-family: Arial, sans-serif;">
        <div style="max-width:600px;margin:0 auto;padding:20px;">
          <h1>Reset your password</h1>
          <p>Hello${data.name ? ` ${data.name}` : ''}, click the button below to reset your password.</p>
          <p><a href="${data.resetLink}" style="display:inline-block;background:#111;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;">Reset Password</a></p>
          <p>This link expires on <strong>${new Date(data.expiresAt).toLocaleString()}</strong>.</p>
        </div>
      </body></html>
    `,
    text: `Reset your password: ${data.resetLink} (expires ${new Date(data.expiresAt).toLocaleString()})`
  })
}

export const sendEmail = async (to, template, data) => {
  const transporter = createTransporter()
  const content = emailTemplates[template](data)
  const from = "Sunoo Team <noreply@sunoo.app>"
  const info = await transporter.sendMail({ from, to, subject: content.subject, html: content.html, text: content.text })
  return { success: true, messageId: info.messageId }
}

export const sendVerificationEmail = async ({ email, name, token, siteUrl }) => {
  const verifyLink = `${siteUrl}/auth/confirm?token=${encodeURIComponent(token)}`
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24) // 24h
  return await sendEmail(email, 'verification', { name, verifyLink, expiresAt })
}

export const sendPasswordResetEmail = async ({ email, name, token, siteUrl }) => {
  const resetLink = `${siteUrl}/auth/reset?token=${encodeURIComponent(token)}`
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60) // 1h
  return await sendEmail(email, 'passwordReset', { name, resetLink, expiresAt })
}


