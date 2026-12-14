import { motion, AnimatePresence } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Ransom, Star } from './ui'
import { useI18n } from '../i18n'
import { play } from '../sound'

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']

// Code Konami au clavier (↑↑↓↓←→←→BA)
export function useKonami(onCode) {
  const pos = useRef(0)
  useEffect(() => {
    const h = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')) return
      const k = (e.key || '').toLowerCase()
      pos.current = k === KONAMI[pos.current] ? pos.current + 1 : k === KONAMI[0] ? 1 : 0
      if (pos.current === KONAMI.length) { pos.current = 0; onCode() }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onCode])
}

// 7 taps rapides (pour le mobile)
export function useTapCode(onCode) {
  const taps = useRef([])
  return () => {
    const now = Date.now()
    taps.current = [...taps.current.filter((t) => now - t < 2500), now]
    if (taps.current.length >= 7) { taps.current = []; onCode() }
  }
}

// Vrai entre 00:00 et 00:59 (heure du visiteur)
// Secouer le téléphone : 3 secousses fortes en un peu plus d'une seconde.
// L'écoute démarre tout de suite ; sur iPhone, les mesures n'arrivent qu'après l'accord (ask, sur un tap).
export function useShake(onShake) {
  const supported = typeof window !== 'undefined' && 'DeviceMotionEvent' in window
  const canAsk = supported && typeof window.DeviceMotionEvent.requestPermission === 'function'
  const [live, setLive] = useState(false) // des mesures arrivent bien
  const liveRef = useRef(false)
  const cb = useRef(onShake)
  cb.current = onShake
  useEffect(() => {
    if (!supported) return
    let peaks = []
    let last = 0
    let cool = 0
    const h = (e) => {
      const a = e.acceleration
      const g = e.accelerationIncludingGravity
      let m = null
      if (a && a.x != null) m = Math.hypot(a.x, a.y || 0, a.z || 0)
      else if (g && g.x != null) m = Math.abs(Math.hypot(g.x, g.y || 0, g.z || 0) - 9.81)
      if (m == null) return
      if (!liveRef.current) { liveRef.current = true; setLive(true) }
      const now = performance.now()
      if (now < cool || m < 15 || now - last < 110) return
      last = now
      peaks = peaks.filter((p) => now - p < 1200)
      peaks.push(now)
      if (peaks.length >= 3) { peaks = []; cool = now + 8000; cb.current() }
    }
    window.addEventListener('devicemotion', h)
    return () => window.removeEventListener('devicemotion', h)
  }, [supported])
  const ask = useCallback(async () => {
    if (!canAsk) return 'granted'
    try { return await window.DeviceMotionEvent.requestPermission() } catch { return 'denied' }
  }, [canAsk])
  return { supported, needsPermission: canAsk && !live, ask }
}

export function useMidnight() {
  const check = () => new Date().getHours() === 0
  const [on, setOn] = useState(check)
  useEffect(() => { const id = setInterval(() => setOn(check()), 30000); return () => clearInterval(id) }, [])
  return on
}

const BURST = ['8 PROJETS', '15 COMPÉTENCES', '9 LIVRABLES', 'ESGI', '1 ALTERNANCE', 'GLPI', 'SUPPORT', 'IA']

// Animation plein écran "attaque générale"
export function AllOutAttack({ show, onClose, items = BURST }) {
  const { t } = useI18n()
  useEffect(() => {
    if (!show) return
    play('attack')
    const id = setTimeout(onClose, 5200)
    const k = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => { clearTimeout(id); window.removeEventListener('keydown', k) }
  }, [show, onClose])
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="aoa" role="dialog" aria-label={t('Attaque générale')} onClick={onClose}
          className="fixed inset-0 z-[120] grid cursor-pointer place-items-center overflow-hidden bg-ink"
          initial={{ opacity: 0 }} animate={{ opacity: 1, x: [0, -14, 12, -8, 6, 0] }} exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={{ duration: 0.5 }}>
          {/* rayons */}
          <motion.div aria-hidden className="absolute h-[260vmax] w-[260vmax]"
            style={{ background: 'repeating-conic-gradient(from 0deg, rgb(var(--hot)) 0deg 7deg, rgb(var(--ink)) 7deg 14deg)' }}
            initial={{ rotate: 0, scale: 0.3 }} animate={{ rotate: 40, scale: 1 }} transition={{ duration: 5, ease: 'easeOut' }} />
          {/* éclaboussures */}
          {Array.from({ length: 14 }, (_, i) => (
            <motion.span key={i} aria-hidden className={`absolute rounded-full ${i % 3 ? 'bg-paper' : 'bg-hot'}`}
              style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, width: 18 + (i % 5) * 22, height: 18 + (i % 5) * 22 }}
              initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: 0.25 + i * 0.07, duration: 0.35 }} />
          ))}
          {/* bandes */}
          {[0, 1].map((k) => (
            <motion.div key={k} aria-hidden className={`absolute left-[-10%] h-[18%] w-[120%] ${k ? 'bg-paper' : 'bg-hot'}`}
              style={{ top: k ? '62%' : '20%', rotate: k ? 6 : -8 }}
              initial={{ x: k ? '110%' : '-110%' }} animate={{ x: '0%' }} transition={{ delay: 0.15 + k * 0.1, type: 'spring', stiffness: 260, damping: 22 }} />
          ))}
          {/* mots qui volent */}
          {items.map((t, i) => {
            const a = (i / items.length) * Math.PI * 2
            return (
              <motion.span key={t} aria-hidden className={`absolute whitespace-nowrap px-3 py-1 font-display text-xl md:text-3xl ${i % 2 ? 'bg-paper text-ink' : 'bg-hot text-paper'} shadow-inksm`}
                initial={{ x: 0, y: 0, scale: 0, rotate: 0 }}
                animate={{ x: Math.cos(a) * (window.innerWidth * 0.36), y: Math.sin(a) * (window.innerHeight * 0.34), scale: 1, rotate: ((i * 23) % 30) - 15 }}
                transition={{ delay: 0.9 + i * 0.08, type: 'spring', stiffness: 220, damping: 14 }}>{t}</motion.span>
            )
          })}
          {/* titre */}
          <motion.div className="relative z-10 flex flex-col items-center gap-3 px-4 text-center"
            initial={{ scale: 3, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: -6, opacity: 1 }}
            transition={{ delay: 0.45, type: 'spring', stiffness: 380, damping: 14 }}>
            <div className="bg-ink px-4 py-3 shadow-hotxl">
              <Ransom text={t('ATTAQUE')} size="text-[clamp(38px,8vw,110px)]" seed={71} />
              <div className="h-2" />
              <Ransom text={t('GÉNÉRALE !')} size="text-[clamp(38px,8vw,110px)]" seed={73} />
            </div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.9 }}
              className="flex items-center gap-2 bg-paper px-3 py-1 font-display text-lg tracking-wide text-ink md:text-2xl">
              <Star size={22} fill="rgb(var(--hot))" /> {t('CODE SECRET : THÈME DARK HOUR DÉBLOQUÉ')}
            </motion.div>
            <span className="text-sm font-bold text-paper">{t('Clique pour fermer')}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Bandeau quand la Dark Hour est active
export function MidnightBanner({ show, onLeave }) {
  const { t } = useI18n()
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="mid" role="status" initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }}
          className="fixed inset-x-0 top-14 z-[45] flex flex-wrap items-center justify-center gap-3 bg-hot px-4 py-2 text-ink">
          <span className="font-display text-lg tracking-wide">DARK HOUR</span>
          <span className="text-sm font-bold">{t("Il est minuit passé : le site est entré dans l'heure cachée.")}</span>
          <button onClick={onLeave} className="bg-ink px-2 font-display text-sm tracking-wide text-paper">{t('REVENIR AU MANIFESTE')}</button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
