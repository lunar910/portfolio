import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { Ransom, Reveal } from './ui'
import { useI18n } from '../i18n'
import { inFrame } from '../download'
import { play } from '../sound'
import { diveIn, diveOut } from '../dive'

// Lecteur de la série Nox & Pico : une télé rétro, une mire pixel art, de la neige au changement de chaîne.
// Lecture : MP4 (episode.src) en priorité, sinon lecteur TikTok (episode.tiktok), sinon la mire « NO SIGNAL ».

// Police pixel 3×5 (15 bits par caractère, lignes de haut en bas)
const FONT = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111101101101', N: '110101101101101', O: '111101101101111',
  P: '111101111100100', Q: '010101101110011', R: '111101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101101111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100110101010', 7: '111001010010010', 8: '010101010101010',
  9: '010101011001110', '&': '010101010101011', ' ': '000000000000000',
}
const textW = (s, k) => s.length * 4 * k - k
function pixText(ctx, s, x, y, k, color) {
  ctx.fillStyle = color
  let cx = x
  for (const ch of s) {
    const g = FONT[ch] || FONT[' ']
    for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(cx + (i % 3) * k, y + Math.floor(i / 3) * k, k, k)
    cx += 4 * k
  }
}
const cssColor = (name) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v ? `rgb(${v.split(/\s+/).join(',')})` : '#000'
}

export const tiktokId = (u = '') => (String(u).match(/video\/(\d+)/) || String(u).match(/^(\d{8,})$/) || [])[1] || ''
// L'aperçu Claude et les fichiers ouverts en local bloquent les lecteurs externes
const canEmbed = !inFrame && /^https?:$/.test(location.protocol)

// Mire animée en 45 × 80 pixels, agrandie sans lissage
function TestCard({ label, sub, snowUntil }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    const W = 45, H = 80
    let raf = 0, frame = 0, last = 0, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(cv)
    const draw = (now) => {
      raf = requestAnimationFrame(draw)
      if (!visible || now - last < 80) return // ~12 images/s, rendu « pixel »
      last = now
      frame++
      if (!reduce && snowUntil.current > now) {
        const img = ctx.createImageData(W, H)
        for (let i = 0; i < img.data.length; i += 4) { const v = (Math.random() * 255) | 0; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255 }
        ctx.putImageData(img, 0, 0)
        return
      }
      const c = { hot: cssColor('--hot'), hot2: cssColor('--hot2'), ink: cssColor('--ink'), paper: cssColor('--paper'), cream: cssColor('--cream') }
      ctx.fillStyle = c.ink
      ctx.fillRect(0, 0, W, H)
      ;[c.paper, c.cream, c.hot, c.hot2, c.paper, c.hot, c.cream].forEach((b, k) => { ctx.fillStyle = b; ctx.fillRect(1 + k * 6, 2, 6, 25) })
      ctx.fillStyle = c.hot
      ctx.fillRect(0, 30, W, 18)
      pixText(ctx, label, Math.round((W - textW(label, 2)) / 2), 34, 2, c.paper)
      pixText(ctx, 'NOX&PICO', Math.round((W - textW('NOX&PICO', 1)) / 2), 54, 1, c.paper)
      if (reduce || Math.floor(frame / 6) % 2 === 0) pixText(ctx, sub, Math.round((W - textW(sub, 1)) / 2), 64, 1, c.hot)
      if (!reduce) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)'
        ctx.fillRect(0, frame % H, W, 1) // ligne de balayage
        ctx.fillStyle = 'rgba(255,255,255,0.3)'
        for (let i = 0; i < 5; i++) ctx.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1, 1)
      } else cancelAnimationFrame(raf)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [label, sub, reduce, snowUntil])
  return <canvas ref={ref} width={45} height={80} aria-hidden className="h-full w-full" style={{ imageRendering: 'pixelated' }} />
}

// Lecteur TikTok (325 × 578 minimum) mis à l'échelle de l'écran de la télé
function TikTokFrame({ id, title }) {
  const box = useRef(null)
  const [k, setK] = useState(1)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / 325))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-black">
      <iframe src={`https://www.tiktok.com/player/v1/${id}?autoplay=0&music_info=0&description=0&rel=0`} title={title}
        width="325" height="578" loading="lazy" allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen
        className="border-0" style={{ transform: `scale(${k})`, transformOrigin: '0 0' }} />
    </div>
  )
}

// Ce qui passe à l'écran : MP4, lecteur TikTok ou mire
function Screen({ ep, i, lang, snowUntil, big }) {
  const reduce = useReducedMotion()
  const id = tiktokId(ep.tiktok)
  const media = ep.src ? 'video' : id && canEmbed ? 'tiktok' : 'card'
  const num = String(ep.num).padStart(2, '0')
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={`${lang}-${i}`} className="absolute inset-0"
          initial={reduce ? { opacity: 0 } : { scaleY: 0.015, scaleX: 0.6, opacity: 0.6, filter: 'brightness(3)' }}
          animate={{ scaleY: 1, scaleX: 1, opacity: 1, filter: 'brightness(1)' }}
          exit={reduce ? { opacity: 0 } : { scaleY: 0.015, scaleX: 0.8, opacity: 0, filter: 'brightness(3)' }}
          transition={{ duration: 0.2, ease: 'easeOut' }}>
          {media === 'video' && <video src={ep.src} poster={ep.poster || undefined} controls playsInline preload="metadata" autoPlay={big} className="h-full w-full bg-black object-cover" />}
          {media === 'tiktok' && <TikTokFrame id={id} title={`Nox & Pico — ${ep.title}`} />}
          {media === 'card' && <TestCard label={`EP${num}`} sub={ep.tiktok ? 'ON TIKTOK' : 'NO SIGNAL'} snowUntil={snowUntil} />}
        </motion.div>
      </AnimatePresence>
      {/* verre bombé : lignes, vignette, reflet */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'repeating-linear-gradient(0deg, rgb(0 0 0 / .16) 0 1px, transparent 1px 3px)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 58%, rgb(0 0 0 / .5))' }} />
      <div aria-hidden className="pointer-events-none absolute -left-1/4 top-0 h-full w-1/2 -skew-x-12 bg-white/[.05]" />
    </>
  )
}

function EpisodeList({ eps, i, pick }) {
  const { t } = useI18n()
  return (
    <ul className="grid gap-2.5" aria-label={t('Épisodes')}>
      {eps.map((e, k) => {
        const on = k === i
        return (
          <li key={e.num}>
            <button onClick={() => pick(k)} aria-pressed={on} data-snd="none" data-snd-hover
              className={`flex w-full items-center gap-4 px-4 py-2.5 text-left transition-colors ${on ? 'bg-paper text-ink shadow-hotsm' : 'bg-paper/5 text-paper hover:bg-paper/10'}`}
              style={{ clipPath: 'polygon(0 0, 100% 0, 98.5% 100%, 0 100%)' }}>
              <span className="font-display text-2xl text-hot">EP {String(e.num).padStart(2, '0')}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg uppercase leading-none">{e.title}</span>
                <span className="mt-0.5 block truncate text-sm font-semibold opacity-75">{e.topic}</span>
              </span>
              <span className="font-display text-sm tracking-wide">{on ? `▶ ${t('À L’ÉCRAN')}` : '▶'}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// Le monde de la télé : la série en plein écran, brouillard jaune et neige (façon Persona 4)
function TvWorld({ eps, i, pick, onClose, lang, snowUntil }) {
  const { t } = useI18n()
  const closeRef = useRef(null)
  const ep = eps[i]
  useEffect(() => {
    closeRef.current?.focus()
    const h = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', h, true)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', h, true); document.body.style.overflow = '' }
  }, [onClose])
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={t('Dans la télé')} className="fixed inset-0 z-[85] overflow-y-auto bg-[#050505] text-paper">
      <div aria-hidden className="pointer-events-none fixed inset-0" style={{ background: 'radial-gradient(ellipse at 50% 38%, rgb(255 205 0 / .17), transparent 62%)' }} />
      <div aria-hidden className="tvw-fog pointer-events-none fixed -inset-[10%]" />
      <div aria-hidden className="pointer-events-none fixed inset-0" style={{ background: 'repeating-linear-gradient(0deg, rgb(0 0 0 / .28) 0 1px, transparent 1px 3px)' }} />
      <div aria-hidden className="pointer-events-none fixed inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgb(0 0 0 / .7))' }} />
      <button ref={closeRef} onClick={onClose} data-snd="none" className="fixed right-4 top-4 z-10 bg-paper px-3 py-1.5 font-display tracking-wide text-ink shadow-hotsm md:right-8 md:top-6">✕ {t('SORTIR DE LA TÉLÉ')}</button>
      <div className="relative mx-auto flex min-h-full max-w-[1100px] flex-col items-center justify-center gap-10 px-4 pb-14 pt-20 lg:flex-row lg:gap-16">
        <div className="w-[min(420px,86vw,calc((100svh-170px)*0.5625))] shrink-0">
          <div className="relative aspect-[9/16] overflow-hidden rounded-[18px] border-4 border-paper bg-black shadow-hotxl">
            <Screen ep={ep} i={i} lang={lang} snowUntil={snowUntil} big />
          </div>
        </div>
        <div className="w-full max-w-[400px]">
          <div className="font-mono text-sm font-bold tracking-[0.3em]" style={{ color: '#ffd84d', textShadow: '0 0 10px #ffd84d' }}>▶ CH {String(ep.num).padStart(2, '0')}</div>
          <h2 className="mt-2"><Ransom text="NOX & PICO" size="text-[clamp(34px,5vw,60px)]" seed={44} /></h2>
          <div className="mt-6"><EpisodeList eps={eps} i={i} pick={pick} /></div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default function NoxPico() {
  const { c, t, lang } = useI18n()
  const reduce = useReducedMotion()
  const NP = c.NOX_PICO
  const eps = NP.episodes
  const [i, setI] = useState(0)
  const snowUntil = useRef(0)
  const ep = eps[Math.min(i, eps.length - 1)]
  const id = tiktokId(ep.tiktok)
  const media = ep.src ? 'video' : id && canEmbed ? 'tiktok' : 'card'
  const num = String(ep.num).padStart(2, '0')
  const quest = c.QUESTS.findIndex((q) => q.id === 'noxpico')
  const screenRef = useRef(null)
  const [full, setFull] = useState(false)
  const pick = (k) => {
    if (k === i) return
    snowUntil.current = performance.now() + 420
    play('static')
    setI(k)
  }
  const dive = () => diveIn(screenRef.current?.getBoundingClientRect(), () => flushSync(() => setFull(true)))
  const leave = useCallback(() => diveOut(screenRef.current?.getBoundingClientRect(), () => flushSync(() => setFull(false))), [])
  return (
    <div className="mt-20 grid items-center gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <Reveal>
        <div className="font-display text-sm tracking-[0.2em] text-hot">{t('LA SÉRIE')}</div>
        <h3 className="mt-2"><Ransom text="NOX & PICO" size="text-[clamp(34px,5vw,64px)]" seed={44} live /></h3>
        {quest >= 0 && <p className="mt-3 max-w-[48ch] text-lg font-semibold leading-relaxed">{c.QUESTS[quest].summary}</p>}
        <div className="mt-6"><EpisodeList eps={eps} i={i} pick={pick} /></div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          {ep.tiktok && <a href={ep.tiktok} target="_blank" rel="noreferrer" className="bg-hot px-3 py-1 font-display tracking-wide text-paper shadow-paperxs">{t('VOIR L’ÉPISODE SUR TIKTOK')} ↗</a>}
          {NP.profile && <a href={NP.profile} target="_blank" rel="noreferrer" className="border-b-2 border-current font-display tracking-wide hover:text-hot">{t('SUIVRE LA SÉRIE')} ↗</a>}
          {quest >= 0 && <button onClick={() => window.dispatchEvent(new CustomEvent('km:open-project', { detail: quest }))} data-snd="open"
            className="border-b-2 border-current font-display tracking-wide hover:text-hot">{t('FICHE DU PROJET')} ▶</button>}
        </div>
        {!ep.src && !ep.tiktok && <p className="mt-4 font-mono text-[11px] opacity-60">{t('Épisode à brancher : ajoute son lien TikTok ou son MP4 dans data.js (NOX_PICO).')}</p>}
        {ep.tiktok && !ep.src && !canEmbed && <p className="mt-4 font-mono text-[11px] opacity-60">{t('Ici, la vidéo TikTok ne peut pas s’afficher : elle se lit sur le site en ligne ou sur TikTok.')}</p>}
      </Reveal>

      <Reveal delay={0.1}>
        <figure className="relative mx-auto w-[min(360px,86vw)] pt-10" aria-label={t('Lecteur Nox & Pico')}>
          {/* antennes */}
          <span aria-hidden className="absolute left-1/2 top-1 h-12 w-1.5 origin-bottom -translate-x-5 -rotate-[24deg] bg-paper" />
          <span aria-hidden className="absolute left-1/2 top-1 h-12 w-1.5 origin-bottom translate-x-4 rotate-[24deg] bg-paper" />
          <span aria-hidden className="absolute left-1/2 top-[44px] h-3 w-10 -translate-x-1/2 rounded-t-full bg-paper" />
          <motion.div animate={reduce ? undefined : { rotate: [-2, -1, -2] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="relative rounded-[28px] border-[5px] border-paper bg-ink p-3 shadow-hotxl">
            <div ref={screenRef} className="relative aspect-[9/16] overflow-hidden rounded-[16px] bg-black">
              <Screen ep={ep} i={i} lang={lang} snowUntil={snowUntil} />
              {media === 'card' && <button onClick={dive} data-snd="none" aria-label={t('PLONGER DANS LA TÉLÉ')} className="absolute inset-0 z-10 cursor-zoom-in" />}
            </div>
            <div className="mt-3 flex items-center justify-between px-1 text-paper">
              <span className="flex items-center gap-2 font-display text-base tracking-wide">
                <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-hot" style={reduce ? undefined : { animation: 'pulse2 1.6s infinite' }} />CH {num}
              </span>
              <span aria-hidden className="flex gap-2">
                <span className="h-5 w-5 rounded-full border-[3px] border-paper/70" />
                <span className="h-5 w-5 rounded-full border-[3px] border-paper/70" />
              </span>
            </div>
          </motion.div>
          <div aria-hidden className="mx-auto h-4 w-2/5 bg-paper" style={{ clipPath: 'polygon(12% 0, 88% 0, 100% 100%, 0 100%)' }} />
          <button onClick={dive} data-snd="none" className="mx-auto mt-5 flex items-center gap-2 bg-hot px-4 py-2 font-display text-lg tracking-wide text-paper shadow-paperxs transition-transform hover:-translate-y-0.5">
            <span aria-hidden>⤢</span>{t('PLONGER DANS LA TÉLÉ')}
          </button>
        </figure>
        {full && <TvWorld eps={eps} i={i} pick={pick} onClose={leave} lang={lang} snowUntil={snowUntil} />}
      </Reveal>
    </div>
  )
}
