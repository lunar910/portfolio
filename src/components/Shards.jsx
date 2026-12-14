import { useEffect, useRef } from 'react'

// Fond vivant : des éclats géométriques dérivent et fuient la souris (ou le doigt).
// Une toile de la taille de l'écran, collée en haut de la section pendant qu'on la traverse.
const cssColor = (name) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v ? `rgb(${v.split(/\s+/).join(',')})` : '#000'
}
const rnd = (a, b) => a + Math.random() * (b - a)

function shapeOf(s) {
  const k = Math.random()
  if (k < 0.45) return [[0, -s], [s * 0.38, s * 0.25], [-s * 0.32, s * 0.55]] // éclat
  if (k < 0.75) return [[0, -s], [s * 0.45, 0], [0, s], [-s * 0.45, 0]] // losange
  return [[-s, -s * 0.12], [s, -s * 0.16], [s * 0.82, s * 0.14], [-s * 0.86, s * 0.12]] // lame
}

export default function Shards({ base = '--paper', accent = '--hot', baseAlpha = [0.06, 0.16], accentAlpha = [0.35, 0.7], sticky = true }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = window.innerWidth < 700
    const count = small ? 14 : 26
    let W = 0, H = 0, raf = 0, visible = false, shards = []
    const mouse = { x: -9999, y: -9999 }
    let lastScroll = window.scrollY

    const seed = () => {
      shards = Array.from({ length: count }, () => {
        const acc = Math.random() < 0.3
        return {
          x: rnd(0, W), y: rnd(0, H), vx: 0, vy: 0,
          a: rnd(0, Math.PI * 2), va: rnd(-0.005, 0.005),
          dx: rnd(-0.18, 0.18), dy: rnd(-0.14, 0.14), depth: rnd(0.4, 1.2),
          pts: shapeOf(rnd(small ? 7 : 9, small ? 22 : 34)), acc,
          al: acc ? rnd(...accentAlpha) : rnd(...baseAlpha),
        }
      })
    }
    const resize = () => {
      const r = cv.getBoundingClientRect()
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      cv.width = w * dpr
      cv.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (!shards.length || Math.abs(w - W) > 40) { W = w; H = h; seed() } else { W = w; H = h }
      if (reduce) draw()
    }
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      const cb = cssColor(base), ca = cssColor(accent)
      for (const p of shards) {
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.a)
        ctx.globalAlpha = p.al
        ctx.fillStyle = p.acc ? ca : cb
        ctx.beginPath()
        p.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
    }
    const step = () => {
      raf = requestAnimationFrame(step)
      if (!visible || document.hidden) return
      const R = small ? 120 : 170
      for (const p of shards) {
        const ddx = p.x - mouse.x, ddy = p.y - mouse.y
        const d2 = ddx * ddx + ddy * ddy
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1
          const f = (1 - d / R) * 1.7
          p.vx += (ddx / d) * f
          p.vy += (ddy / d) * f
        }
        p.vx *= 0.91
        p.vy *= 0.91
        p.x += p.dx + p.vx
        p.y += p.dy + p.vy
        p.a += p.va + p.vx * 0.012
        if (p.x < -50) p.x = W + 50
        else if (p.x > W + 50) p.x = -50
        if (p.y < -50) p.y = H + 50
        else if (p.y > H + 50) p.y = -50
      }
      draw()
    }
    const onMove = (e) => {
      const r = cv.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999 }
    const onScroll = () => {
      const dy = window.scrollY - lastScroll
      lastScroll = window.scrollY
      if (!visible || reduce) return
      const k = Math.max(-30, Math.min(30, dy)) * 0.05
      for (const p of shards) p.vy -= k * p.depth // les éclats « traînent » derrière le défilement
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(cv.parentElement)
    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    resize()
    if (!reduce) {
      raf = requestAnimationFrame(step)
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
      window.addEventListener('scroll', onScroll, { passive: true })
    }
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
    }
  }, [base, accent]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <canvas ref={ref} className={`${sticky ? 'sticky top-0 h-[100svh] max-h-full' : 'h-full'} block w-full`} />
    </div>
  )
}
