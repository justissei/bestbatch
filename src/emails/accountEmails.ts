const base = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

// One bilingual email: the customer record has no language field and the link works in both.
function layout(idText: string, enText: string, href: string, idCta: string, enCta: string) {
  return `<div style="font-family:Arial,sans-serif;color:#232322;max-width:560px">
<h1 style="font-size:20px">BEST \\ BATCH</h1>
<p>${idText}</p><p style="color:#6f706f">${enText}</p>
<p><a href="${href}" style="display:inline-block;background:#232322;color:#fff;padding:12px 20px;text-decoration:none">${idCta} / ${enCta}</a></p>
<p style="font-size:12px;color:#6f706f">${href}</p></div>`
}

export const verifyEmailHTML = ({ token }: { token?: string }) =>
  layout(
    'Satu langkah lagi. Klik tombol di bawah untuk verifikasi email akun Best Batch kamu.',
    'One more step. Click the button below to verify the email for your Best Batch account.',
    `${base()}/id/account/verify?token=${token}`, 'Verifikasi email', 'Verify email',
  )

export const resetEmailHTML = (args?: { token?: string }) =>
  layout(
    'Kami menerima permintaan atur ulang password. Abaikan email ini kalau bukan kamu.',
    'We received a password reset request. Ignore this email if it was not you.',
    `${base()}/id/account/reset?token=${args?.token}`, 'Atur password baru', 'Set new password',
  )
