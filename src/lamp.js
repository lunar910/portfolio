// Lampe : les ombres dures se tournent à l'opposé de la souris, comme une lampe qu'on déplace.
// Sur écran tactile (ou souris hors de la fenêtre), la lampe reste en haut à gauche : les ombres bougent au défilement.
const SEL = '[class*="shadow-hot"],[class*="shadow-ink"],[class*="shadow-paper"]'

export function installLamp() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  let mx = 0, my = 0, mouse = false, raf = 0
  const cur = new WeakMap() // valeurs affichées, lissées d'une image à l'autre

  const tick = () => {
    raf = 0
    const W = window.innerWidth, H = window.innerHeight
    const lx = mouse ? mx : W * 0.3, ly = mouse ? my : -H * 0.4
    const todo = []
    for (const el of document.querySelectorAll(SEL)) { // d'abord toutes les lectures…
      const r = el.getBoundingClientRect()
      if (!r.width || r.bottom < -60 || r.top > H + 60) continue
      const dx = r.left + r.width / 2 - lx, dy = r.top + r.height / 2 - ly
      const d = Math.hypot(dx, dy) || 1
      const k = Math.max(0.35, Math.min(1.5, d / 420)) * Math.SQRT2 // plus loin de la lampe = ombre plus longue
      todo.push([el, (dx / d) * k, (dy / d) * k])
    }
    let again = false
    for (const [el, tx, ty] of todo) { // …puis toutes les écritures
      const c = cur.get(el) || { x: 1, y: 1 }
      const nx = c.x + (tx - c.x) * 0.3, ny = c.y + (ty - c.y) * 0.3
      if (Math.abs(nx - tx) > 0.01 || Math.abs(ny - ty) > 0.01) again = true
      cur.set(el, { x: nx, y: ny })
      el.style.setProperty('--sx', nx.toFixed(3))
      el.style.setProperty('--sy', ny.toFixed(3))
    }
    if (again) schedule()
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(tick) }
  const onMove = (e) => { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; mouse = true; schedule() }
  const onOut = (e) => { if (!e.relatedTarget) { mouse = false; schedule() } }

  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('mouseout', onOut)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  const mo = new MutationObserver(schedule) // nouvelles cartes (fiche ouverte, pop-up…)
  mo.observe(document.getElementById('root') || document.body, { childList: true, subtree: true })
  schedule()
  return () => {
    cancelAnimationFrame(raf)
    mo.disconnect()
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('mouseout', onOut)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  }
}
