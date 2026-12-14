import { play } from './sound'

// Plonger dans la télé : la page fonce vers l'écran (zoom centré sur lui) pendant que
// le monde de la télé grandit depuis ce même écran. Sortie : l'inverse. (View Transitions)
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// facteur de zoom pour que l'écran de la télé remplisse la fenêtre
function geometry(rect) {
  const W = window.innerWidth, H = window.innerHeight
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2
  const S = Math.max(W / rect.width, H / rect.height) * 1.12
  return { origin: `${cx.toFixed(1)}px ${cy.toFixed(1)}px`, S }
}

function run(rect, apply, out) {
  if (!rect || reduce() || typeof document.startViewTransition !== 'function') { apply(); return }
  const root = document.documentElement
  const { origin, S } = geometry(rect)
  play('dive')
  root.classList.add('dive-vt')
  if (out) root.classList.add('dive-out')
  let vt
  try { vt = document.startViewTransition(apply) } catch { root.classList.remove('dive-vt', 'dive-out'); apply(); return }
  vt.ready.then(() => {
    const o = { duration: 950, fill: 'both' }
    const ease = 'cubic-bezier(.7,0,.3,1)'
    // la pièce : on fonce dans l'écran (ou on en ressort)
    const page = [
      { transformOrigin: origin, transform: 'scale(1)', filter: 'brightness(1)', easing: ease },
      { transformOrigin: origin, transform: `scale(${S})`, filter: 'brightness(1.6)', offset: 0.62 },
      { transformOrigin: origin, transform: `scale(${S * 1.08})`, filter: 'brightness(2.2)' },
    ]
    // le monde de la télé : apparaît (ou disparaît) une fois l'écran plein cadre
    const world = [
      { transform: 'scale(1.25)', opacity: 0, filter: 'brightness(2.5)' },
      { transform: 'scale(1.25)', opacity: 0, filter: 'brightness(2.5)', offset: 0.5, easing: 'cubic-bezier(.2,.7,.3,1)' },
      { transform: 'scale(1)', opacity: 1, filter: 'brightness(1)' },
    ]
    if (!out) {
      root.animate(page, { ...o, pseudoElement: '::view-transition-old(root)' })
      root.animate(world, { ...o, pseudoElement: '::view-transition-new(root)' })
    } else {
      const back = (k) => [...k].reverse().map((f, i, arr) => ({ ...f, easing: 'cubic-bezier(.45,0,.25,1)', offset: i === 0 ? 0 : i === arr.length - 1 ? 1 : 1 - (k[arr.length - 1 - i].offset ?? 0.5) }))
      root.animate(back(world), { ...o, pseudoElement: '::view-transition-old(root)' })
      root.animate(back(page), { ...o, pseudoElement: '::view-transition-new(root)' })
    }
  }).catch(() => {})
  vt.finished.finally(() => root.classList.remove('dive-vt', 'dive-out'))
}

export const diveIn = (rect, apply) => run(rect, apply, false)
export const diveOut = (rect, apply) => run(rect, apply, true)
