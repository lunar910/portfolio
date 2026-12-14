import { useEffect, useRef } from 'react'

// Tache d'encre : la couleur de la section s'étale depuis son titre quand elle arrive à l'écran.
const cssColor = (name) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v ? `rgb(${v.split(/\s+/).join(',')})` : '#000'
}

export default function InkSpread({ target, color, onDone }) {
  const cv = useRef(null)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const sec = target.current
    const canvas = cv.current
    if (!sec || !canvas) return
    let raf = 0
    let started = false
    const run = () => {
      const W = canvas.clientWidth, H = canvas.clientHeight
      canvas.width = W
      canvas.height = H
      const ctx = canvas.getContext('2d')
      const ox = Math.min(W * 0.16, 230), oy = Math.min(140, H * 0.3)
      const maxR = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) * 1.2
      const ph = [Math.random() * 6, Math.random() * 6, Math.random() * 6]
      const drops = Array.from({ length: 14 }, () => ({ a: Math.random() * Math.PI * 2, d: 1.02 + Math.random() * 0.45, s: 0.01 + Math.random() * 0.03 }))
      const fill = cssColor(color)
      const t0 = performance.now(), D = 1350
      const frame = (now) => {
        const p = Math.max(0, Math.min(1, (now - t0) / D)) // l'horodatage de l'image peut précéder t0
        const e = 1 - Math.pow(1 - p, 3)
        const R = maxR * e
        ctx.clearRect(0, 0, W, H)
        ctx.fillStyle = fill
        ctx.beginPath()
        for (let i = 0; i <= 120; i++) {
          const a = (i / 120) * Math.PI * 2
          const r = R * (1 + 0.07 * Math.sin(3 * a + ph[0]) + 0.045 * Math.sin(7 * a + ph[1]) + 0.03 * Math.sin(13 * a + ph[2]))
          const x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y)
        }
        ctx.fill()
        for (const d of drops) { // éclaboussures autour de la tache
          ctx.beginPath()
          ctx.arc(ox + Math.cos(d.a) * R * d.d, oy + Math.sin(d.a) * R * d.d, maxR * d.s * e, 0, Math.PI * 2)
          ctx.fill()
        }
        if (p < 1) raf = requestAnimationFrame(frame)
        else done.current()
      }
      raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return
      started = true
      io.disconnect()
      if (e.boundingClientRect.top < 0) done.current() // on arrive par le haut : pas d'animation
      else run()
    }, { rootMargin: '400px 0px -22% 0px' })
    io.observe(sec)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [target, color])
  return <canvas ref={cv} aria-hidden className="pointer-events-none absolute left-0 top-0 block w-full" style={{ height: 'min(100%, 130vh)' }} />
}
