import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Ransom } from './ui'
import { CardBack } from './ShuffleTime'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Écran de veille : après 1 min sans bouger (1 min 30 sur téléphone), une carte KM tourne
// avec « Toujours là ? », la date façon calendrier de Persona et le temps de pause.
// Rien ne se lance si une fenêtre est ouverte, une vidéo joue ou un champ est en cours de saisie.
// Le moindre geste (souris, touche, molette, toucher) le referme.
export const VEILLE_KEY = 'km-veille'
export const isVeilleOn = () => { try { return localStorage.getItem(VEILLE_KEY) !== '0' } catch { return true } }
export const showVeille = () => window.dispatchEvent(new Event('km:veille'))

const busy = () => {
  if (document.hidden) return true
  if (document.querySelector('[role="dialog"], [aria-modal="true"]')) return true
  if ([...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended)) return true
  const a = document.activeElement
  return !!(a && (a.tagName === 'IFRAME' || a.matches?.('input, textarea, select, [contenteditable="true"]')))
}

const MOMENTS = [[5, 'MATIN'], [11, 'MIDI'], [14, 'APRÈS-MIDI'], [18, 'SOIR'], [22, 'NUIT']]
const momentOf = (h) => { let m = 'NUIT'; for (const [from, label] of MOMENTS) if (h >= from) m = label; return m }
const pad = (n) => String(n).padStart(2, '0')

function CardFace() {
  const { c } = useI18n()
  return (
    <span className="st-face st-front flex flex-col items-center justify-center gap-[0.45em] bg-paper px-[0.8em] text-center text-ink" style={{ border: '0.35em solid rgb(var(--ink))' }}>
      <span className="font-display leading-none text-hot" style={{ fontSize: '3.3em' }}>KM</span>
      <span className="block h-[0.28em] w-2/3 -skew-x-12 bg-ink" />
      <span className="font-display uppercase leading-[0.95]" style={{ fontSize: '1.3em' }}>{c.PROFILE.name}</span>
      <span className="font-bold leading-tight opacity-80" style={{ fontSize: '0.72em' }}>{c.PROFILE.title}</span>
    </span>
  )
}

export default function Screensaver({ enabled = true }) {
  const { t, lang } = useI18n()
  const reduce = useReducedMotion()
  const [on, setOn] = useState(false)
  const [since, setSince] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const [touch] = useState(() => { try { return window.matchMedia('(hover: none)').matches } catch { return false } })
  const last = useRef(Date.now())
  const shownAt = useRef(0)
  const live = useRef({ on: false, enabled })
  live.current.on = on
  live.current.enabled = enabled
  const idle = touch ? 90000 : 60000

  useEffect(() => {
    let px = null
    let py = null
    let moved = 0
    const wake = () => {
      last.current = Date.now()
      if (live.current.on && Date.now() - shownAt.current > 700) { setOn(false); play('toggle') }
    }
    const onMove = (e) => { // petits tremblements de souris ignorés
      if (px !== null) moved += Math.abs(e.clientX - px) + Math.abs(e.clientY - py)
      px = e.clientX
      py = e.clientY
      if (moved > 10) { moved = 0; wake() }
    }
    const show = (manual) => {
      const at = Date.now()
      shownAt.current = at
      setSince(manual ? at : last.current)
      setNow(at)
      setOn(true)
    }
    const onShow = () => show(true)
    const vis = () => { if (!document.hidden) last.current = Date.now() }
    const opts = { passive: true }
    const evs = ['keydown', 'wheel', 'touchstart', 'pointerdown', 'scroll']
    evs.forEach((n) => window.addEventListener(n, wake, opts))
    window.addEventListener('pointermove', onMove, opts)
    window.addEventListener('km:veille', onShow)
    document.addEventListener('visibilitychange', vis)
    const tick = setInterval(() => {
      if (live.current.on) { setNow(Date.now()); return }
      if (!live.current.enabled || !isVeilleOn()) { last.current = Date.now(); return }
      if (Date.now() - last.current > idle) {
        if (busy()) last.current = Date.now()
        else show(false)
      }
    }, 1000)
    return () => {
      evs.forEach((n) => window.removeEventListener(n, wake, opts))
      window.removeEventListener('pointermove', onMove, opts)
      window.removeEventListener('km:veille', onShow)
      document.removeEventListener('visibilitychange', vis)
      clearInterval(tick)
    }
  }, [idle])

  const d = new Date(now)
  const loc = lang === 'en' ? 'en-GB' : 'fr-FR'
  const away = Math.max(0, Math.floor((now - since) / 1000))
  const seed = reduce ? 3 : Math.floor(now / 2400) // les lettres découpées changent de temps en temps

  return createPortal(
    <AnimatePresence>
      {on && (
        <motion.div key="veille" aria-hidden data-veille onClick={() => setOn(false)}
          className="fixed inset-0 z-[100] flex cursor-none flex-col items-center justify-center overflow-hidden bg-ink px-4 text-paper"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.1 } }}
          transition={{ duration: reduce ? 0.2 : 0.8 }}>
          <div className="st-rays pointer-events-none" style={{ top: '46%' }} />
          <div className="halftone-light pointer-events-none absolute inset-0" />

          {/* Calendrier façon Persona : date, jour, moment de la journée, heure */}
          <div className="absolute left-4 top-4 md:left-8 md:top-7">
            <div className="flex items-end gap-2">
              <span className="skew inline-block bg-paper px-3 pt-1 text-ink shadow-hotsm">
                <span className="unskew inline-block font-display text-5xl leading-none md:text-6xl">{lang === 'en' ? `${pad(d.getMonth() + 1)}/${pad(d.getDate())}` : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`}</span>
              </span>
              <span className="font-display text-2xl uppercase leading-none text-hot md:text-3xl">{d.toLocaleDateString(loc, { weekday: 'short' }).replace('.', '')}</span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="skew inline-block bg-hot px-3 py-0.5"><span className="unskew inline-block font-display text-lg tracking-wide">{t(momentOf(d.getHours()))}</span></span>
              <span className="font-display text-2xl tracking-wide">{d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>

          {/* Carte KM qui tourne */}
          <motion.div className="relative" exit={reduce ? undefined : { scale: 2.6, opacity: 0, transition: { duration: 0.35, ease: [0.5, 0, 0.9, 0.4] } }}>
            <motion.div animate={reduce ? undefined : { y: [0, -12, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }} style={{ perspective: 1100 }}>
              <motion.div className="relative"
                style={{ '--cw': 'clamp(130px, 19vw, 210px)', width: 'var(--cw)', height: 'calc(var(--cw) * 1.55)', fontSize: 'calc(var(--cw) / 10)', transformStyle: 'preserve-3d' }}
                animate={reduce ? undefined : { rotateY: [0, 360] }} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}>
                <CardBack />
                <CardFace />
              </motion.div>
            </motion.div>
            <motion.div aria-hidden className="mx-auto mt-6 h-3 w-[70%] rounded-[50%] bg-hot/35 blur-[3px]"
              animate={reduce ? undefined : { scaleX: [1, 0.12, 1, 0.12, 1] }} transition={{ duration: 7, repeat: Infinity, ease: 'linear', times: [0, 0.25, 0.5, 0.75, 1] }} />
          </motion.div>

          <div className="relative mt-8 text-center">
            <div className="flex flex-wrap items-end justify-center gap-x-[0.3em] text-[clamp(32px,7vw,92px)]">
              {t('TOUJOURS LÀ ?').split(' ').map((w, i) => <Ransom key={w + i} text={w} seed={seed + i * 5} size="text-[clamp(32px,7vw,92px)]" />)}
            </div>
            <p className="mt-4 font-display text-base tracking-[0.2em] opacity-70 md:text-lg">{touch ? t('Touche l’écran pour revenir') : t('Bouge la souris ou appuie sur une touche')}</p>
          </div>

          <p className="absolute bottom-5 font-mono text-xs font-bold tracking-[0.2em] opacity-60">{t('EN PAUSE DEPUIS')} {pad(Math.floor(away / 60))}:{pad(away % 60)}</p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
