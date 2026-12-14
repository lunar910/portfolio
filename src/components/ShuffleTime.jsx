import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Ransom } from './ui'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Shuffle Time (façon Persona 3) : les cartes se mélangent puis tournent en manège,
// on en tire une et elle révèle une quête (un projet) au hasard.
// Cartes dessinées pour le site : aucune image ni carte du jeu.
export const shuffleTime = () => window.dispatchEvent(new Event('km:shuffle'))

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI']
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const shuffled = (n) => {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

// Chronologie (secondes) : distribution, trois passes de mélange en deux paquets, puis manège
const DEAL = 0.62
const RIFFLE = 0.34
const SPIN = DEAL + RIFFLE * 3

export function CardBack() {
  return (
    <span className="st-face" aria-hidden>
      <span className="absolute inset-0 bg-hot" style={{ border: '0.35em solid rgb(var(--ink))' }} />
      <span className="absolute inset-[0.75em] border-[0.12em] border-paper/80"
        style={{ backgroundImage: 'repeating-linear-gradient(45deg, rgb(var(--ink) / .24) 0 0.22em, transparent 0.22em 1.1em), repeating-linear-gradient(-45deg, rgb(var(--ink) / .24) 0 0.22em, transparent 0.22em 1.1em)' }} />
      <span className="absolute left-1/2 top-1/2 flex h-[4.6em] w-[4.6em] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[0.32em] border-paper bg-ink font-display text-paper">
        <span style={{ fontSize: '1.75em' }}>KM</span>
      </span>
      <span className="absolute left-[1.05em] top-[0.95em] text-paper" style={{ fontSize: '1.1em' }}>✦</span>
      <span className="absolute bottom-[0.95em] right-[1.05em] text-paper" style={{ fontSize: '1.1em' }}>✦</span>
      <span className="st-shade absolute inset-0 bg-ink opacity-0" />
    </span>
  )
}

function CardFront({ q, k }) {
  const { t } = useI18n()
  const ok = q.status === 'CLEARED'
  return (
    <span className="st-face st-front flex flex-col bg-paper text-left text-ink" style={{ border: '0.35em solid rgb(var(--ink))' }}>
      <span className="flex items-center justify-between gap-1 bg-ink px-[0.5em] pb-[0.1em] pt-[0.25em] font-display leading-none text-paper" style={{ fontSize: '0.9em' }}>
        <span>{t('QUÊTE')} No.{String(k + 1).padStart(2, '0')}</span><span>{q.date}</span>
      </span>
      <span className="relative flex flex-1 items-center justify-center overflow-hidden">
        <span className="absolute inset-x-[-10%] top-1/2 h-[2.7em] -translate-y-1/2 -skew-y-6 bg-hot" />
        <span className="relative font-display leading-none text-paper" style={{ fontSize: '3.4em', textShadow: '0.06em 0.06em 0 rgb(var(--ink))' }}>{ROMAN[k] || k + 1}</span>
      </span>
      <span className="block px-[0.55em] pb-[0.6em]">
        <span className="block font-display uppercase leading-[0.95]" style={{ fontSize: '1.45em' }}>{q.name}</span>
        <span className="mt-[0.25em] block font-bold leading-tight text-hot" style={{ fontSize: '0.78em' }}>{q.client}</span>
        <span className={`mt-[0.45em] inline-block -rotate-6 border-[0.16em] px-[0.35em] pt-[0.1em] font-display leading-tight ${ok ? 'border-hot bg-hot text-paper' : 'border-ink'}`} style={{ fontSize: '0.74em' }}>
          {ok ? t('TERMINÉ') : t('EN COURS')}
        </span>
      </span>
    </span>
  )
}

// Paquet animé : positions calculées à chaque image et lissées (aucun re-rendu React)
function Deck({ n, picked, flipped, ready, onReady, onPick, front, labelOf }) {
  const { t } = useI18n()
  const box = useRef(null)
  const els = useRef([])
  const live = useRef({ picked: null, slow: false, stop: false })
  live.current.picked = picked
  const [reduce] = useState(reduceMotion)

  useEffect(() => {
    const t0 = performance.now()
    let last = t0
    let theta = 0
    let raf = 0
    const order = shuffled(n)
    const S = Array.from({ length: n }, () => ({ x: 0, y: 0, r: 0, ry: 0, s: 1, o: 1, b: 1, init: false }))
    const readyT = setTimeout(onReady, reduce ? 0 : SPIN * 1000 + 120)
    const snd = reduce ? 0 : setTimeout(() => play('shuffle'), DEAL * 1000)
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const el = reduce ? 99 : (now - t0) / 1000
      const W = box.current?.clientWidth || 0
      const H = box.current?.clientHeight || 0
      const cw = els.current[0]?.offsetWidth || 120
      const ch = els.current[0]?.offsetHeight || 186
      const pk = live.current.picked
      const mid = (n - 1) / 2
      if (!reduce && el > SPIN && pk === null) {
        let w = 0.42 + 3.4 * Math.exp(-(el - SPIN) * 2.4) // ça tourne vite puis ça ralentit
        if (live.current.slow) w *= 0.3 // souris sur le paquet : plus facile à viser
        if (live.current.stop) w = 0 // carte choisie au clavier : on arrête le manège
        theta += w * dt
      }
      const k = reduce ? 1 : 1 - Math.exp(-dt * (pk !== null ? 9 : el < SPIN ? 15 : 10))
      const rx = Math.max(cw * 0.9, Math.min(W * 0.4 - cw * 0.2, 460))
      const ry = Math.min(H * 0.15, 78)
      const big = Math.max(1, Math.min(1.75, (H * 0.92) / ch, (W * 0.86) / cw))
      for (let i = 0; i < n; i++) {
        const c = els.current[i]
        if (!c) continue
        const T = { x: 0, y: 0, r: 0, ry: 0, s: 1, o: 1, b: 1, z: i }
        if (pk !== null) {
          if (i === pk) { T.s = big; T.z = 200 } else {
            const a = theta + (i * 2 * Math.PI) / n
            T.x = Math.sin(a) * W * 0.7 + (i - mid) * 24
            T.y = H * 0.8
            T.r = (i - mid) * 14
            T.o = 0
            T.s = 0.7
          }
        } else if (reduce) { // éventail fixe
          const sp = Math.min(cw * 0.78, (W - cw) / Math.max(1, n - 1))
          T.x = (i - mid) * sp
          T.r = (i - mid) * 5
          T.y = (i - mid) ** 2 * 3
        } else if (el < DEAL) {
          if (el < i * 0.06) { T.y = H * 0.5 + ch; T.r = -25 + i * 8 } else { T.x = (i - mid) * 1.6; T.y = -i * 1.4; T.r = (i % 2 ? 1 : -1) * (2 + i * 0.7) }
        } else if (el < SPIN) {
          const step = Math.floor((el - DEAL) / RIFFLE)
          const f = ((el - DEAL) % RIFFLE) / RIFFLE
          const rank = (order[i] + step * 3) % n // nouvelle place dans le paquet à chaque passe
          const side = (rank + step) % 2 ? 1 : -1
          if (f < 0.5) { T.x = side * cw * 0.62; T.r = side * 7; T.y = -rank * 1.2 } else { T.x = (rank - mid) * 1.4; T.r = (rank % 2 ? 1 : -1) * 2; T.y = -rank * 1.4 }
          T.z = rank
        } else {
          const a = theta + (i * 2 * Math.PI) / n
          const d = (Math.cos(a) + 1) / 2 // 1 = devant
          T.x = Math.sin(a) * rx
          T.y = Math.cos(a) * ry
          T.s = 0.62 + 0.38 * d
          T.ry = -Math.sin(a) * 34
          T.r = Math.sin(a) * 4
          T.b = 0.5 + 0.5 * d
          T.z = Math.round(d * 100)
        }
        const s = S[i]
        if (!s.init) { Object.assign(s, T); if (!reduce) s.y = H * 0.5 + ch + 40; s.init = true }
        for (const key of ['x', 'y', 'r', 'ry', 's', 'o', 'b']) s[key] += (T[key] - s[key]) * k
        c.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) rotate(${s.r.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) scale(${s.s.toFixed(3)})`
        c.style.zIndex = String(T.z)
        c.style.opacity = s.o < 0.999 ? s.o.toFixed(3) : '' // pas d'opacité sur la carte tirée (garde la 3D)
        const shade = c.querySelector('.st-shade')
        if (shade) shade.style.opacity = (1 - s.b).toFixed(3) // carte du fond plus sombre (pas de filtre : il casserait la 3D)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); clearTimeout(readyT); clearTimeout(snd) }
  }, [n, reduce]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={box} className="relative h-full w-full" style={{ perspective: '1300px' }}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') live.current.slow = true }}
      onPointerLeave={() => { live.current.slow = false }}>
      <AnimatePresence>
        {flipped && (
          <motion.div key="burst" aria-hidden className="st-burst pointer-events-none absolute left-1/2 top-1/2"
            initial={{ scale: 0, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 16 }} />
        )}
      </AnimatePresence>
      {Array.from({ length: n }, (_, i) => {
        const shown = picked === i && flipped
        return (
          <button key={i} ref={(el) => { els.current[i] = el }} type="button" data-st-card={i}
            className="st-card absolute left-1/2 top-1/2"
            style={{ pointerEvents: ready && picked === null ? 'auto' : 'none' }}
            tabIndex={picked === null || picked === i ? 0 : -1}
            aria-label={shown ? labelOf(i) : t('Carte {n}', { n: i + 1 })}
            onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) live.current.stop = true }}
            onBlur={() => { live.current.stop = false }}
            onClick={() => { if (ready && picked === null) onPick(i) }}
            data-snd="none" data-snd-hover>
            <span className={`st-inner ${shown ? 'is-flipped' : ''}`}>
              <CardBack />
              {picked === i && front(i)}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default function ShuffleTime() {
  const { c, t, col } = useI18n()
  const Q = c.QUESTS
  const [open, setOpen] = useState(false)
  const [round, setRound] = useState(0)
  const [order, setOrder] = useState(() => shuffled(Q.length))
  const [picked, setPicked] = useState(null)
  const [flipped, setFlipped] = useState(false)
  const [ready, setReady] = useState(false)
  const [fine] = useState(() => { try { return window.matchMedia('(hover: hover) and (pointer: fine)').matches } catch { return true } })
  const [reduce] = useState(reduceMotion)
  const dlg = useRef(null)
  const seeRef = useRef(null)
  const trigger = useRef(null)
  const timers = useRef([])

  const later = (f, ms) => { timers.current.push(setTimeout(f, ms)) }
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const deal = () => { clearLater(); setOrder(shuffled(Q.length)); setPicked(null); setFlipped(false); setReady(false); setRound((r) => r + 1) }

  useEffect(() => {
    const h = () => { trigger.current = document.activeElement; deal(); setOpen(true); play('open') }
    window.addEventListener('km:shuffle', h)
    return () => window.removeEventListener('km:shuffle', h)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => { clearLater(); setOpen(false) }

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const id = requestAnimationFrame(() => dlg.current?.focus())
    const esc = (e) => { if (e.key === 'Escape') { e.preventDefault(); play('back'); close() } }
    window.addEventListener('keydown', esc)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', esc)
      document.body.style.overflow = ''
      const el = trigger.current
      if (el && el !== document.body && document.contains(el)) el.focus?.({ preventScroll: true })
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => clearLater(), [])

  const pick = (i) => {
    setPicked(i)
    play('select')
    later(() => { setFlipped(true); play('flip') }, reduce ? 0 : 430)
    later(() => seeRef.current?.focus({ preventScroll: true }), reduce ? 60 : 900)
  }

  const see = () => {
    const k = order[picked]
    close()
    setTimeout(() => window.dispatchEvent(new CustomEvent('km:open-project', { detail: k })), 90)
  }

  // Tab reste dans la fenêtre
  const trap = (e) => {
    if (e.key !== 'Tab' || !dlg.current) return
    const f = [...dlg.current.querySelectorAll('button:not([tabindex="-1"]), a[href]')]
    if (!f.length) return
    const first = f[0]
    const last = f[f.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === dlg.current)) { e.preventDefault(); last.focus() } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  const q = picked !== null ? Q[order[picked]] : null
  const sub = picked === null ? (ready ? t('Choisis une carte') : t('Mélange…')) : flipped ? t('Quête tirée !') : '…'

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="st" ref={dlg} role="dialog" aria-modal="true" aria-label="Shuffle Time" tabIndex={-1} onKeyDown={trap}
          className="fixed inset-0 z-[95] flex flex-col overflow-hidden bg-ink text-paper outline-none"
          initial={reduce ? { opacity: 0 } : { clipPath: 'circle(0% at 50% 55%)' }}
          animate={reduce ? { opacity: 1 } : { clipPath: 'circle(150% at 50% 55%)' }}
          exit={{ opacity: 0, transition: { duration: 0.22 } }}
          transition={{ duration: reduce ? 0.15 : 0.5, ease: [0.7, 0, 0.2, 1] }}>
          <div aria-hidden className="st-rays pointer-events-none" />
          <div aria-hidden className="halftone-light pointer-events-none absolute inset-0" />
          <div className="relative z-10 flex items-start justify-between gap-3 px-4 pt-4 md:px-8 md:pt-6">
            <div className="min-w-0">
              <Ransom text="SHUFFLE TIME" size="text-[clamp(20px,5.6vw,72px)]" seed={11} className="flex-nowrap" />
              <p className="mt-2 font-display text-lg tracking-wide text-hot md:text-2xl">{sub}</p>
            </div>
            <button type="button" onClick={close} data-snd="back" className="shrink-0 bg-paper px-3 py-1 font-display text-ink shadow-hotsm transition-transform hover:-translate-y-0.5">✕ {t('FERMER')}</button>
          </div>
          <div className="relative z-10 min-h-0 flex-1">
            <Deck key={round} n={Q.length} picked={picked} flipped={flipped} ready={ready} onReady={() => setReady(true)} onPick={pick}
              labelOf={(i) => Q[order[i]].name} front={(i) => <CardFront q={Q[order[i]]} k={order[i]} />} />
          </div>
          <div className="relative z-10 flex min-h-[96px] flex-col items-center justify-center gap-2 px-4 pb-6 pt-2 text-center">
            {flipped && q ? (
              <motion.div className="flex flex-wrap items-center justify-center gap-3" initial={reduce ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: reduce ? 0 : 0.35 }}>
                <button ref={seeRef} type="button" onClick={see} data-snd="open" className="skew bg-hot px-5 py-2 font-display text-xl tracking-wide text-paper shadow-papersm transition-transform hover:-translate-y-0.5">
                  <span className="unskew inline-block">{t('VOIR LE PROJET')} ▶</span>
                </button>
                <button type="button" onClick={deal} data-snd="none" className="border-2 border-paper px-4 py-1.5 font-display text-lg tracking-wide transition-colors hover:bg-paper hover:text-ink">{t('REMÉLANGER')} ↺</button>
              </motion.div>
            ) : (
              <p className="font-display text-base tracking-[0.15em] opacity-75">
                {picked !== null ? '…' : ready ? (fine ? t('Clique sur une carte — ou Tab puis Entrée') : t('Touche une carte')) : t('Mélange…')}
              </p>
            )}
          </div>
          <p className="sr-only" aria-live="polite">{flipped && q ? `${t('Quête tirée')}${col} ${q.name}` : ''}</p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
