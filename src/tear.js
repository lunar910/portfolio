import { play } from './sound'

// Changement de langue : la page se déchire comme du papier et ses deux moitiés s'envolent,
// la page dans l'autre langue apparaît dessous. Les moitiés sont des copies figées de la page.
let busy = false

function tearLine() {
  const pts = []
  let x = 50 + (Math.random() - 0.5) * 6
  for (let y = -5; y <= 105; y += 2.5) {
    x = Math.max(41, Math.min(59, x + (Math.random() - 0.5) * 3.4))
    pts.push([x + (Math.random() - 0.5) * 1.4, y])
  }
  return pts
}
const clipFor = (pts, side) => {
  const edge = pts.map(([x, y]) => `${x.toFixed(2)}% ${y}%`).join(', ')
  return side === 'L' ? `polygon(-30% -5%, ${edge}, -30% 105%)` : `polygon(130% -5%, ${edge}, 130% 105%)`
}

// Copie figée de la page : sans éléments fixes, sans id, toiles recopiées, vidéos remplacées
function snapshot(root) {
  const clone = root.cloneNode(true)
  clone.removeAttribute('id')
  const orig = root.querySelectorAll('*'), copy = clone.querySelectorAll('*')
  const drop = []
  for (let i = 0; i < orig.length; i++) {
    const o = orig[i], c = copy[i]
    if (!c) continue
    c.removeAttribute('id')
    if (getComputedStyle(o).position === 'fixed') { drop.push(c); continue }
    if (o.tagName === 'CANVAS') { try { c.getContext('2d').drawImage(o, 0, 0) } catch { /* toile vide */ } }
    else if (o.tagName === 'IFRAME' || o.tagName === 'VIDEO') {
      const r = o.getBoundingClientRect()
      const ph = document.createElement('div')
      ph.style.cssText = `width:${r.width}px;height:${r.height}px;background:#000`
      drop.push([c, ph])
    } else if (o.tagName === 'INPUT' || o.tagName === 'TEXTAREA') c.value = o.value
  }
  drop.forEach((d) => (Array.isArray(d) ? d[0].replaceWith(d[1]) : d.remove()))
  return clone
}
function copyCanvases(from, to) {
  const a = from.querySelectorAll('canvas'), b = to.querySelectorAll('canvas')
  a.forEach((cv, i) => { try { b[i]?.getContext('2d').drawImage(cv, 0, 0) } catch { /* rien */ } })
}

const TILES = ['bg-hot text-paper', 'bg-paper text-ink', 'bg-ink text-paper', 'bg-paper text-ink font-serif']

export function tearTo(apply, word) {
  const root = document.getElementById('root')
  if (busy || !root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return }
  busy = true
  play('tear')
  const W = document.documentElement.clientWidth, H = window.innerHeight, sy = window.scrollY
  const bg = getComputedStyle(document.body).backgroundColor
  const pts = tearLine()
  const a = snapshot(root)
  const b = a.cloneNode(true)
  copyCanvases(a, b)

  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.inert = true
  layer.style.cssText = 'position:fixed;inset:0;z-index:48;pointer-events:none;overflow:hidden'

  // le nom de la langue, révélé par la déchirure
  const label = document.createElement('div')
  label.style.cssText = 'position:absolute;left:50%;top:50%;display:flex;gap:3px;align-items:flex-end;white-space:nowrap'
  label.innerHTML = [...word].map((ch, i) => `<span class="inline-block px-[0.1em] pt-[0.05em] font-display text-[clamp(44px,9vw,120px)] leading-none ${TILES[(i * 7 + 3) % TILES.length]}" style="transform:rotate(${((i * 37) % 9) - 4}deg)">${ch}</span>`).join('')
  layer.appendChild(label)

  const half = (clone, side) => {
    const wrap = document.createElement('div') // liseré blanc + ombre qui suivent le bord déchiré
    wrap.style.cssText = `position:absolute;inset:0;will-change:transform;filter:drop-shadow(${side === 'L' ? 3 : -3}px 0 0 rgb(var(--paper))) drop-shadow(0 12px 16px rgb(0 0 0 / .45))`
    const clip = document.createElement('div')
    clip.style.cssText = `position:absolute;inset:0;overflow:hidden;clip-path:${clipFor(pts, side)}`
    const page = document.createElement('div')
    page.style.cssText = `position:absolute;left:0;top:${-sy}px;width:${W}px;background:${bg}`
    page.appendChild(clone)
    clip.appendChild(page)
    wrap.appendChild(clip)
    layer.appendChild(wrap)
    return wrap
  }
  const L = half(a, 'L'), R = half(b, 'R')
  document.body.appendChild(layer)

  requestAnimationFrame(() => {
    apply() // la page change de langue sous les deux moitiés
    const fly = (el, dir) => el.animate([
      { transform: 'translate(0,0) rotate(0deg)' },
      { transform: `translate(${dir * 7}px,0) rotate(${dir * 0.4}deg)`, offset: 0.16 },
      { transform: `translate(${dir * W * 0.68}px,${H * (dir < 0 ? 0.16 : 0.1)}px) rotate(${dir * (dir < 0 ? 14 : 17)}deg)` },
    ], { duration: 950, easing: 'cubic-bezier(.45,0,.8,.35)', fill: 'forwards' })
    fly(L, -1)
    fly(R, 1)
    label.animate([
      { transform: 'translate(-50%,-50%) rotate(-6deg) scale(.55)', opacity: 0 },
      { transform: 'translate(-50%,-50%) rotate(-6deg) scale(1.08)', opacity: 1, offset: 0.35 },
      { transform: 'translate(-50%,-50%) rotate(-6deg) scale(1)', opacity: 1, offset: 0.75 },
      { transform: 'translate(-50%,-50%) rotate(-6deg) scale(1)', opacity: 0 },
    ], { duration: 1250, easing: 'ease-out', fill: 'forwards' })
    setTimeout(() => { layer.remove(); busy = false }, 1300)
  })
}
