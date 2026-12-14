import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { PROFILE } from '../data'
import { Ransom, Star } from './ui'
import { useI18n } from '../i18n'

// "Carte d'appel" : le message du visiteur mis en page façon Persona.
export const inFrame = (() => { try { return window.self !== window.top } catch { return true } })()

const cssVar = (n) => `rgb(${getComputedStyle(document.documentElement).getPropertyValue(`--${n}`).trim().split(/\s+/).join(',')})`
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s)

async function renderPng({ name, msg, t }) {
  await document.fonts?.ready
  const W = 1200, H = 750
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  const hot = cssVar('hot'), ink = cssVar('ink'), paper = cssVar('paper')
  g.fillStyle = hot; g.fillRect(0, 0, W, H)
  g.fillStyle = 'rgba(0,0,0,.18)'
  for (let y = 0; y < H; y += 14) for (let x = (y / 14) % 2 ? 7 : 0; x < W; x += 14) { g.beginPath(); g.arc(x, y, 2, 0, 6.283); g.fill() }
  g.save(); g.translate(0, 210); g.rotate(-0.06); g.fillStyle = ink; g.fillRect(-60, 0, W + 120, 190); g.restore()
  // titre en vignettes
  const word = t('CARTE D’APPEL')
  let x = 70
  ;[...word].forEach((ch, i) => {
    if (ch === ' ') { x += 26; return }
    const big = 86
    g.font = `${big}px ${i % 2 ? 'Anton' : '"DM Serif Display"'}`
    const w = g.measureText(ch).width + 18
    g.save(); g.translate(x + w / 2, 300); g.rotate(((i * 37) % 11 - 5) * 0.012)
    g.fillStyle = i % 3 === 0 ? paper : i % 3 === 1 ? hot : ink
    g.fillRect(-w / 2, -70, w, 96)
    g.fillStyle = i % 3 === 0 ? ink : paper
    g.textAlign = 'center'; g.fillText(ch, 0, 12)
    g.restore()
    x += w + 4
  })
  g.fillStyle = paper; g.font = '34px Anton'; g.textAlign = 'left'
  g.fillText(`${t("À L'ATTENTION DE")} ${PROFILE.name}`, 70, 120)
  // message
  g.fillStyle = ink; g.font = '600 36px "Barlow Semi Condensed"'
  const words = clip(msg, 220).split(/\s+/)
  let line = '', y = 470
  for (const w of words) {
    const t = line ? line + ' ' + w : w
    if (g.measureText(t).width > W - 140) { g.fillText(line, 70, y); y += 46; line = w } else line = t
    if (y > 620) break
  }
  if (line && y <= 620) g.fillText(line, 70, y)
  g.font = '44px Anton'; g.fillStyle = paper
  g.fillText(`— ${clip(name || t('Anonyme'), 30).toUpperCase()}`, 70, 700)
  return new Promise((res) => c.toBlob(res, 'image/png'))
}

// Dans l'aperçu Claude, le téléchargement passe par la capacité "downloads" ; ailleurs, lien classique.
function useClaudeDownloads() {
  const [dl, setDl] = useState(null)
  useEffect(() => {
    let alive = true
    const c = window.claude
    if (c && typeof c.use === 'function') c.use('downloads').then((ns) => { if (alive) setDl(ns) }).catch(() => {})
    return () => { alive = false }
  }, [])
  return dl
}

export default function CallingCard({ name, msg }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const dl = useClaudeDownloads()
  const canSave = !inFrame || !!dl
  const download = async () => {
    setBusy(true); setNote('')
    try {
      const blob = await renderPng({ name, msg, t })
      if (dl) {
        await dl.save({ filename: t('carte-d-appel.png'), data: blob })
        setNote(t('Carte enregistrée.'))
      } else {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url; a.download = t('carte-d-appel.png')
        document.body.appendChild(a); a.click(); a.remove()
        setTimeout(() => URL.revokeObjectURL(url), 4000)
      }
    } catch (e) {
      setNote(e?.code === 'declined' ? t('Téléchargement annulé.') : e?.code === 'rate_limited' ? t('Réessaie dans un instant.') : t('Téléchargement indisponible ici.'))
    } finally { setBusy(false) }
  }
  return (
    <div>
      <motion.div initial={{ rotate: 8, scale: 0.6, opacity: 0 }} animate={{ rotate: -2, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        className="relative overflow-hidden bg-hot p-5 text-paper shadow-ink" style={{ aspectRatio: '16 / 10' }}>
        <div aria-hidden className="halftone absolute inset-0 opacity-50" />
        <div aria-hidden className="absolute inset-x-[-10%] top-[38%] h-[30%] -rotate-3 bg-ink" />
        <div className="relative flex h-full flex-col">
          <div className="font-display text-sm tracking-[0.15em]">{t("À L'ATTENTION DE")} {PROFILE.name}</div>
          <div className="mt-[12%]"><Ransom text={t("CARTE D'APPEL")} size="text-[clamp(22px,3.2vw,42px)]" seed={44} /></div>
          <p className="mt-auto line-clamp-3 font-body text-[15px] font-bold leading-snug text-ink">{clip(msg, 220)}</p>
          <div className="mt-1 font-display text-lg">— {clip(name || t('Anonyme'), 30).toUpperCase()}</div>
        </div>
        <Star className="absolute right-4 top-4" size={34} fill="rgb(var(--paper))" spin />
      </motion.div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {canSave
          ? <button type="button" onClick={download} disabled={busy} className="bg-ink px-4 py-1.5 font-display tracking-wide text-paper disabled:opacity-60">{busy ? '…' : t('TÉLÉCHARGER LA CARTE')}</button>
          : <span className="text-[13px] font-bold opacity-70">{t('Le téléchargement de la carte marche sur le site en ligne.')}</span>}
        {note && <span className="text-[13px] font-bold">{note}</span>}
      </div>
    </div>
  )
}
