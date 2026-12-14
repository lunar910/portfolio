import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Signature « KM » bombée à la peinture quand on arrive en bas de page (tracé original).
// Un clic la rebombe. Mouvement réduit : la signature est déjà posée.
const STROKES = [
  { d: 'M31 20 C29 48 27 78 24 106', t: 0.32, w: 0.24 }, // K : jambage
  { d: 'M74 18 C60 38 46 54 31 64', t: 0.58, w: 0.18 }, // K : bras
  { d: 'M35 62 C50 76 64 94 78 108 L90 103', t: 0.78, w: 0.2 }, // K : jambe
  { d: 'M97 108 C101 80 104 50 109 22 C117 44 125 64 133 80 C141 62 149 40 159 20 C161 50 163 80 167 108 C169 116 177 117 184 109', t: 1.0, w: 0.46 }, // M
  { d: 'M12 126 C70 112 140 110 214 98', t: 1.5, w: 0.24 }, // soulignement
  { d: 'M203 89 L216 98 L201 108', t: 1.74, w: 0.1 }, // flèche
  { d: 'M201 24 L205 35 L216 35 L207 42 L211 53 L201 46 L191 53 L195 42 L186 35 L197 35 Z', t: 1.86, w: 0.2 }, // étoile
]
const DRIPS = [ // coulures
  { x: 24, y: 106, l: 22, t: 1.6, w: 1.5 },
  { x: 81, y: 107, l: 12, t: 1.8, w: 1.1 },
  { x: 167, y: 108, l: 30, t: 1.7, w: 1.7 },
  { x: 120, y: 112, l: 14, t: 1.95, w: 1.2 },
]
const vars = (t, w) => ({ '--t': `${t}s`, '--d': `${w}s` })

export default function SprayTag() {
  const { t } = useI18n()
  const btn = useRef(null)
  const refs = useRef([])
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [state, setState] = useState(reduce ? 'done' : 'wait')
  const [run, setRun] = useState(0)
  const [dots, setDots] = useState([])
  const inView = useInView(btn, { once: true, amount: 0.6 })

  useEffect(() => {
    if (inView && state === 'wait') { setState('go'); play('spray') }
  }, [inView]) // eslint-disable-line react-hooks/exhaustive-deps

  // Postillons de peinture le long des traits (positions fixes, calculées une fois)
  useEffect(() => {
    let seed = 11
    const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
    const out = []
    refs.current.forEach((p, i) => {
      if (!p?.getTotalLength) return
      const L = p.getTotalLength()
      const n = Math.round(L / 8)
      for (let j = 0; j < n; j++) {
        const s = r() * L
        const a = p.getPointAtLength(s)
        const b = p.getPointAtLength(Math.min(L, s + 1))
        const ang = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2
        const off = (r() < 0.5 ? -1 : 1) * (6.5 + r() * 7)
        out.push({ x: a.x + Math.cos(ang) * off, y: a.y + Math.sin(ang) * off, r: 0.5 + r() * 1.1, t: STROKES[i].t + STROKES[i].w * (s / L) })
      }
    })
    setDots(out)
  }, [])

  const again = () => {
    if (reduce) return
    setState('go')
    setRun((n) => n + 1)
    play('spray')
  }

  return (
    <button ref={btn} type="button" onClick={again} data-snd="none" title={t('Rebomber')} data-tag={state}
      aria-label={t('Signature KM à la bombe — clique pour la rebomber')}
      className={`tag block w-[210px] -rotate-6 transition-transform duration-300 hover:-rotate-3 md:w-[240px] ${state}`}>
      <svg key={run} viewBox="0 0 230 150" className="h-auto w-full overflow-visible" aria-hidden>
        <defs>
          <filter id="tag-rough" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="3.2" />
          </filter>
          <filter id="tag-haze" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4" /></filter>
        </defs>
        <g filter="url(#tag-haze)" opacity=".3">
          {STROKES.map((s, i) => <path key={i} className="s" pathLength="1" d={s.d} style={vars(s.t, s.w)} fill="none" stroke="rgb(var(--hot))" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />)}
        </g>
        <g filter="url(#tag-rough)">
          {STROKES.map((s, i) => <path key={i} ref={(el) => { refs.current[i] = el }} className="s" pathLength="1" d={s.d} style={vars(s.t, s.w)} fill="none" stroke="rgb(var(--hot))" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />)}
          {DRIPS.map((q, i) => <path key={i} className="s drip" pathLength="1" d={`M${q.x} ${q.y} L${q.x} ${q.y + q.l}`} style={vars(q.t, q.w)} fill="none" stroke="rgb(var(--hot))" strokeWidth="3.6" strokeLinecap="round" />)}
        </g>
        <g fill="rgb(var(--hot))">
          {dots.map((p, i) => <circle key={i} className="dot" cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.r.toFixed(2)} style={{ '--t': `${p.t.toFixed(2)}s` }} />)}
          {DRIPS.map((q, i) => <circle key={`b${i}`} className="dot" cx={q.x} cy={q.y + q.l + 1} r="2.7" style={{ '--t': `${(q.t + q.w - 0.05).toFixed(2)}s` }} />)}
        </g>
      </svg>
    </button>
  )
}
