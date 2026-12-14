import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Visite guidée 30 s : boîte de dialogue façon JRPG, 6 étapes de 5 s.
const STEPS = [
  { id: 'top', text: "Salut ! Moi c'est Killian, chef de projet digital en alternance. Je te fais le tour en 30 secondes." },
  { id: 'projets', text: 'Mes projets. Clique une carte pour le détail. Le plus parlant : la migration JIRA → GLPI, sans perdre un seul ticket.' },
  { id: 'competences', text: 'Mes compétences, rangées par domaine : gestion, humain, infra, data, IA…' },
  { id: 'fit', text: "Tu recrutes ? Colle ton offre ici : je te dis ce qui colle avec mon profil, et ce qui manque." },
  { id: 'contact', text: "Pour me contacter, c'est ici. Bonus : ton message devient une carte d'appel." },
  { id: 'contact', text: 'Dernière astuce : Ctrl+K pour aller partout, et le mode recruteur pour la version 30 s. Bonne visite !' },
]
const STEP_MS = 5000

const scrollTo = (id, smooth) => {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
}

export function Tour({ open, onClose }) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const step = STEPS[i]
  const text = t(step.text)
  const [shown, setShown] = useState(0)

  const next = useCallback(() => setI((k) => { if (k >= STEPS.length - 1) { onClose(); return k } return k + 1 }), [onClose])
  const prev = useCallback(() => setI((k) => Math.max(0, k - 1)), [])

  useEffect(() => { if (open) { setI(0); setPaused(false); play('open') } }, [open])
  useEffect(() => { if (open && i > 0) play('tick') }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open && STEPS[i].id !== STEPS[i - 1]?.id) scrollTo(STEPS[i].id, !reduce) }, [open, i, reduce])
  // effet machine à écrire
  useEffect(() => {
    if (!open) return
    if (reduce) { setShown(text.length); return }
    setShown(0)
    let n = 0
    const id = setInterval(() => {
      n += 2
      if (n % 6 === 0) play('type')
      setShown(n)
      if (n >= text.length) clearInterval(id)
    }, 22)
    return () => clearInterval(id)
  }, [open, i, text, reduce])
  // avance automatique
  useEffect(() => {
    if (!open || paused) return
    const id = setTimeout(next, STEP_MS)
    return () => clearTimeout(id)
  }, [open, i, paused, next])
  // clavier
  useEffect(() => {
    if (!open) return
    const h = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); play('back'); onClose() }
      else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); next() }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev() }
    }
    window.addEventListener('keydown', h, true)
    return () => window.removeEventListener('keydown', h, true)
  }, [open, next, prev, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="tour" role="dialog" aria-label={t('Visite guidée')} aria-live="polite"
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          className="fixed inset-x-0 bottom-3 z-[85] mx-auto w-[min(760px,calc(100vw-24px))] md:bottom-6">
          <div className="relative bg-ink px-5 pb-4 pt-6 text-paper shadow-hot" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 1.5% 100%, 0 78%)' }}>
            <span className="absolute left-4 top-0 -translate-y-0 bg-hot px-3 font-display text-lg tracking-wide text-paper">KILLIAN</span>
            <span className="absolute right-4 top-1 font-display text-sm tracking-wide text-paper/70">{i + 1} / {STEPS.length}</span>
            <p className="mt-2 min-h-[3.2em] font-body text-[17px] font-bold leading-snug md:text-lg">
              {text.slice(0, shown)}{shown >= text.length && <span className="ml-1 inline-block animate-bounce text-hot">▼</span>}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button onClick={prev} disabled={i === 0} className="border border-paper/60 px-2 font-display text-sm tracking-wide disabled:opacity-30">◀ {t('PRÉCÉDENT')}</button>
              <button onClick={next} className="bg-hot px-3 font-display text-sm tracking-wide text-paper">{i === STEPS.length - 1 ? t('TERMINER') : `${t('SUIVANT')} ▶`}</button>
              <button data-snd="back" onClick={onClose} className="ml-auto font-display text-sm tracking-wide underline">{t('QUITTER')} ✕</button>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-1 bg-paper/15">
              <motion.div key={`${i}-${paused}`} className="h-full bg-hot" initial={{ width: '0%' }} animate={{ width: paused ? '0%' : '100%' }}
                transition={{ duration: paused ? 0 : STEP_MS / 1000, ease: 'linear' }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Invitation discrète à la première visite
export function TourInvite({ show, onStart, onDismiss }) {
  const { t } = useI18n()
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="invite" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
          className="fixed inset-x-0 bottom-[78px] z-[75] mx-auto flex w-max max-w-[calc(100vw-24px)] items-center gap-2 bg-paper px-3 py-2 text-ink shadow-hot md:bottom-6">
          <span className="whitespace-nowrap text-sm font-bold">{t('Première visite ?')}</span>
          <button onClick={onStart} className="whitespace-nowrap bg-hot px-2 font-display tracking-wide text-paper">{t('VISITE GUIDÉE 30 S')} ▶</button>
          <button data-snd="back" onClick={onDismiss} aria-label={t('Fermer')} className="px-1 font-display">✕</button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
