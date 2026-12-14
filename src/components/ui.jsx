import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef, useState } from 'react'

// Pseudo-aléatoire stable (même rendu à chaque affichage)
const rnd = (i, s = 1) => {
  const x = Math.sin((i + 1) * 12.9898 * s) * 43758.5453
  return x - Math.floor(x)
}

const TILES = [
  'bg-hot text-paper font-display',
  'bg-paper text-ink font-display',
  'bg-ink text-paper font-serif',
  'bg-paper text-ink font-serif',
  'bg-ink text-paper font-display',
  'bg-hot text-ink font-serif',
]

// Titre "lettre anonyme" : chaque lettre dans sa propre vignette.
// live : les lettres arrivent en vrac et s'assemblent à l'écran, puis se mélangent au survol / au tap.
export function Ransom({ text, size = 'text-[clamp(26px,4vw,56px)]', seed = 1, className = '', live }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const [shuffle, setShuffle] = useState(0)
  const animated = live && !reduce
  const s = seed + shuffle * 17
  const reroll = animated ? () => setShuffle((n) => n + 1) : undefined
  return (
    <span ref={ref} onMouseEnter={reroll} onClick={reroll}
      className={`inline-flex items-end gap-x-[2px] gap-y-1 ${className.includes('flex-nowrap') ? '' : 'flex-wrap'} ${animated ? 'cursor-default' : ''} ${className}`}
      aria-label={text} role="img">
      {[...text].map((ch, i) => {
        if (ch === ' ') return <span key={i} className="w-[0.35em]" />
        const k = Math.floor(rnd(i, s) * TILES.length)
        const rot = (rnd(i, s + 7) - 0.5) * 12
        const dy = (rnd(i, s + 3) - 0.5) * 6
        const sc = 0.88 + rnd(i, s + 11) * 0.28
        const cls = `inline-block px-[0.12em] pt-[0.06em] leading-[1] ${size} ${TILES[k]}`
        if (!animated) {
          return <span key={i} aria-hidden className={cls} style={{ transform: `translateY(${dy}px) rotate(${rot}deg) scale(${sc})` }}>{ch}</span>
        }
        const from = {
          x: (rnd(i, seed + 31) - 0.5) * 220, y: (rnd(i, seed + 37) - 0.5) * 140 - 30,
          rotate: (rnd(i, seed + 41) - 0.5) * 140, scale: 0.5, opacity: 0,
        }
        return (
          <motion.span key={i} aria-hidden className={cls}
            initial={from}
            animate={inView ? { x: 0, y: dy, rotate: rot, scale: sc, opacity: 1 } : from}
            transition={{ type: 'spring', stiffness: 520, damping: 20, delay: shuffle === 0 ? 0.05 + i * 0.035 : 0 }}>
            {ch}
          </motion.span>
        )
      })}
    </span>
  )
}

export function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.45, delay, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </motion.div>
  )
}

export function SectionHeader({ num, title, sub, seed, onHot }) {
  return (
    <div className="mb-10 flex items-end gap-3 md:mb-14 md:gap-4">
      <span aria-hidden className="num-outline font-display text-[clamp(56px,8vw,118px)] leading-[0.8]"
        style={onHot ? { WebkitTextStrokeColor: 'rgb(var(--paper))' } : undefined}>{String(num).padStart(2, '0')}</span>
      <div className="pb-1">
        <h2><Ransom text={title} seed={seed ?? num} live /></h2>
        {sub && <p className={`mt-2 font-display text-sm uppercase tracking-[0.08em] md:text-base ${onHot ? 'text-ink' : 'text-hot'}`}>{sub}</p>}
      </div>
    </div>
  )
}

export function Star({ className = '', size = 28, fill = 'rgb(var(--paper))', spin }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className={className}
      style={spin ? { animation: 'twinkle 2.6s ease-in-out infinite' } : undefined}>
      <path d="M12 1.5l2.9 7.1 7.6.4-5.9 4.8 2 7.4L12 17.1l-6.6 4.1 2-7.4L1.5 9l7.6-.4z" fill={fill} />
    </svg>
  )
}

export function Chip({ children, active, light, className = '' }) {
  return (
    <span className={`inline-block px-2.5 py-0.5 font-body text-[13px] font-bold ${active ? 'bg-hot text-paper' : light ? 'bg-paper text-ink' : 'bg-ink text-paper'} ${className}`}
      style={{ clipPath: 'polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)' }}>
      {children}
    </span>
  )
}

export function Card({ children, className = '', dark, tilt = -0.6 }) {
  return (
    <div className={`relative p-5 ${dark ? 'bg-ink text-paper' : 'bg-paper text-ink'} shadow-hot ${className}`}
      style={{ transform: `rotate(${tilt}deg)` }}>
      {children}
    </div>
  )
}

export function IconBox({ children }) {
  return <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center bg-hot font-display text-lg text-paper">{children}</span>
}

export function Bar({ value, max = 100 }) {
  return (
    <span className="relative block h-2.5 w-full" style={{ backgroundColor: 'rgb(127 127 127 / .28)' }}>
      <motion.span className="absolute inset-y-0 left-0 bg-hot" initial={{ width: 0 }} whileInView={{ width: `${(value / max) * 100}%` }}
        viewport={{ once: true }} transition={{ duration: 0.7, ease: 'easeOut' }} />
    </span>
  )
}
