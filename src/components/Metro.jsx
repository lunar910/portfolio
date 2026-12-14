import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Card, Reveal } from './ui'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Parcours en plan de métro (clin d'œil aux Mementos de Persona 5) : une ligne avec ses stations,
// tracée au fil du défilement, une rame qui avance et un panneau « prochain arrêt ».
const JOG = [0, -26, -26, 0, 26, 26, 0, -26, 0] // décalages du tracé, coudes à 45° (ordinateur)
const DOT_Y = 32 // hauteur de la station par rapport au haut de la carte

function topIn(el, root) {
  let y = 0
  let n = el
  while (n && n !== root) { y += n.offsetTop; n = n.offsetParent }
  return y
}

// Tracé : segments verticaux et diagonales à 45°, avec la longueur cumulée (pour la rame)
function build(pts, H) {
  const segs = []
  let L = 0
  const add = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1)
    if (len > 0.01) { segs.push({ x1, y1, x2, y2, len, l0: L }); L += len }
  }
  let px = pts[0].x
  let py = 0
  let d = `M${px} 0`
  const all = [...pts, { x: pts[pts.length - 1].x, y: H, end: true }]
  for (const q of all) {
    const dx = q.x - px
    if (Math.abs(dx) < 0.5) { add(px, py, q.x, q.y); d += ` L${q.x} ${q.y}` } else {
      const h = Math.abs(dx) / 2
      const mid = (py + q.y) / 2
      const ya = Math.max(py, mid - h)
      const yb = Math.min(q.y, mid + h)
      add(px, py, px, ya); add(px, ya, q.x, yb); add(q.x, yb, q.x, q.y)
      d += ` L${px} ${ya} L${q.x} ${yb} L${q.x} ${q.y}`
    }
    px = q.x
    py = q.y
  }
  return { d, segs, L, H, stations: pts }
}

function atY(g, y) {
  const yy = Math.max(0, Math.min(g.H, y))
  const last = g.segs[g.segs.length - 1]
  for (const s of g.segs) {
    if (yy <= s.y2 + 0.001 || s === last) {
      const span = s.y2 - s.y1
      const f = span > 0.001 ? Math.max(0, Math.min(1, (yy - s.y1) / span)) : 1
      return { x: s.x1 + (s.x2 - s.x1) * f, y: s.y1 + (s.y2 - s.y1) * f, l: s.l0 + s.len * f, a: Math.atan2(s.y2 - s.y1, s.x2 - s.x1) }
    }
  }
  return { x: 0, y: 0, l: 0, a: Math.PI / 2 }
}

export default function Metro({ items }) {
  const { t, col } = useI18n()
  const reduce = useReducedMotion()
  const wrap = useRef(null)
  const lis = useRef([])
  const train = useRef(null)
  const geoRef = useRef(null)
  const lastReached = useRef(-1)
  const [geo, setGeo] = useState(null)
  const [md, setMd] = useState(false)
  const [reached, setReached] = useState(-1)
  const [hud, setHud] = useState(false)
  const frac = useMotionValue(reduce ? 1 : 0)
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start 60%', 'end 60%'] })
  const p = useSpring(scrollYProgress, { stiffness: 150, damping: 28, restDelta: 0.0005 })

  useLayoutEffect(() => {
    const root = wrap.current
    if (!root) return undefined
    const measure = () => {
      const wide = window.matchMedia('(min-width: 768px)').matches
      const W = root.clientWidth
      const H = root.clientHeight
      const pts = items.map((_, k) => {
        const li = lis.current[k]
        return { x: wide ? Math.round(W / 2) + JOG[k % JOG.length] : 20, y: li ? topIn(li, root) + DOT_Y : 0 }
      })
      if (!pts.length || !H) return
      const g = { ...build(pts, H), W }
      geoRef.current = g
      setMd(wide)
      setGeo(g)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    return () => ro.disconnect()
  }, [items])

  const update = (v) => {
    const g = geoRef.current
    if (!g) return
    if (reduce) { frac.set(1); setReached(items.length - 1); setHud(false); return }
    const y = v * g.H
    const pt = atY(g, y)
    frac.set(g.L ? pt.l / g.L : 0)
    if (train.current) train.current.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${((pt.a * 180) / Math.PI - 90).toFixed(1)})`)
    let r = -1
    g.stations.forEach((s, k) => { if (s.y <= y + 1) r = k })
    if (r > lastReached.current && r >= 0) play('tick')
    lastReached.current = r
    setReached(r)
    setHud(v > 0.002 && v < 0.998)
  }
  useMotionValueEvent(p, 'change', update)
  useEffect(() => { update(p.get()) }, [geo, reduce]) // eslint-disable-line react-hooks/exhaustive-deps

  const next = reached + 1 < items.length ? items[reached + 1] : null
  const sw = md ? 16 : 12 // épaisseur de la ligne (avec son contour)
  const sw2 = md ? 9 : 6

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-center gap-3 md:justify-center">
        <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-ink bg-hot font-display text-xl text-paper">KM</span>
        <span className="skew inline-block bg-ink px-4 py-1.5 text-paper"><span className="unskew inline-block font-display text-xl tracking-wide">{t('LIGNE KM')}</span></span>
        <span className="font-display text-lg">{t('Direction')}{col} {t('les débuts')}</span>
      </div>

      <div ref={wrap} className="relative mx-auto max-w-5xl">
        {geo && (
          <svg aria-hidden className="pointer-events-none absolute left-0 top-0 overflow-visible" width={geo.W} height={geo.H} data-metro>
            <path d={geo.d} fill="none" stroke="rgb(var(--ink))" strokeWidth={sw} strokeLinejoin="round" />
            <path d={geo.d} fill="none" stroke="rgb(var(--cream))" strokeWidth={sw2} strokeLinejoin="round" />
            <motion.path d={geo.d} fill="none" stroke="rgb(var(--hot))" strokeWidth={sw2} strokeLinejoin="round" style={{ pathLength: frac }} data-metro-run />
            {/* terminus : barres de bout de ligne */}
            <rect x={geo.stations[0].x - 18} y={-4} width={36} height={8} fill="rgb(var(--ink))" />
            <rect x={geo.stations[geo.stations.length - 1].x - 18} y={geo.H - 4} width={36} height={8} fill="rgb(var(--ink))" />
            <text x={geo.stations[0].x + (md ? 26 : 24)} y={5} fontFamily="Anton, sans-serif" fontSize="15" letterSpacing="1.5" fill="rgb(var(--ink))">{t('AUJOURD’HUI')}</text>
            <text x={geo.stations[geo.stations.length - 1].x + (md ? 26 : 24)} y={geo.H + 5} fontFamily="Anton, sans-serif" fontSize="15" letterSpacing="1.5" fill="rgb(var(--ink))">{t('DÉPART')}</text>
            {/* traits vers les cartes (ordinateur) */}
            {md && geo.stations.map((s, k) => {
              const edge = k % 2 ? geo.W / 2 + 64 : geo.W / 2 - 64
              return <line key={`l${k}`} x1={s.x} y1={s.y} x2={edge} y2={s.y} stroke="rgb(var(--ink))" strokeWidth="3" />
            })}
            {geo.stations.map((s, k) => (
              <circle key={k} cx={s.x} cy={s.y} r={md ? 10 : 8} className={`metro-st ${k <= reached ? 'on' : ''}`} data-station={k <= reached ? 'on' : 'off'}
                fill={k <= reached ? 'rgb(var(--hot))' : 'rgb(var(--paper))'} stroke="rgb(var(--ink))" strokeWidth={md ? 4 : 3.5} />
            ))}
            {!reduce && (
              <g ref={train} data-train>
                <rect x={-8} y={-22} width={16} height={44} rx={6} fill="rgb(var(--hot))" stroke="rgb(var(--ink))" strokeWidth="3" />
                <rect x={-4.5} y={9} width={9} height={8} rx={2} fill="rgb(var(--paper))" />
                <rect x={-4.5} y={-5} width={9} height={6} fill="rgb(var(--paper))" opacity=".85" />
                <rect x={-4.5} y={-15} width={9} height={6} fill="rgb(var(--paper))" opacity=".85" />
              </g>
            )}
          </svg>
        )}
        <ol className="relative pb-14 pt-12">
          {items.map((e, k) => (
            <li key={e.label + k} ref={(el) => { lis.current[k] = el }} className={`relative mb-8 pl-12 md:w-1/2 ${k % 2 ? 'md:ml-auto md:pl-16' : 'md:pl-0 md:pr-16'}`}>
              <Reveal>
                <Card dark tilt={k % 2 ? 0.8 : -0.8}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-hot px-2.5 font-display text-base text-paper">{e.when}</span>
                    <span className="rounded-sm border-2 border-paper/60 px-1.5 font-mono text-[11px] font-bold">{e.kind}</span>
                    <span className="ml-auto font-mono text-[11px] font-bold opacity-50">ST.{String(k + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl uppercase leading-tight">{e.label}</h3>
                  <p className="mt-1 text-[15px] font-semibold leading-snug opacity-85">{e.note}</p>
                </Card>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      {createPortal(
        <AnimatePresence>
          {hud && (
            <motion.div key="hud" aria-hidden data-metro-hud
              className="pointer-events-none fixed left-3 top-[76px] z-[44] max-w-[min(340px,calc(100vw-24px))] md:left-6"
              initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
              <div className="skew border-l-[6px] border-hot bg-ink px-4 py-2 text-paper shadow-hotsm">
                <div className="unskew overflow-hidden">
                  <div className="font-mono text-[10px] font-bold tracking-[0.2em] text-hot">{next ? t('PROCHAIN ARRÊT') : t('TERMINUS')}</div>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div key={next ? next.label : 'end'} className="truncate font-display text-lg leading-tight"
                      initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }} transition={{ duration: 0.22 }}>
                      {next ? next.label : t('Tout le monde descend')}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}
