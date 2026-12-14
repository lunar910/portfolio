// Fonction Vercel : POST /api/contact → e-mail via Resend (https://resend.com).
// Variables à créer dans Vercel (Settings → Environment Variables) :
//   RESEND_API_KEY  clé API Resend (re_…)
//   CONTACT_TO      ton adresse : celle de ton compte Resend tant que tu n'as pas vérifié de domaine
//   CONTACT_FROM    (facultatif) expéditeur, par défaut « Portfolio <onboarding@resend.dev> »

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const hits = new Map() // limite simple par adresse IP (mémoire de l'instance, au mieux)

function tooMany(ip) {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 5
}

function readBody(req) {
  try {
    const b = req.body
    if (b && typeof b === 'object') return b
    if (typeof b === 'string') return JSON.parse(b)
  } catch { /* JSON invalide */ }
  return {}
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'method' })
  }
  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM = 'Portfolio <onboarding@resend.dev>' } = process.env
  if (!RESEND_API_KEY || !CONTACT_TO) return res.status(503).json({ ok: false, error: 'not_configured' })

  const body = readBody(req)
  if (body.website) return res.status(200).json({ ok: true }) // pot de miel rempli : robot, on ne fait rien
  const name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 100)
  const email = String(body.email || '').trim().slice(0, 200)
  const message = String(body.message || '').trim().slice(0, 5000)
  if (!name || !EMAIL.test(email) || message.length < 2) return res.status(400).json({ ok: false, error: 'invalid' })

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'inconnu'
  if (tooMany(ip)) return res.status(429).json({ ok: false, error: 'rate' })

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO],
        reply_to: email,
        subject: `Portfolio — message de ${name}`,
        text: `${name} <${email}>\n\n${message}\n\n— Envoyé depuis le formulaire du portfolio`,
      }),
    })
    if (!r.ok) {
      console.error('Resend', r.status, await r.text().catch(() => ''))
      return res.status(502).json({ ok: false, error: 'send_failed' })
    }
    return res.status(200).json({ ok: true })
  } catch (e) {
    console.error('Resend', e)
    return res.status(502).json({ ok: false, error: 'send_failed' })
  }
}
