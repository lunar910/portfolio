import { useSyncExternalStore } from 'react'

// Sons d'interface originaux, synthétisés en direct (Web Audio) : aucun fichier, aucun son de jeu.
// Coupés par défaut (on visite souvent un portfolio au bureau), choix gardé dans le navigateur.
const KEY = 'km-sound'
let on = (() => { try { return localStorage.getItem(KEY) === '1' } catch { return false } })()
let ctx = null
let out = null
let noiseBuf = null
const subs = new Set()
const lastAt = {}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    out = ctx.createGain()
    out.gain.value = 0.55
    const comp = ctx.createDynamicsCompressor() // évite la saturation quand les sons se superposent
    out.connect(comp)
    comp.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

// Note simple avec enveloppe courte
function tone(c, { f = 880, f2, type = 'square', t = 0, d = 0.06, v = 0.05, a = 0.004 }) {
  const o = c.createOscillator()
  const g = c.createGain()
  const t0 = c.currentTime + t
  o.type = type
  o.frequency.setValueAtTime(f, t0)
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(v, t0 + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d)
  o.connect(g)
  g.connect(out)
  o.start(t0)
  o.stop(t0 + d + 0.03)
}

// Souffle filtré (rideau, impacts)
function noise(c, { t = 0, d = 0.3, v = 0.12, f = 800, f2 = 3000, q = 1, type = 'bandpass' }) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const ch = noiseBuf.getChannelData(0)
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1
  }
  const s = c.createBufferSource()
  const flt = c.createBiquadFilter()
  const g = c.createGain()
  const t0 = c.currentTime + t
  s.buffer = noiseBuf
  flt.type = type
  flt.Q.value = q
  flt.frequency.setValueAtTime(f, t0)
  flt.frequency.exponentialRampToValueAtTime(f2, t0 + d)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(v, t0 + d * 0.3)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d)
  s.connect(flt)
  flt.connect(g)
  g.connect(out)
  s.start(t0)
  s.stop(t0 + d + 0.03)
}

const SOUNDS = {
  tick: (c) => tone(c, { f: 1900, f2: 1350, type: 'triangle', d: 0.035, v: 0.05 }),
  select: (c) => { tone(c, { f: 880, d: 0.05, v: 0.04 }); tone(c, { f: 1320, t: 0.045, d: 0.07, v: 0.04 }) },
  back: (c) => { tone(c, { f: 740, d: 0.05, v: 0.035 }); tone(c, { f: 494, t: 0.045, d: 0.08, v: 0.035 }) },
  toggle: (c) => tone(c, { f: 600, f2: 1250, type: 'triangle', d: 0.09, v: 0.07 }),
  open: (c) => { tone(c, { f: 300, f2: 900, type: 'sawtooth', d: 0.12, v: 0.03 }); noise(c, { d: 0.14, v: 0.05, f: 2000, f2: 6000 }) },
  swoosh: (c) => { noise(c, { d: 0.42, v: 0.16, f: 300, f2: 4200, q: 0.9 }); tone(c, { f: 140, f2: 50, type: 'sine', t: 0.3, d: 0.25, v: 0.18 }) },
  type: (c) => tone(c, { f: 2300 + Math.random() * 300, d: 0.018, v: 0.016 }),
  rank: (c) => [784, 988, 1175, 1568].forEach((f, i) => tone(c, { f, type: 'triangle', t: i * 0.07, d: 0.14, v: 0.06 })),
  max: (c) => {
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(c, { f, type: 'triangle', t: i * 0.06, d: 0.22, v: 0.06 }))
    noise(c, { t: 0.3, d: 0.5, v: 0.04, f: 4000, f2: 9000, type: 'highpass' })
  },
  attack: (c) => {
    noise(c, { d: 0.6, v: 0.22, f: 200, f2: 5000, q: 0.7 })
    tone(c, { f: 110, f2: 40, type: 'sine', t: 0.05, d: 0.5, v: 0.3 })
    ;[392, 523, 659, 784].forEach((f, i) => tone(c, { f, type: 'sawtooth', t: 0.35 + i * 0.05, d: 0.18, v: 0.03 }))
  },
  static: (c) => noise(c, { d: 0.32, v: 0.09, f: 2500, f2: 7000, q: 0.4, type: 'highpass' }),
  shatter: (c) => {
    noise(c, { d: 0.35, v: 0.2, f: 3000, f2: 9000, q: 0.6, type: 'highpass' })
    tone(c, { f: 160, f2: 60, type: 'sine', d: 0.25, v: 0.2 })
    for (let i = 0; i < 5; i++) tone(c, { f: 2200 + Math.random() * 2600, type: 'triangle', t: 0.04 + i * 0.035 + Math.random() * 0.03, d: 0.12, v: 0.035 })
  },
  stamp: (c) => { tone(c, { f: 95, f2: 42, type: 'sine', d: 0.22, v: 0.3 }); noise(c, { d: 0.09, v: 0.12, f: 900, f2: 300, q: 0.8, type: 'lowpass' }) },
  wave: (c) => { noise(c, { d: 0.75, v: 0.1, f: 250, f2: 3500, q: 1.4 }); tone(c, { f: 330, f2: 990, type: 'triangle', d: 0.6, v: 0.035 }) },
  tear: (c) => { // papier qui se déchire : petites salves de souffle
    for (let i = 0; i < 10; i++) noise(c, { t: i * 0.032 + Math.random() * 0.02, d: 0.05 + Math.random() * 0.05, v: 0.13, f: 1300 + Math.random() * 2600, f2: 600 + Math.random() * 1400, q: 2.2 })
  },
  tv: (c) => { // télé qui s'éteint puis se rallume
    tone(c, { f: 1400, f2: 70, type: 'sine', d: 0.32, v: 0.12 })
    noise(c, { d: 0.18, v: 0.06, f: 5000, f2: 9000, type: 'highpass' })
    noise(c, { t: 0.52, d: 0.35, v: 0.1, f: 2500, f2: 6000, q: 0.5, type: 'highpass' })
    tone(c, { f: 180, f2: 900, type: 'triangle', t: 0.55, d: 0.25, v: 0.05 })
  },
  dive: (c) => { noise(c, { d: 0.75, v: 0.14, f: 6000, f2: 300, q: 0.8 }); tone(c, { f: 900, f2: 110, type: 'triangle', d: 0.65, v: 0.05 }) },
  slap: (c) => {
    noise(c, { d: 0.14, v: 0.4, f: 2600, f2: 600, q: 0.6, type: 'lowpass' })
    noise(c, { t: 0.005, d: 0.05, v: 0.22, f: 6000, f2: 9000, type: 'highpass' })
    tone(c, { f: 260, f2: 70, type: 'sine', d: 0.2, v: 0.3 })
  },
  error: (c) => { tone(c, { f: 220, d: 0.09, v: 0.045 }); tone(c, { f: 185, t: 0.1, d: 0.14, v: 0.045 }) },
  shuffle: (c) => { // cartes qu'on bat : petites claques de papier
    for (let i = 0; i < 16; i++) noise(c, { t: i * 0.038 + Math.random() * 0.01, d: 0.03, v: 0.14, f: 1800 + Math.random() * 2400, f2: 900, q: 1.6 })
  },
  flip: (c) => {
    noise(c, { d: 0.14, v: 0.12, f: 700, f2: 4200, q: 1 })
    ;[880, 1175, 1568].forEach((f, i) => tone(c, { f, type: 'triangle', t: 0.1 + i * 0.07, d: 0.22, v: 0.05 }))
  },
  spray: (c) => { // on secoue la bombe, puis les jets (calés sur le dessin du tag)
    ;[0, 0.09, 0.18].forEach((t) => tone(c, { f: 2900, f2: 2200, type: 'square', t, d: 0.025, v: 0.03 }))
    ;[[0.32, 0.26], [0.58, 0.2], [0.78, 0.2], [1.0, 0.46], [1.5, 0.26], [1.74, 0.1], [1.86, 0.2]].forEach(([t, d]) => noise(c, { t, d, v: 0.09, f: 4200, f2: 6500, q: 0.4, type: 'highpass' }))
  },
}

export function play(name) {
  if (!on || !SOUNDS[name]) return
  const now = performance.now()
  if (now - (lastAt[name] || 0) < 30) return // anti-rafale
  lastAt[name] = now
  try { const c = audio(); if (c) SOUNDS[name](c) } catch { /* audio indisponible : on reste muet */ }
}

export const isSoundOn = () => on
export function setSound(v) {
  on = !!v
  try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* stockage indisponible */ }
  subs.forEach((f) => f())
  if (on) play('toggle')
}
export function useSoundOn() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => on, () => false)
}

// Sons automatiques : clic sur boutons et liens, survol des menus.
// data-snd="back|toggle|open|none…" sur un élément change son son ; data-snd-hover active le survol.
export function installUiSounds() {
  let hovered = null
  const onClick = (e) => {
    if (!on) return
    const el = e.target.closest?.('button, a[href], [role="button"]')
    if (!el || el.disabled) return
    const s = el.getAttribute('data-snd')
    if (s === 'none') return
    if (!s && el.matches('a[href^="#"]') && !el.hasAttribute('data-no-wipe')) return // le rideau a son propre son
    play(s || 'select')
  }
  const onOver = (e) => {
    if (!on || e.pointerType === 'touch') return
    const el = e.target.closest?.('nav a, [role="tab"], [role="option"], [data-snd-hover]')
    if (el === hovered) return
    hovered = el
    if (el) play('tick')
  }
  document.addEventListener('click', onClick, true)
  document.addEventListener('pointerover', onOver)
  return () => {
    document.removeEventListener('click', onClick, true)
    document.removeEventListener('pointerover', onOver)
  }
}
