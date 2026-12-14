import { motion, AnimatePresence } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Ransom } from './ui'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Rideau "coup de griffe" : sert pour les liens internes et pour changer de mode.
export const SECTION_LABELS = {
  top: ['00', 'ACCUEIL'],
  profil: ['01', 'PROFIL'],
  parcours: ['02', 'PARCOURS'],
  competences: ['03', 'COMPÉTENCES'],
  projets: ['04', 'PROJETS'],
  casquettes: ['05', 'CASQUETTES'],
  inventaire: ['06', 'INVENTAIRE'],
  'hors-quete': ['07', 'HORS QUÊTE'],
  fit: ['08', 'FIT POSTE'],
  contact: ['09', 'CONTACT'],
}

const DUR = 0.9
const COVER_AT = 0.45 // fraction de l'animation où l'écran est entièrement couvert

export const jump = (id) => {
  const el = document.getElementById(id)
  if (!el) return
  const html = document.documentElement
  const prev = html.style.scrollBehavior
  html.style.scrollBehavior = 'auto'
  el.scrollIntoView({ block: 'start' })
  html.style.scrollBehavior = prev
  try { history.replaceState(null, '', id === 'top' ? location.pathname + location.search : `#${id}`) } catch { /* bac à sable */ }
}

export function useWipe() {
  const [wipe, setWipe] = useState(null)
  const timers = useRef([])
  const busy = useRef(false)

  // Lance le rideau et exécute action() quand l'écran est couvert
  const run = useCallback(([num, label], action) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { play('select'); action(); return }
    if (busy.current) return
    busy.current = true
    play('swoosh')
    setWipe({ num, label, key: Date.now() })
    timers.current.push(setTimeout(action, DUR * COVER_AT * 1000 + 60))
    timers.current.push(setTimeout(() => { setWipe(null); busy.current = false }, DUR * 1000 + 260))
  }, [])

  const go = useCallback((id) => {
    if (!SECTION_LABELS[id] || !document.getElementById(id)) return false
    run(SECTION_LABELS[id], () => jump(id))
    return true
  }, [run])

  // Intercepte tous les liens internes (#section)
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest?.('a[href^="#"]')
      if (!a || a.hasAttribute('data-no-wipe')) return
      const id = a.getAttribute('href').slice(1) || 'top'
      if (go(id)) e.preventDefault()
    }
    document.addEventListener('click', onClick)
    const t = timers.current
    return () => { document.removeEventListener('click', onClick); t.forEach(clearTimeout) }
  }, [go])

  return { wipe, go, run }
}

const BANDS = [
  { cls: 'bg-hot', top: '-8%', h: '38%', delay: 0 },
  { cls: 'bg-ink', top: '27%', h: '40%', delay: 0.06 },
  { cls: 'bg-hot', top: '64%', h: '44%', delay: 0.12 },
]

export function Wipe({ wipe }) {
  const { t } = useI18n()
  const label = wipe ? t(wipe.label) : ''
  return (
    <AnimatePresence>
      {wipe && (
        <motion.div key={wipe.key} aria-hidden className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
          {BANDS.map((b, k) => (
            <motion.div key={k} className={`absolute -left-[20%] w-[140%] ${b.cls}`}
              style={{ top: b.top, height: b.h, skewY: -7 }}
              initial={{ x: '-120%' }} animate={{ x: ['-120%', '0%', '0%', '120%'] }}
              transition={{ duration: DUR, times: [0, COVER_AT, 0.56, 1], ease: [0.7, 0, 0.2, 1], delay: b.delay }}>
              {k !== 1 && <div className="halftone absolute inset-0 opacity-60" />}
              {k === 1 && <div className="absolute inset-x-0 top-3 h-1.5 bg-paper" />}
            </motion.div>
          ))}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[7deg]">
            <motion.div className="flex items-end gap-3 md:gap-4"
              initial={{ opacity: 0, scale: 1.35 }} animate={{ opacity: [0, 0, 1, 1, 0], scale: [1.35, 1.35, 1, 1, 0.92] }}
              transition={{ duration: DUR, times: [0, 0.3, 0.42, 0.6, 0.74], ease: 'easeOut', delay: 0.06 }}>
              <span className="num-outline font-display text-[clamp(56px,10vw,140px)] leading-[0.8]" style={{ WebkitTextStrokeColor: 'rgb(var(--paper))' }}>{wipe.num}</span>
              <span className="whitespace-nowrap"><Ransom text={label} size="text-[clamp(28px,6vw,88px)]" seed={label.length * 3} className="flex-nowrap" /></span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
