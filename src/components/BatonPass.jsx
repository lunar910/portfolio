import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Ransom } from './ui'
import { useI18n } from '../i18n'
import { play } from '../sound'
import { jump, SECTION_LABELS } from './Wipe'

// Passe de relais (façon Persona 5 Royal) : deux mains se tapent dans la main, éclat, flash,
// et on passe à la section suivante pendant que l'écran est couvert.
export const SECTION_ORDER = ['profil', 'parcours', 'competences', 'projets', 'casquettes', 'inventaire', 'hors-quete', 'fit', 'contact']
export const nextSection = (id) => SECTION_ORDER[SECTION_ORDER.indexOf(id) + 1] || null
export const batonPass = (id) => window.dispatchEvent(new CustomEvent('km:baton', { detail: id }))

// Section où l'on se trouve (la dernière dont le haut est passé au-dessus du milieu de l'écran)
export const currentSection = () => {
  let cur = null
  for (const id of SECTION_ORDER) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) cur = id
  }
  return cur
}

// Étoile d'impact (piquants irréguliers, calculés une fois)
const BURST = Array.from({ length: 28 }, (_, k) => {
  const a = (k / 28) * Math.PI * 2
  const r = k % 2 ? 54 + ((k * 7) % 9) : 92 + ((k * 13) % 11)
  return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`
}).join(' ')

// Main gantée, paume vers l'avant (dessin original)
function Hand({ flip }) {
  return (
    <svg viewBox="0 0 220 290" className="h-full w-full overflow-visible" style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden>
      <g stroke="rgb(var(--ink))" strokeWidth="9" strokeLinejoin="round">
        <rect x="6" y="122" width="42" height="92" rx="21" transform="rotate(-34 27 168)" fill="rgb(var(--hot))" />
        <rect x="46" y="30" width="34" height="116" rx="17" fill="rgb(var(--hot))" />
        <rect x="82" y="10" width="34" height="132" rx="17" fill="rgb(var(--hot))" />
        <rect x="118" y="20" width="34" height="124" rx="17" fill="rgb(var(--hot))" />
        <rect x="154" y="44" width="31" height="102" rx="15" fill="rgb(var(--hot))" />
        <rect x="38" y="104" width="150" height="124" rx="36" fill="rgb(var(--hot))" />
        <rect x="56" y="212" width="116" height="74" rx="8" fill="rgb(var(--ink))" />
      </g>
      <rect x="60" y="230" width="108" height="12" fill="rgb(var(--paper))" />
      <path d="M72 136 q34 -16 78 0" stroke="rgb(var(--paper) / .55)" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M62 60 v40 M98 40 v44 M134 50 v40" stroke="rgb(var(--paper) / .35)" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export default function BatonPass() {
  const { t } = useI18n()
  const [pass, setPass] = useState(null)
  useEffect(() => {
    let timers = []
    const h = (e) => {
      const id = e.detail
      if (!id) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { jump(id); return }
      timers.forEach(clearTimeout)
      setPass({ id, key: Date.now() })
      play('swoosh')
      timers = [
        setTimeout(() => play('slap'), 290),
        setTimeout(() => jump(id), 560), // l'écran est couvert : on change de section
        setTimeout(() => setPass(null), 1050),
      ]
    }
    window.addEventListener('km:baton', h)
    return () => { window.removeEventListener('km:baton', h); timers.forEach(clearTimeout) }
  }, [])
  const lab = pass ? SECTION_LABELS[pass.id] : null
  return (
    <AnimatePresence>
      {pass && (
        <motion.div key={pass.key} aria-hidden className="pointer-events-none fixed inset-0 z-[96] overflow-hidden"
          initial={{ clipPath: 'polygon(0 0, 0 0, -20% 100%, -20% 100%)' }}
          animate={{ clipPath: 'polygon(0 0, 120% 0, 100% 100%, -20% 100%)' }}
          exit={{ clipPath: 'polygon(120% 0, 120% 0, 100% 100%, 100% 100%)' }}
          transition={{ duration: 0.2, ease: [0.7, 0, 0.3, 1] }}>
          <div className="absolute inset-0 bg-ink" />
          <motion.div className="absolute -inset-[25%] opacity-90" style={{ background: 'repeating-linear-gradient(-28deg, rgb(var(--hot)) 0 28px, transparent 28px 74px)' }}
            animate={{ x: [0, -160] }} transition={{ duration: 1.1, ease: 'linear' }} />
          <div className="halftone absolute inset-0 opacity-40" />

          {/* impact, derrière les mains, là où elles se touchent */}
          <div className="absolute bottom-[calc(4%+min(52vh,68vw)*0.9)] left-1/2" style={{ transform: 'translate(-50%,50%)' }}>
            <motion.svg viewBox="-100 -100 200 200" className="h-[min(66vh,96vw)] w-[min(66vh,96vw)]"
              initial={{ scale: 0, rotate: -20 }} animate={{ scale: [0, 0, 1.35, 1], rotate: [-20, -20, 10, 0] }}
              transition={{ duration: 0.6, times: [0, 0.48, 0.66, 1] }}>
              <polygon points={BURST} fill="rgb(var(--paper))" stroke="rgb(var(--ink))" strokeWidth="5" strokeLinejoin="round" />
              <polygon points={BURST} fill="none" stroke="rgb(var(--hot))" strokeWidth="3" strokeLinejoin="round" transform="scale(.72)" />
            </motion.svg>
          </div>
          {/* les deux mains */}
          <div className="absolute bottom-[4%] left-1/2 h-[min(52vh,68vw)] w-[min(40vh,52vw)]">
            <motion.div className="absolute inset-0 origin-bottom" initial={{ x: '-190%', rotate: -45 }}
              animate={{ x: ['-190%', '-92%', '-98%'], rotate: [-45, 14, 10] }} transition={{ duration: 0.34, times: [0, 0.82, 1], ease: 'easeIn' }}>
              <Hand flip />
            </motion.div>
            <motion.div className="absolute inset-0 origin-bottom" initial={{ x: '90%', rotate: 45 }}
              animate={{ x: ['90%', '-8%', '-2%'], rotate: [45, -14, -10] }} transition={{ duration: 0.34, times: [0, 0.82, 1], ease: 'easeIn' }}>
              <Hand />
            </motion.div>
          </div>

          <div className="absolute left-1/2 top-[13%]" style={{ transform: 'translate(-50%,-50%)' }}>
            <motion.div initial={{ scale: 0, rotate: -8 }} animate={{ scale: [0, 0, 1.15, 1], rotate: [-8, -8, -4, -6] }} transition={{ duration: 0.6, times: [0, 0.5, 0.7, 1] }}>
              <Ransom text={t('TOPE-LÀ !')} size="text-[clamp(34px,7vw,86px)]" seed={61} className="flex-nowrap" />
            </motion.div>
          </div>
          {lab && (
            <div className="absolute bottom-[7%] right-[5%]">
              <motion.div className="flex items-center gap-3 whitespace-nowrap bg-paper px-4 py-1.5 font-display text-[clamp(20px,3vw,34px)] tracking-wide text-ink shadow-hot"
                initial={{ x: 160, opacity: 0, skewX: -10 }} animate={{ x: 0, opacity: 1, skewX: -10 }} transition={{ delay: 0.36, duration: 0.22, ease: 'easeOut' }}>
                <span className="text-hot">{lab[0]}</span>{t(lab[1])} ▶
              </motion.div>
            </div>
          )}
          {/* flash */}
          <motion.div className="absolute inset-0 bg-paper" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 0.85, 0] }} transition={{ duration: 0.5, times: [0, 0.58, 0.62, 1] }} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
