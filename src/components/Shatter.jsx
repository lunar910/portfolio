import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { play } from '../sound'

// Écran qui se brise en éclats (ouverture d'une fiche projet), depuis le point d'impact.
export const shatter = (x, y) => window.dispatchEvent(new CustomEvent('km:shatter', { detail: { x, y } }))

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const INNER = ['rgb(var(--ink))', 'rgb(var(--hot))', 'rgb(var(--paper))', 'rgb(var(--ink))', 'rgb(var(--hot2))']
const OUTER = ['rgb(var(--ink))', 'rgb(var(--hot))', 'rgb(var(--ink))', 'rgb(var(--hot2))']

function makeShards(x, y, W, H) {
  const N = 13
  const step = (Math.PI * 2) / N
  const angles = Array.from({ length: N }, (_, k) => k * step + (Math.random() - 0.5) * step * 0.7)
  const far = Math.hypot(W, H) * 1.2
  const m = Math.min(W, H)
  const P = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r]
  const out = []
  for (let k = 0; k < N; k++) {
    const a0 = angles[k]
    const a1 = k === N - 1 ? angles[0] + Math.PI * 2 : angles[k + 1]
    const r1a = m * (0.1 + Math.random() * 0.08), r1b = m * (0.1 + Math.random() * 0.08)
    const r2a = m * (0.36 + Math.random() * 0.14), r2b = m * (0.36 + Math.random() * 0.14)
    const rings = [
      [[x, y], P(a0, r1a), P(a1, r1b)],
      [P(a0, r1a), P(a0, r2a), P(a1, r2b), P(a1, r1b)],
      [P(a0, r2a), P(a0, far), P(a1, far), P(a1, r2b)],
    ]
    rings.forEach((pts, ring) => {
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length
      const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
      const dir = Math.atan2(cy - y, cx - x)
      const dist = Math.hypot(W, H) * (0.45 + ring * 0.25) + Math.random() * 160 // assez loin pour sortir de l'écran
      out.push({
        id: `${k}-${ring}`,
        pts: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '),
        dx: Math.cos(dir) * dist,
        dy: Math.sin(dir) * dist + 90, // la gravité les tire un peu vers le bas
        rot: (Math.random() - 0.5) * 80,
        delay: 0.1 + ring * 0.035 + Math.random() * 0.05,
        fill: ring < 2 ? INNER[(k * 2 + ring) % INNER.length] : OUTER[k % OUTER.length],
      })
    })
  }
  return out
}

export default function Shatter() {
  const [hit, setHit] = useState(null)
  useEffect(() => {
    const h = (e) => {
      if (reduceMotion()) return
      const W = window.innerWidth, H = window.innerHeight
      const x = Math.max(0, Math.min(W, e.detail?.x ?? W / 2)), y = Math.max(0, Math.min(H, e.detail?.y ?? H / 2))
      play('shatter')
      setHit({ key: Date.now(), x, y, W, H, shards: makeShards(x, y, W, H) })
    }
    window.addEventListener('km:shatter', h)
    return () => window.removeEventListener('km:shatter', h)
  }, [])
  useEffect(() => {
    if (!hit) return
    const id = setTimeout(() => setHit(null), 900)
    return () => clearTimeout(id)
  }, [hit])
  return (
    <AnimatePresence>
      {hit && (
        <motion.svg key={hit.key} aria-hidden className="pointer-events-none fixed inset-0 z-[70]" width={hit.W} height={hit.H} viewBox={`0 0 ${hit.W} ${hit.H}`}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}>
          {hit.shards.map((s) => (
            <motion.polygon key={s.id} points={s.pts} fill={s.fill} stroke="rgb(var(--paper))" strokeWidth="2.5" strokeLinejoin="round"
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              animate={{ x: s.dx, y: s.dy, rotate: s.rot, opacity: [1, 1, 0] }}
              transition={{ delay: s.delay, duration: 0.55, ease: [0.6, 0, 0.9, 0.5], opacity: { delay: s.delay, duration: 0.55, times: [0, 0.75, 1] } }} />
          ))}
          <motion.circle cx={hit.x} cy={hit.y} fill="rgb(var(--paper))" initial={{ r: 0, opacity: 0.95 }} animate={{ r: 90, opacity: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }} />
        </motion.svg>
      )}
    </AnimatePresence>
  )
}
