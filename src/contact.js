import { inFrame } from './download'

// Envoi du formulaire de contact.
// - VITE_FORMSPREE_ID renseigné (.env) : envoi via Formspree, aucun serveur à gérer.
// - Sinon : POST /api/contact, la fonction Vercel du dossier api/ (e-mail via Resend).
// Hors ligne (aperçu Claude, fichier ouvert en local) : pas d'envoi, le message reste à copier.
const FORMSPREE = import.meta.env.VITE_FORMSPREE_ID || ''

export const canSendHere = () => !inFrame && /^https?:$/.test(location.protocol)

const fail = (code) => Object.assign(new Error(code), { code })

export async function sendMessage({ name, email, message, website, subject }) {
  if (!canSendHere()) throw fail('unavailable')
  let res
  try {
    if (FORMSPREE) {
      const fd = new FormData()
      fd.append('name', name)
      fd.append('email', email)
      fd.append('message', message)
      fd.append('_subject', subject)
      fd.append('_gotcha', website || '') // pot de miel : rempli = robot, Formspree ignore
      res = await fetch(`https://formspree.io/f/${encodeURIComponent(FORMSPREE)}`, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
    } else {
      res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, message, website }),
      })
    }
  } catch {
    throw fail('network')
  }
  let data = null
  try { data = await res.json() } catch { /* pas de JSON : route absente */ }
  if (res.ok && data && data.ok !== false) return true
  if (res.status === 400 || res.status === 422) throw fail('invalid')
  if (res.status === 429) throw fail('rate')
  throw fail(res.status === 404 || res.status === 405 || res.status === 503 || !data ? 'unavailable' : 'failed')
}
