import { flushSync } from 'react-dom'
import { play } from './sound'

// Changement de mode façon vieille télé : l'image s'écrase en ligne, puis en point, s'éteint,
// et la nouvelle se rallume (point → ligne → plein écran). Utilise les View Transitions.
// Sans View Transitions : fallback() (s'il existe) ou changement direct.
export function tvSwitch(apply, fallback) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) { apply(); return }
  if (typeof document.startViewTransition !== 'function') { (fallback || apply)(); return }
  const root = document.documentElement
  play('tv')
  root.classList.add('tv-vt')
  let vt
  try { vt = document.startViewTransition(() => flushSync(apply)) } catch { root.classList.remove('tv-vt'); apply(); return }
  vt.ready.then(() => {
    const o = { duration: 1050, fill: 'both' }
    root.animate([
      { transform: 'scale(1,1)', filter: 'brightness(1)', opacity: 1, easing: 'cubic-bezier(.7,0,.9,.5)' },
      { transform: 'scale(1,.006)', filter: 'brightness(4)', opacity: 1, offset: 0.2 },
      { transform: 'scale(.006,.006)', filter: 'brightness(7)', opacity: 1, offset: 0.34 },
      { transform: 'scale(0,0)', filter: 'brightness(7)', opacity: 0, offset: 0.42 },
      { transform: 'scale(0,0)', opacity: 0 },
    ], { ...o, pseudoElement: '::view-transition-old(root)' })
    root.animate([
      { transform: 'scale(0,0)', filter: 'brightness(7)', opacity: 0 },
      { transform: 'scale(0,0)', filter: 'brightness(7)', opacity: 0, offset: 0.5 },
      { transform: 'scale(.012,.006)', filter: 'brightness(7)', opacity: 1, offset: 0.54, easing: 'cubic-bezier(.2,.7,.3,1)' },
      { transform: 'scale(1,.006)', filter: 'brightness(4)', opacity: 1, offset: 0.7, easing: 'cubic-bezier(.2,.7,.3,1)' },
      { transform: 'scale(1,1)', filter: 'brightness(1)', opacity: 1 },
    ], { ...o, pseudoElement: '::view-transition-new(root)' })
  }).catch(() => {})
  vt.finished.finally(() => root.classList.remove('tv-vt'))
}
