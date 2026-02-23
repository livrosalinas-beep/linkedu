import type { Link } from '@/lib/types'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
const FROM_EMAIL = process.env.FROM_EMAIL || 'EduLinks <newsletter@edulinks.app>'

function getResend() {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error('RESEND_API_KEY is not set')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Resend } = require('resend')
  return new Resend(apiKey)
}

export async function sendConfirmationEmail(
  to: string,
  name: string | null,
  token: string
) {
  const resend = getResend()
  const confirmUrl = `${APP_URL}/api/confirm-subscription?token=${token}`
  const displayName = name || 'Professor(a)'

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: 'Confirme sua inscrição no EduLinks',
    html: `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
      <body style="margin:0;padding:0;background:#F5F5F5;font-family:Inter,Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
          <tr><td align="center">
            <table width="560" style="background:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
              <tr><td style="background:#4F46E5;padding:32px;text-align:center;">
                <h1 style="color:#FFFFFF;margin:0;font-size:24px;font-weight:800;">📚 EduLinks</h1>
                <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Links educacionais para professores</p>
              </td></tr>
              <tr><td style="padding:40px 32px;">
                <h2 style="color:#1A1A1A;font-size:20px;margin:0 0 16px;">Olá, ${displayName}!</h2>
                <p style="color:#4B5563;font-size:15px;line-height:1.6;margin:0 0 24px;">
                  Obrigado por se inscrever no EduLinks! Para confirmar sua inscrição e começar a receber os melhores links educacionais, clique no botão abaixo.
                </p>
                <div style="text-align:center;margin:32px 0;">
                  <a href="${confirmUrl}" style="background:#4F46E5;color:#FFFFFF;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:15px;display:inline-block;">
                    ✅ Confirmar inscrição
                  </a>
                </div>
                <p style="color:#9CA3AF;font-size:12px;line-height:1.5;margin:24px 0 0;">
                  Se você não se inscreveu no EduLinks, ignore este email. O link expira em 48 horas.
                </p>
              </td></tr>
              <tr><td style="background:#F9FAFB;padding:20px 32px;text-align:center;border-top:1px solid #E5E7EB;">
                <p style="color:#9CA3AF;font-size:12px;margin:0;">© 2024 EduLinks. Todos os direitos reservados.</p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `,
  })

  if (error) throw error
  return data
}

export async function sendNewLinkEmail(subscribers: string[], link: Link) {
  if (subscribers.length === 0) return
  const resend = getResend()

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
    <body style="margin:0;padding:0;background:#F5F5F5;font-family:Inter,Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
        <tr><td align="center">
          <table width="560" style="background:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
            <tr><td style="background:#4F46E5;padding:32px;text-align:center;">
              <h1 style="color:#FFFFFF;margin:0;font-size:24px;font-weight:800;">📚 EduLinks</h1>
              <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Novo link educacional disponível!</p>
            </td></tr>
            <tr><td style="padding:40px 32px;">
              <p style="color:#4B5563;font-size:15px;line-height:1.6;margin:0 0 24px;">
                Um novo recurso educacional foi adicionado ao EduLinks:
              </p>
              <div style="border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">
                ${link.image_url ? `<img src="${link.image_url}" alt="" style="width:100%;height:200px;object-fit:cover;display:block;">` : ''}
                <div style="padding:20px;">
                  ${link.material_type ? `<span style="background:#EEF2FF;color:#4F46E5;padding:3px 10px;border-radius:99px;font-size:11px;font-weight:700;text-transform:uppercase;">${link.material_type}</span>` : ''}
                  ${link.level ? `<span style="background:#F0FDF4;color:#15803D;padding:3px 10px;border-radius:99px;font-size:11px;font-weight:700;margin-left:6px;">${link.level}</span>` : ''}
                  <h2 style="color:#1A1A1A;font-size:18px;font-weight:700;margin:12px 0 8px;line-height:1.4;">${link.title}</h2>
                  ${link.excerpt ? `<p style="color:#4B5563;font-size:14px;line-height:1.6;margin:0 0 12px;">${link.excerpt.slice(0, 160)}${link.excerpt.length > 160 ? '...' : ''}</p>` : ''}
                  ${link.domain ? `<p style="color:#9CA3AF;font-size:12px;margin:0 0 16px;">${link.domain}</p>` : ''}
                  <a href="${link.url}" style="background:#4F46E5;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;font-size:14px;display:inline-block;">
                    Acessar recurso →
                  </a>
                </div>
              </div>
              <p style="color:#9CA3AF;font-size:12px;line-height:1.5;margin:24px 0 0;text-align:center;">
                Explore todos os recursos em <a href="${APP_URL}" style="color:#4F46E5;">${APP_URL}</a>
              </p>
            </td></tr>
            <tr><td style="background:#F9FAFB;padding:20px 32px;text-align:center;border-top:1px solid #E5E7EB;">
              <p style="color:#9CA3AF;font-size:12px;margin:0;">© 2024 EduLinks. Todos os direitos reservados.</p>
            </td></tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
  `

  // Send in batches to respect rate limits
  const batchSize = 50
  for (let i = 0; i < subscribers.length; i += batchSize) {
    const batch = subscribers.slice(i, i + batchSize)
    await resend.emails.send({
      from: FROM_EMAIL,
      to: batch,
      subject: `📚 Novo link: ${link.title}`,
      html,
    })
  }
}
