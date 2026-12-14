import { motion, AnimatePresence } from 'framer-motion'
import { createContext, useCallback, useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Lien social avec le visiteur : il monte à chaque étape d'exploration.
export const LINK_STEPS = [
  ['profil', 'Lire mon profil'],
  ['parcours', 'Voir mon parcours'],
  ['competences', 'Passer par mes compétences'],
  ['projets', 'Arriver sur mes projets'],
  ['detail', 'Ouvrir la fiche d’un projet'],
  ['casquettes', 'Découvrir mes casquettes'],
  ['inventaire', 'Fouiller l’inventaire'],
  ['fit', 'Tester le Fit poste avec une offre'],
  ['contact', 'Arriver jusqu’au contact'],
]
export const MAX_RANK = 10
// Étapes déjà faites, pour les tampons « VU » des sections
export const LinkDone = createContext([])
const ACTION_STEPS = ['detail', 'fit'] // étapes validées par une action, pas par le défilement
const KEY = 'km-link'
const rankOf = (done) => Math.min(MAX_RANK, 1 + done.length)
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : [] } catch { return [] } }
const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* stockage indisponible */ } }

export function useSocialLink(active) {
  const [done, setDone] = useState(load)
  const [toast, setToast] = useState(null)
  const prev = useRef(done.length)

  const mark = useCallback((id) => {
    setDone((d) => (d.includes(id) || !LINK_STEPS.some(([k]) => k === id) ? d : [...d, id]))
  }, [])
  const reset = useCallback(() => { setDone([]); setToast(null) }, [])

  useEffect(() => {
    save(done)
    if (done.length > prev.current) {
      const step = LINK_STEPS.find(([k]) => k === done[done.length - 1])
      setToast({ rank: rankOf(done), label: step?.[1] || '', key: Date.now() })
      play(rankOf(done) === MAX_RANK ? 'max' : 'rank')
    }
    prev.current = done.length
  }, [done])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), toast.rank === MAX_RANK ? 6000 : 2600)
    return () => clearTimeout(id)
  }, [toast])

  // Sections qui passent au milieu de l'écran
  useEffect(() => {
    if (!active) return
    const els = LINK_STEPS.filter(([id]) => !ACTION_STEPS.includes(id)).map(([id]) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) mark(e.target.id) })
    }, { rootMargin: '-40% 0px -45% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [active, mark])

  return { done, rank: rankOf(done), max: rankOf(done) === MAX_RANK, mark, reset, toast, closeToast: () => setToast(null) }
}

function Pips({ rank, light }) {
  return (
    <span className="flex gap-[3px]" aria-hidden>
      {Array.from({ length: MAX_RANK }, (_, j) => (
        <span key={j} className={`skew inline-block h-2.5 w-2 ${j < rank ? 'bg-hot' : light ? 'bg-ink/20' : 'bg-paper/25'}`} />
      ))}
    </span>
  )
}

// Pop-up "RANG UP !"
export function LinkToast({ toast, onUnlock, onClose }) {
  const { t } = useI18n()
  return (
    <div className="pointer-events-none fixed bottom-4 right-3 z-[80] md:bottom-6 md:right-6" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.key} className="pointer-events-auto flex items-stretch shadow-ink"
            initial={{ x: 460, skewX: -14 }} animate={{ x: 0, skewX: -8 }} exit={{ x: 460, skewX: -14 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}>
            <div className="grid place-items-center bg-hot px-3 font-display text-5xl text-paper md:px-4">0</div>
            <div className="bg-ink px-4 py-2.5 text-paper">
              <div className="font-display text-xs tracking-[0.25em] text-hot">{t('LIEN SOCIAL · ARCANE FOOL')}</div>
              <div className="font-display text-3xl leading-none">
                {toast.rank === MAX_RANK ? t('RANG MAX !') : t('RANG UP !')} <span className="text-hot">{toast.rank === MAX_RANK ? '' : toast.rank}</span>
              </div>
              <div className="mt-1.5"><Pips rank={toast.rank} /></div>
              <div className="mt-1 text-xs font-bold opacity-80">{t(toast.label)}</div>
              {toast.rank === MAX_RANK && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-sm font-bold">{t('Thème DARK HOUR débloqué.')}</span>
                  <button onClick={() => { onUnlock(); onClose() }} className="bg-hot px-2 font-display text-sm tracking-wide text-paper">{t('ACTIVER')}</button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Badge permanent + détail des étapes
export function LinkBadge({ link, onUnlock }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)
  useEffect(() => {
    const o = () => setOpen(true)
    window.addEventListener('km:open-link', o)
    return () => window.removeEventListener('km:open-link', o)
  }, [])
  useEffect(() => {
    if (!open) return
    const h = (e) => { if (e.key === 'Escape') setOpen(false) }
    const c = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false) }
    window.addEventListener('keydown', h); document.addEventListener('pointerdown', c)
    return () => { window.removeEventListener('keydown', h); document.removeEventListener('pointerdown', c) }
  }, [open])
  return (
    <div ref={boxRef} className="fixed bottom-4 left-3 z-[70] md:bottom-6 md:left-6">
      <AnimatePresence>
        {open && (
          <motion.div id="lien-social" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} transition={{ duration: 0.15 }}
            className="absolute bottom-full left-0 mb-3 w-[min(330px,calc(100vw-24px))] bg-paper p-4 text-ink shadow-hot">
            <div className="font-display text-xs tracking-[0.25em] text-hot">{t('LIEN SOCIAL · ARCANE FOOL')}</div>
            <div className="font-display text-3xl leading-none">{t('RANG')} {link.max ? 'MAX' : link.rank}</div>
            <p className="mt-1 text-[14px] font-semibold leading-snug">{t('Chaque étape du site fait monter notre lien. Au rang MAX, le thème Dark Hour se débloque.')}</p>
            <ul className="mt-3 grid gap-1">
              {LINK_STEPS.map(([id, label]) => {
                const ok = link.done.includes(id)
                return (
                  <li key={id} className={`flex items-center gap-2 text-[14px] font-bold ${ok ? '' : 'opacity-50'}`}>
                    <span className={`grid h-4 w-4 place-items-center text-[10px] ${ok ? 'bg-hot text-paper' : 'border-2 border-ink'}`}>{ok ? '✓' : ''}</span>{t(label)}
                  </li>
                )
              })}
            </ul>
            {link.max && (
              <div className="mt-3 bg-ink p-3 text-paper">
                <p className="text-[14px] font-bold">{t("Tu as fait le tour, merci d'avoir pris le temps. Le thème Dark Hour est à toi.")}</p>
                <button onClick={onUnlock} className="mt-2 bg-hot px-2 font-display tracking-wide text-paper">{t('PASSER EN DARK HOUR')}</button>
              </div>
            )}
            <button onClick={link.reset} className="mt-3 text-xs font-bold underline">{t('Recommencer')}</button>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="lien-social"
        className="flex items-center gap-2.5 bg-ink px-3 py-2 text-left text-paper shadow-hotxs transition-transform hover:-translate-y-0.5"
        style={{ transform: 'skewX(-8deg)' }}>
        <span className="font-display text-2xl leading-none text-hot" style={{ transform: 'skewX(8deg)' }}>0</span>
        <span style={{ transform: 'skewX(8deg)' }}>
          <span className="block font-display text-[11px] tracking-[0.2em] text-paper/70">{t('LIEN SOCIAL')}</span>
          <span className="flex items-center gap-2">
            <span className="font-display text-lg leading-none">{t('RANG')} {link.max ? 'MAX' : link.rank}</span>
            <span className="hidden sm:block"><Pips rank={link.rank} /></span>
          </span>
        </span>
      </button>
    </div>
  )
}
