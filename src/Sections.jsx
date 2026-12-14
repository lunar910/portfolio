import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Ransom, SectionHeader, Star, Chip, Card, IconBox, Bar, Reveal } from './components/ui'
import GitHubLive from './components/GitHubLive'
import BeforeAfter from './components/BeforeAfter'
import FitCheck from './components/FitCheck'
import ContactForm from './components/ContactForm'
import NoxPico from './components/NoxPico'
import QR from './components/QR'
import { useI18n } from './i18n'
import { play } from './sound'
import InkSpread from './components/Ink'
import Shards from './components/Shards'
import Tilt from './components/Tilt'
import { shatter } from './components/Shatter'
import { LinkDone } from './components/SocialLink'
import { batonPass, nextSection } from './components/BatonPass'
import { SECTION_LABELS } from './components/Wipe'
import Metro from './components/Metro'
import CommandWheel from './components/CommandWheel'
import SprayTag from './components/SprayTag'
import { shuffleTime } from './components/ShuffleTime'

/* ───────── Briques ───────── */
function DarkDeco() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[34%] bg-hot md:block" style={{ clipPath: 'polygon(58% 0, 100% 0, 100% 100%, 18% 100%)' }}>
      <div className="halftone absolute inset-0" />
    </div>
  )
}

const TONE = {
  dark: { v: '--ink', text: 'text-paper', stamp: 'rgb(var(--paper))' },
  light: { v: '--cream', text: 'text-ink', stamp: 'rgb(var(--hot))' },
  hot: { v: '--hot', text: 'text-paper', stamp: 'rgb(var(--ink))' },
}
const bgOf = (tone) => `rgb(var(${TONE[tone].v}))`
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Texture « tampon encreur » : petits trous aléatoires (calculés une fois)
const SPECKLE = (() => {
  let d = 'M0 0h90v90H0z'
  let seed = 7
  const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
  for (let i = 0; i < 34; i++) {
    const x = (r() * 90).toFixed(1), y = (r() * 90).toFixed(1), q = (0.5 + r() * 1.6).toFixed(2)
    d += `M${x} ${y}m-${q} 0a${q} ${q} 0 1 0 ${q * 2} 0a${q} ${q} 0 1 0 -${q * 2} 0`
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='90' height='90'><path fill-rule='evenodd' d='${d}'/></svg>`)}")`
})()

// Tampon « VU » qui s'écrase sur une section explorée (déjà vue au chargement : posé, sans animation)
function SeenStamp({ show, color, label }) {
  const first = useRef(show)
  const reduce = useReducedMotion()
  const animate = !first.current && !reduce
  useEffect(() => { if (show && animate) play('stamp') }, [show]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="vu" aria-hidden className="pointer-events-none absolute right-3 top-6 z-20 md:right-12 md:top-16"
          initial={animate ? { scale: 3.4, opacity: 0, rotate: -2 } : false}
          animate={{ scale: 1, opacity: 1, rotate: -14, x: animate ? [0, -5, 4, -2, 0] : 0 }}
          exit={{ opacity: 0 }}
          transition={{ type: 'spring', stiffness: 650, damping: 20, mass: 0.9, x: { delay: 0.18, duration: 0.3 } }}>
          <div className="border-[5px] border-double px-3 pb-0.5 pt-1.5 font-display text-4xl leading-none tracking-[0.15em] md:text-6xl"
            style={{ color, borderColor: color, opacity: 0.92, WebkitMaskImage: SPECKLE, maskImage: SPECKLE, WebkitMaskSize: '90px', maskSize: '90px' }}>{label}</div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Caméra 3D : la section suivante monte des profondeurs, la précédente passe derrière la caméra.
// Ordinateur et tablette seulement (gros calques trop lourds sur téléphone), coupée si mouvement réduit.
const camOn = () => !reduceMotion() && window.matchMedia('(min-width: 768px)').matches
const easeOut = (v) => 1 - (1 - v) * (1 - v)
function useCamera(ref, { enter = true, leave = true } = {}) {
  const [on] = useState(camOn)
  const { scrollYProgress: inP } = useScroll({ target: ref, offset: ['start end', 'start 30%'] })
  const { scrollYProgress: outP } = useScroll({ target: ref, offset: ['end 85%', 'end start'] })
  // au repos (ou hors de l'écran) : aucune transformation, pour ne pas garder de gros calques
  const transform = useTransform([inP, outP], ([a, b]) => {
    if ((enter && a <= 0.001) || b >= 0.999) return 'none'
    const r = (enter ? (1 - easeOut(a)) * 14 : 0) - (leave ? b * 7 : 0)
    const s = (enter ? 0.86 + 0.14 * easeOut(a) : 1) * (leave ? 1 + 0.12 * b * b : 1)
    return Math.abs(r) < 0.01 && Math.abs(s - 1) < 0.0005 ? 'none' : `perspective(1500px) rotateX(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`
  })
  const opacity = useTransform(outP, (b) => (leave && b < 0.999 ? 1 - 0.65 * b * b : 1))
  return on ? { transform, opacity, transformOrigin: '50% 0%' } : {}
}

// Fin de section : « passe à la suite » avec un tope-là
function NextPass({ id, tone }) {
  const { t } = useI18n()
  const next = nextSection(id)
  if (!next) return null
  const [n, label] = SECTION_LABELS[next]
  return (
    <div className="mt-16 flex justify-end">
      <button onClick={() => batonPass(next)} data-snd="none" data-snd-hover className="group flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-right">
        <span className="font-display text-sm tracking-[0.2em] opacity-70">{t('PASSE À LA SUITE')}</span>
        <span className={`skew inline-block px-4 py-1.5 font-display text-lg tracking-wide transition-transform group-hover:-translate-y-0.5 ${tone === 'light' ? 'bg-ink text-paper shadow-hotsm' : 'bg-hot text-paper shadow-papersm'}`}>
          <span className="unskew inline-block">{n} {t(label)} ▶▶</span>
        </span>
      </button>
    </div>
  )
}

function Section({ id, num, title, sub, tone = 'dark', under, children }) {
  const { t } = useI18n()
  const done = useContext(LinkDone)
  const ref = useRef(null)
  const [inked, setInked] = useState(() => !under || reduceMotion())
  const cam = useCamera(ref)
  return (
    <motion.section ref={ref} id={id} className={`oclip relative py-20 md:py-28 ${TONE[tone].text}`} style={{ backgroundColor: bgOf(inked ? tone : under), ...cam }}>
      {!inked && <InkSpread target={ref} color={TONE[tone].v} onDone={() => setInked(true)} />}
      <div aria-hidden className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${inked ? 'opacity-100' : 'opacity-0'}`}>
        {tone === 'dark' && <DarkDeco />}
        {tone === 'light' && <div className="dotgrid absolute inset-0" />}
        {tone === 'hot' && <div className="halftone absolute inset-0 opacity-50" />}
      </div>
      {tone === 'dark' && <Shards />}
      <SeenStamp show={done.includes(id)} color={TONE[tone].stamp} label={t('VU')} />
      <div className="relative mx-auto max-w-[1240px] px-4 md:px-8">
        <Reveal><SectionHeader num={num} title={title} sub={sub} onHot={tone === 'hot'} /></Reveal>
        {children}
        <NextPass id={id} tone={tone} />
      </div>
    </motion.section>
  )
}

export function Marquee({ items, tone = 'hot', tilt = -1.5 }) {
  const row = [...items, ...items]
  const bg = tone === 'hot' ? 'bg-hot text-ink' : tone === 'paper' ? 'bg-paper text-ink' : 'bg-ink text-paper'
  return (
    <div aria-hidden className={`pointer-events-none relative z-10 -mx-4 overflow-hidden border-y-4 border-ink py-1.5 ${bg}`} style={{ transform: `rotate(${tilt}deg)` }}>
      <div className="flex w-max gap-8 whitespace-nowrap font-display text-[26px] leading-none md:text-[32px]" style={{ animation: 'marquee 45s linear infinite' }}>
        {row.map((x, i) => <span key={i}>{x}<span className={`ml-8 ${tone === 'hot' ? 'text-paper' : 'text-hot'}`}>★</span></span>)}
      </div>
    </div>
  )
}

const TECHS = ['GLPI', 'JIRA', 'TEAMS', 'EXCEL', 'SUPPORT', 'RÉSEAUX', 'CYBERSÉCURITÉ', 'NUMÉRIQUE RESPONSABLE', 'CLAUDE CODE', 'FIGMA', 'GITHUB', 'TIKTOK']

/* ───────── Hero ───────── */
export function Hero({ onRecruiter, onTour, onPdf }) {
  const { c, t } = useI18n()
  const P = c.PROFILE
  const ref = useRef(null)
  const cam = useCamera(ref, { enter: false })
  return (
    <motion.section ref={ref} id="top" style={cam} className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-hot pb-10 pt-24 text-paper">
      <div aria-hidden className="pointer-events-none absolute left-[36%] top-1/2 h-[260vmax] w-[260vmax] -translate-x-1/2 -translate-y-1/2 opacity-60"
        style={{ background: 'repeating-conic-gradient(from 0deg, rgb(var(--hot)) 0deg 9deg, rgb(var(--hot2)) 9deg 18deg)', animation: 'spin-slow 220s linear infinite' }} />
      <div aria-hidden className="halftone pointer-events-none absolute bottom-0 right-0 h-1/2 w-1/2 opacity-60" />
      <Shards base="--ink" accent="--paper" baseAlpha={[0.14, 0.32]} accentAlpha={[0.3, 0.6]} sticky={false} />
      <Star className="absolute left-[8%] top-[22%]" size={30} spin />
      <Star className="absolute right-[10%] top-[18%]" size={40} spin />
      <Star className="absolute bottom-[26%] left-[46%]" size={26} fill="rgb(var(--ink))" spin />

      <div className="relative mx-auto grid w-full max-w-[1240px] items-center gap-12 px-4 md:px-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <Reveal>
          <span className="skew inline-block bg-paper px-3 py-1 font-body text-sm font-extrabold italic uppercase tracking-wide text-ink shadow-inksm">
            <span className="unskew inline-block">{P.title}</span>
          </span>
          <div className="relative mt-4 inline-block -rotate-1 bg-ink px-4 pb-4 pt-3 shadow-paperxl md:px-6 md:pb-5">
            <h1 className="sr-only">{P.name} — {P.title}</h1>
            <div className="flex flex-col gap-2">
              <Ransom text="KILLIAN" size="text-[clamp(44px,8vw,108px)]" seed={3} live />
              <Ransom text="MOREAU" size="text-[clamp(44px,8vw,108px)]" seed={9} live />
            </div>
            <p className="mt-3 font-body text-base font-bold md:text-lg">
              {P.subtitle} <span className="text-hot">/</span> {P.school}
            </p>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a href="#projets" data-snd-hover className="-rotate-2 bg-ink px-5 py-2.5 font-display text-lg tracking-wide text-paper shadow-papermd transition-transform hover:-translate-y-0.5">{t('VOIR LES PROJETS')}</a>
            <a href="#contact" data-snd-hover className="rotate-1 bg-paper px-5 py-2.5 font-display text-lg tracking-wide text-ink shadow-inksm transition-transform hover:-translate-y-0.5">{t('ME CONTACTER')}</a>
            <button onClick={onTour} data-snd="none" data-snd-hover className="-rotate-1 border-[3px] border-ink bg-hot px-4 py-2 font-display text-lg tracking-wide text-paper shadow-inksm transition-transform hover:-translate-y-0.5">▶ {t('VISITE GUIDÉE 30 S')}</button>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <button onClick={onRecruiter} className="border-b-[3px] border-ink font-display text-lg tracking-wide text-ink hover:text-paper">{t('VERSION RECRUTEUR 30 S')}</button>
            <button onClick={onPdf} className="border-b-[3px] border-ink font-display text-lg tracking-wide text-ink hover:text-paper">{t('TÉLÉCHARGER LE CV (PDF)')}</button>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="relative mx-auto max-w-[440px] rotate-2 bg-paper p-5 text-ink shadow-ink">
            <span className="absolute -top-3 left-4 bg-ink px-2 font-display text-sm text-paper">{t('FICHE')}</span>
            <dl className="mt-1 grid grid-cols-[70px_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[15px] leading-snug">
              <dt className="font-display text-hot">{t('STATUT')}</dt><dd className="font-bold">{P.status}</dd>
              <dt className="font-display text-hot">{t('QUAND')}</dt><dd className="font-bold">{P.availability}</dd>
              <dt className="font-display text-hot">{t('LIEU')}</dt><dd className="font-bold">{P.location}</dd>
              <dt className="font-display text-hot">{t('OUTILS')}</dt><dd className="font-bold">GLPI, Jira, Teams, Excel, Claude Code</dd>
            </dl>
            <a href="#contact" className="mt-4 flex items-center gap-2 bg-hot px-3 py-2 font-display text-lg tracking-wide text-paper hover:bg-ink"
              style={{ clipPath: 'polygon(0 0, 100% 0, 98% 100%, 0 100%)' }}>◆ {t('ME CONTACTER')}</a>
            <div aria-hidden className="halftone absolute -bottom-4 -right-4 -z-10 h-full w-full bg-paper/60" />
          </div>
        </Reveal>
      </div>
      <div className="relative mt-14 md:mt-20"><Marquee items={TECHS} tone="paper" /></div>
    </motion.section>
  )
}

/* ───────── 01 Profil ───────── */
function Radar() {
  const { c } = useI18n()
  const R0 = c.RADAR
  const N = R0.length, R = 92, cx = 130, cy = 122
  const pt = (k, v) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / N; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v] }
  const poly = (f) => R0.map((_, k) => pt(k, typeof f === 'function' ? f(k) : f).join(',')).join(' ')
  return (
    <svg viewBox="-22 -16 304 282" className="w-full max-w-[320px]" role="img" aria-label={R0.map((r) => `${r.axis} ${r.value}/5`).join(', ')}>
      {[1, 0.8, 0.6, 0.4, 0.2].map((s, k) => <polygon key={s} points={poly(s)} fill={k % 2 ? 'rgb(var(--paper))' : 'rgb(var(--ink))'} stroke="rgb(var(--hot))" strokeWidth="1.5" />)}
      <motion.polygon fill="rgb(var(--hot) / .78)" stroke="rgb(var(--hot))" strokeWidth="3"
        initial={{ points: poly(0.02) }} whileInView={{ points: poly((k) => R0[k].value / 5) }} viewport={{ once: true }} transition={{ duration: 0.7 }} />
      {R0.map((s, k) => { const [x, y] = pt(k, 1.24); return (
        <text key={s.axis} x={x} y={y} textAnchor="middle" fontFamily="Anton" fontSize="14" fill="rgb(var(--paper))" stroke="rgb(var(--ink))" strokeWidth="4" paintOrder="stroke">{s.axis}</text>
      ) })}
    </svg>
  )
}

function StatRow({ label, value }) {
  return (<><span>{label}</span><Bar value={value} max={99} /><span className="text-right text-hot">{value}</span></>)
}

export function About() {
  const { c, t } = useI18n()
  const P = c.PROFILE
  return (
    <Section id="profil" under="hot" num={1} title={t('PROFIL')} sub={t('Qui je suis')}>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <Reveal>
          <p className="text-lg font-semibold leading-relaxed md:text-xl">{P.bio}</p>
          <p className="mt-4 text-[17px] font-semibold leading-relaxed opacity-85">{P.bioLong}</p>
          <div className="mt-7 bg-hot px-5 py-3 text-paper shadow-papermd" style={{ clipPath: 'polygon(0 0, 100% 0, 97% 100%, 0 100%)' }}>
            <div className="font-display text-xl tracking-wide">◆ {P.status}</div>
            <div className="mt-1 flex flex-wrap gap-x-5 font-body text-sm font-bold">
              <span>{P.school}</span><span>{P.availability}</span><span>{P.location}</span>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 font-body text-[15px] font-bold opacity-85">
            {P.languages.map((l) => <span key={l.name}>{l.name} — {l.level}</span>)}
          </div>
        </Reveal>
        <div className="flex flex-col gap-6">
          {c.ABOUT_CARDS.map((card, k) => (
            <Reveal key={card.title} delay={k * 0.08}>
              <Card tilt={k % 2 ? 0.7 : -0.7}>
                <div className="flex items-center gap-3"><IconBox>{card.title[0]}</IconBox><h3 className="font-display text-2xl">{card.title}</h3></div>
                <p className="mt-2 text-[15px] font-semibold leading-snug opacity-85">{card.text}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mt-20 grid items-start gap-8 md:grid-cols-2 lg:grid-cols-3">
        <Reveal>
          <Card>
            <h3 className="font-display text-2xl">{t('STATS DE BASE')}</h3>
            <div className="mt-3 grid grid-cols-[84px_minmax(0,1fr)_30px] items-center gap-x-2 gap-y-2 font-display">
              {c.BASE_STATS.map((s) => <StatRow key={s.key} label={s.key} value={s.value} />)}
            </div>
            <p className="mt-2 font-mono text-[11px] opacity-60">{t('Sur 99, auto-évaluées.')}</p>
          </Card>
        </Reveal>
        <Reveal delay={0.08}>
          <Card tilt={0.7}>
            <h3 className="font-display text-2xl">{t('STATS SOCIALES')}</h3>
            <ul className="mt-3 grid gap-3">
              {c.SOCIAL_STATS.map((s) => (
                <li key={s.key}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-lg">{s.key}</span>
                    <span className="text-sm font-bold text-hot">{s.rank === 6 ? 'MAX' : `${t('Rang')} ${s.rank}`} · {s.ranks[s.rank - 1]}</span>
                  </div>
                  <div className="mt-1 flex gap-1">
                    {Array.from({ length: 6 }, (_, j) => <span key={j} className={`skew h-3 flex-1 ${j < s.rank ? 'bg-hot' : 'bg-ink/15'}`} />)}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </Reveal>
        <Reveal delay={0.16} className="grid place-items-center md:col-span-2 lg:col-span-1"><Radar /></Reveal>
      </div>
      {P.github && <Reveal className="mt-10"><GitHubLive user={P.github} /></Reveal>}
    </Section>
  )
}

/* ───────── 02 Parcours ───────── */
export function Parcours() {
  const { c, t } = useI18n()
  return (
    <Section id="parcours" under="dark" num={2} title={t('PARCOURS')} sub={t('Formation & expériences')} tone="light">
      <Metro items={c.TIMELINE} />
    </Section>
  )
}

/* ───────── 03 Compétences ───────── */
export function Skills() {
  const { c, t } = useI18n()
  const DOMAINS = useMemo(() => Object.keys(c.ELEMENTS).map((el) => {
    const list = c.SKILLS.filter((s) => s.el === el)
    const avg = list.length ? Math.round((list.reduce((a, s) => a + s.level, 0) / list.length) * 20) : 0
    return { el, label: c.ELEMENTS[el].label, list, avg }
  }).filter((d) => d.list.length), [c])
  const [i, setI] = useState(0)
  const d = DOMAINS[i] || DOMAINS[0]
  return (
    <Section id="competences" under="light" num={3} title={t('COMPÉTENCES')} sub={t('{n} compétences, {d} domaines', { n: c.SKILLS.length, d: DOMAINS.length })}>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <Reveal>
          <ul className="flex flex-col gap-1.5" role="tablist" aria-label={t('Domaines de compétences')}>
            {DOMAINS.map((x, k) => (
              <li key={x.el} style={{ marginLeft: k * 12 }}>
                <button role="tab" aria-selected={k === i} onClick={() => setI(k)} onMouseEnter={() => setI(k)}
                  className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors duration-75 ${k === i ? 'bg-paper text-ink shadow-hotsm' : 'bg-paper/5 hover:bg-paper/10'}`}
                  style={{ clipPath: k === i ? 'polygon(0 0, 100% 0, 98.5% 100%, 0 100%)' : undefined }}>
                  <span className="flex-1 font-display text-xl uppercase tracking-wide md:text-2xl">{x.label}</span>
                  <span className="font-mono text-xs opacity-70">{x.list.length}</span>
                  <span className="w-12 text-right font-display text-xl text-hot">{x.avg}</span>
                </button>
              </li>
            ))}
          </ul>
        </Reveal>
        <AnimatePresence mode="wait">
          <motion.div key={d.el} role="tabpanel" initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} transition={{ duration: 0.16 }}>
            <Card>
              <div className="flex items-end justify-between gap-3">
                <h3 className="font-display text-4xl uppercase leading-none">{d.label}</h3>
                <span className="font-display text-sm text-hot">{t('MAÎTRISE')} {d.avg} %</span>
              </div>
              <div className="mt-2"><Bar value={d.avg} /></div>
              <ul className="mt-5 flex flex-col gap-4">
                {d.list.map((s) => (
                  <li key={s.name} className="border-l-4 border-hot pl-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-xl leading-none">{s.name}</span>
                      <span className="flex gap-0.5" aria-label={t('{n} sur 5', { n: s.level })}>
                        {Array.from({ length: 5 }, (_, j) => <span key={j} className={`skew inline-block h-3 w-2.5 ${j < s.level ? 'bg-hot' : 'bg-ink/15'}`} />)}
                      </span>
                    </div>
                    <p className="mt-1 text-[15px] font-semibold leading-snug opacity-85">{s.desc}</p>
                  </li>
                ))}
              </ul>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </Section>
  )
}

/* ───────── 04 Projets ───────── */
function QuestArt({ q, n }) {
  return (
    <svg viewBox="0 0 320 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="320" height="150" fill="rgb(var(--ink))" />
      {Array.from({ length: 10 }, (_, k) => (
        <rect key={k} x={-60 + k * 44 + q.hue * 7} y="-30" width="20" height="220" fill={k % 3 === 0 ? 'rgb(var(--hot))' : 'rgb(var(--paper))'} opacity={k % 3 === 0 ? 0.85 : 0.06} transform="skewX(-24)" />
      ))}
      <circle cx={250 - q.hue * 12} cy="64" r="40" fill="none" stroke="rgb(var(--paper))" strokeWidth="3" />
      <circle cx={250 - q.hue * 12} cy="64" r="22" fill="rgb(var(--hot))" />
      <text x="18" y="118" fontFamily="Anton" fontSize="74" fill="none" stroke="rgb(var(--paper))" strokeWidth="2.5">{`No.${String(n).padStart(2, '0')}`}</text>
    </svg>
  )
}

function Stamp({ status, className = '' }) {
  const { t } = useI18n()
  const ok = status === 'CLEARED'
  return (
    <span className={`inline-block -rotate-6 border-[3px] px-2 font-display text-sm tracking-wider ${ok ? 'border-hot bg-hot text-paper' : 'border-current'} ${className}`}>
      {ok ? t('TERMINÉ') : t('EN COURS')}
    </span>
  )
}

function ProjectLinks({ q }) {
  const { t } = useI18n()
  if (!q.live && !q.source) return <span className="text-sm font-bold opacity-60">{t('Projet interne — pas de lien public.')}</span>
  return (
    <div className="flex flex-wrap gap-3">
      {q.live && <a href={q.live} target="_blank" rel="noreferrer" className="bg-hot px-3 py-1 font-display tracking-wide text-paper shadow-inksm hover:-translate-y-0.5">{t('VOIR LE SITE')} ↗</a>}
      {q.source && <a href={q.source} target="_blank" rel="noreferrer" className="border-2 border-current px-3 py-0.5 font-display tracking-wide hover:bg-hot hover:text-paper">{t('CODE SOURCE')} ↗</a>}
    </div>
  )
}

// Projecteur : au survol d'un projet, le reste de la page s'assombrit (ordinateur seulement)
function Spotlight({ el }) {
  const box = useRef(null)
  useEffect(() => {
    const d = box.current
    if (!d) return
    if (!el) { d.style.opacity = '0'; return }
    let raf = 0
    const place = () => {
      const r = el.getBoundingClientRect()
      d.style.transform = `translate(${r.left - 18}px, ${r.top - 18}px)`
      d.style.width = `${r.width + 36}px`
      d.style.height = `${r.height + 36}px`
      raf = requestAnimationFrame(place)
    }
    place()
    const t = setTimeout(() => { d.style.opacity = '1' }, 80) // pas de clignotement en passant vite d'une carte à l'autre
    return () => { cancelAnimationFrame(raf); clearTimeout(t) }
  }, [el])
  return (
    <div ref={box} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[45] opacity-0"
      style={{ transition: 'opacity .25s ease', boxShadow: '0 0 0 200vmax rgb(var(--ink) / .72)', background: 'radial-gradient(ellipse at 50% -10%, rgb(255 255 255 / .12), transparent 65%)' }} />
  )
}

export function Projects({ onDetail }) {
  const { c, t } = useI18n()
  const [open, setOpenRaw] = useState(null)
  const [spot, setSpot] = useState(null)
  const [fine] = useState(() => { try { return window.matchMedia('(hover: hover) and (pointer: fine)').matches } catch { return false } })
  const setOpen = (k) => { setOpenRaw(k); if (k !== null) onDetail?.() }
  const closeRef = useRef(null)
  const lastFocus = useRef(null)
  useEffect(() => {
    if (open === null) return
    lastFocus.current = document.activeElement
    closeRef.current?.focus()
    const h = (e) => { if (e.key === 'Escape') { play('back'); setOpenRaw(null) } }
    window.addEventListener('keydown', h)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = ''; lastFocus.current?.focus?.() }
  }, [open])
  useEffect(() => {
    const h = (e) => { shatter(window.innerWidth / 2, window.innerHeight / 2); setOpen(e.detail) }
    window.addEventListener('km:open-project', h)
    return () => window.removeEventListener('km:open-project', h)
  })
  const Q = c.QUESTS
  const q = open !== null ? Q[open] : null
  const done = Q.filter((x) => x.status === 'CLEARED').length
  return (
    <Section id="projets" under="dark" num={4} title={t('PROJETS')} sub={t('{n} projets, {d} terminés', { n: Q.length, d: done })} tone="light">
      <div className="mb-10 flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
        <span className="font-display text-sm tracking-[0.2em] opacity-60">{t('Tire une quête au hasard')}</span>
        <button type="button" onClick={shuffleTime} data-snd="none" data-snd-hover className="group skew inline-block bg-ink px-5 py-2 text-paper shadow-hotsm transition-transform hover:-translate-y-0.5">
          <span className="unskew inline-flex items-center gap-3">
            <span aria-hidden className="relative inline-block h-7 w-7">
              <span className="absolute inset-y-0 left-1.5 w-4 -rotate-12 border-2 border-paper bg-hot transition-transform duration-200 group-hover:-translate-x-1 group-hover:-rotate-[24deg]" />
              <span className="absolute inset-y-0 left-1.5 w-4 rotate-12 border-2 border-paper bg-hot transition-transform duration-200 group-hover:translate-x-1 group-hover:rotate-[24deg]" />
              <span className="absolute inset-y-0 left-1.5 w-4 border-2 border-paper bg-ink" />
            </span>
            <span className="font-display text-xl tracking-wide">SHUFFLE TIME</span>
          </span>
        </button>
      </div>
      <ul className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {Q.map((x, k) => (
          <li key={x.id} onPointerEnter={(e) => { if (fine && e.pointerType === 'mouse') setSpot(e.currentTarget) }} onPointerLeave={() => setSpot(null)}>
            <Reveal delay={(k % 3) * 0.06}>
              <Tilt>
              <button onClick={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); shatter(ev.clientX || r.left + r.width / 2, ev.clientY || r.top + r.height / 2); setOpen(k) }} data-snd="none" data-snd-hover className="group block w-full bg-ink text-left text-paper shadow-hot transition-transform duration-150 hover:-translate-y-1">
                <div className="relative h-32 overflow-hidden"><QuestArt q={x} n={k + 1} />
                  <span className="absolute left-0 top-0 bg-paper px-2 font-display text-sm text-ink">{x.date}</span>
                  <Stamp status={x.status} className="absolute right-3 top-3 text-paper" />
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap gap-1.5">{x.stack.slice(0, 4).map((s) => <Chip key={s} light>{s}</Chip>)}</div>
                  <h3 className="mt-3 font-display text-2xl uppercase leading-none">{x.name}</h3>
                  <div className="mt-1 text-sm font-bold text-hot">{x.client}</div>
                  <p className="mt-2 text-[15px] font-semibold leading-snug opacity-85">{x.summary}</p>
                  <div className="mt-3 font-display text-sm tracking-wide text-hot group-hover:text-paper">{t('VOIR LE DÉTAIL')} ▶</div>
                </div>
              </button>
              </Tilt>
            </Reveal>
          </li>
        ))}
      </ul>

      {createPortal(<Spotlight el={open === null ? spot : null} />, document.body)}
      {createPortal(<AnimatePresence>
        {q && (
          <motion.div key="detail" className="fixed inset-0 z-[60] overflow-y-auto bg-ink/85 p-3 backdrop-blur-[2px] md:p-10"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { play('back'); setOpenRaw(null) }}>
            <motion.article role="dialog" aria-modal="true" aria-label={q.name} onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, rotate: 2, opacity: 0 }} animate={{ y: 0, rotate: -0.4, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className="mx-auto max-w-5xl bg-paper text-ink shadow-hot">
              <div className="relative h-36 md:h-48"><QuestArt q={q} n={open + 1} />
                <button ref={closeRef} data-snd="back" onClick={() => setOpenRaw(null)} className="absolute right-3 top-3 bg-paper px-3 py-1 font-display text-ink shadow-hotsm">✕ {t('FERMER')}</button>
              </div>
              <div className="grid gap-8 p-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] md:p-8">
                <div>
                  <div className="flex flex-wrap items-center gap-3"><Stamp status={q.status} /><span className="font-display text-lg">{q.date}</span></div>
                  <h3 className="mt-2 font-display text-4xl uppercase leading-none md:text-5xl">{q.name}</h3>
                  <p className="mt-2 text-lg font-bold">{q.summary}</p>
                  <h4 className="mt-6 font-display text-xl text-hot">{t('CONTEXTE')}</h4>
                  <p className="mt-1 text-[16px] font-semibold leading-relaxed">{q.context}</p>
                  <h4 className="mt-5 font-display text-xl text-hot">{t('MISSION')}</h4>
                  <ul className="mt-1 grid gap-1.5">
                    {q.mission.map((m) => <li key={m} className="flex gap-2 text-[16px] font-semibold leading-snug"><span className="text-hot">◆</span>{m}</li>)}
                  </ul>
                  {q.compare && (
                    <>
                      <h4 className="mt-6 font-display text-xl text-hot">{t('AVANT / APRÈS')}</h4>
                      <div className="mt-2"><BeforeAfter before={q.compare.before} after={q.compare.after} /></div>
                    </>
                  )}
                </div>
                <aside className="flex flex-col gap-5">
                  <div className="bg-ink p-4 text-paper shadow-hotsm">
                    <div className="font-display text-sm text-hot">{t('CLIENT')}</div><div className="font-bold">{q.client}</div>
                    <div className="mt-2 font-display text-sm text-hot">{t('MON RÔLE')}</div><div className="font-bold">{q.role}</div>
                  </div>
                  <div>
                    <h4 className="font-display text-xl text-hot">{t('RÉSULTATS')}</h4>
                    <ul className="mt-1 grid gap-1">{q.results.map((r) => <li key={r} className="flex gap-2 font-bold"><span className="text-hot">★</span>{r}</li>)}</ul>
                  </div>
                  <div>
                    <h4 className="font-display text-xl text-hot">STACK</h4>
                    <div className="mt-1 flex flex-wrap gap-1.5">{q.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div>
                  </div>
                  <ProjectLinks q={q} />
                </aside>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </Section>
  )
}

/* ───────── 05 Casquettes ───────── */
export function Personas() {
  const { c, t } = useI18n()
  return (
    <Section id="casquettes" under="light" num={5} title={t('CASQUETTES')} sub={t('Mes rôles sur un projet')}>
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {c.PERSONAS.map((p, k) => (
          <li key={p.num}>
            <Reveal delay={(k % 3) * 0.07}>
              <Card tilt={k % 2 ? 0.8 : -0.8} className="overflow-hidden">
                <span aria-hidden className="num-outline pointer-events-none absolute -right-1 -top-5 font-display text-[110px] leading-none opacity-50">{p.num}</span>
                <div className="relative">
                  <div className="font-mono text-[11px] font-bold text-hot">{t('ARCANE')} · {p.arcana}</div>
                  <h3 className="font-display text-3xl uppercase leading-none">{p.name}</h3>
                  <div className="mt-1 font-display text-base">{t('NIVEAU')} <span className="text-hot">{p.level}</span></div>
                  <p className="mt-3 text-[15px] font-semibold leading-snug opacity-85">{p.desc}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">{p.skills.map((s) => <Chip key={s}>{s}</Chip>)}</div>
                  <div className="mt-4 grid gap-1 text-[14px] font-bold">
                    <div><span className="mr-2 bg-ink px-1.5 font-display text-xs text-paper">{t('RÉSISTE')}</span>{p.strong}</div>
                    <div><span className="mr-2 bg-hot px-1.5 font-display text-xs text-paper">{t('FAIBLE')}</span>{p.weak}</div>
                  </div>
                </div>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/* ───────── 06 Inventaire ───────── */
const ITEM_ICON = { DESIGN: '◆', DOC: '▤', CODE: '</>', DECK: '▶', DATA: '▦', VIDEO: '●', 'KEY ITEM': '★', LOREM: '?' }
export function Inventory() {
  const { c, t } = useI18n()
  return (
    <Section id="inventaire" under="dark" num={6} title={t('INVENTAIRE')} sub={t('Livrables & outils')} tone="light">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Reveal><h3 className="mb-4 font-display text-3xl">{t('LIVRABLES')} <span className="text-hot">×{c.ITEMS.length}</span></h3></Reveal>
          <ul className="flex flex-col gap-3">
            {c.ITEMS.map((it, k) => (
              <li key={it.name}>
                <Reveal delay={Math.min(k, 6) * 0.04}>
                  <div className="flex items-start gap-3 bg-paper p-3 shadow-inksm">
                    <span aria-hidden className="grid h-10 w-11 shrink-0 place-items-center bg-ink font-mono text-xs font-bold text-paper">{ITEM_ICON[it.type] || '•'}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-display text-lg uppercase leading-tight">{it.name}</span>
                        {it.key && <span className="text-hot" aria-label={t('objet clé')}>★</span>}
                        <span className="font-mono text-[11px] font-bold opacity-60">{it.type}</span>
                      </div>
                      <p className="text-[14px] font-semibold leading-snug opacity-80">{it.desc}</p>
                    </div>
                    <span className="font-display text-xl text-hot">{it.qty ? `×${it.qty}` : '…'}</span>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Reveal><h3 className="mb-4 font-display text-3xl">{t('OUTILS')} <span className="text-hot">×{c.EQUIP.reduce((n, x) => n + x.items.length, 0)}</span></h3></Reveal>
          <div className="grid gap-6">
            {c.EQUIP.map((cat, k) => (
              <Reveal key={cat.cat} delay={k * 0.05}>
                <Card dark tilt={k % 2 ? 0.5 : -0.5}>
                  <h4 className="font-display text-xl text-hot">{cat.cat}</h4>
                  <ul className="mt-2 grid gap-1.5">
                    {cat.items.map((x) => (
                      <li key={x.name} className="grid grid-cols-[minmax(0,1fr)_90px_28px] items-center gap-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_28px]">
                        <span className="min-w-0"><span className="font-display text-base uppercase">{x.name}</span> <span className="hidden text-[13px] font-semibold opacity-70 sm:inline">· {x.spec}</span></span>
                        <Bar value={x.atk} />
                        <span className="text-right font-display text-hot">{x.atk}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </Reveal>
            ))}
            <p className="font-mono text-[11px] opacity-60">{t('Affinité sur 100, auto-évaluée.')}</p>
          </div>
        </div>
      </div>
    </Section>
  )
}

/* ───────── 07 Hors quête ───────── */
export function Interests() {
  const { c, t } = useI18n()
  return (
    <Section id="hors-quete" under="light" num={7} title={t('HORS QUÊTE')} sub={t('Ce que je fais à côté')}>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {c.PROFILE.interests.map((x, k) => (
          <li key={x.name}>
            <Reveal delay={k * 0.06}>
              <Card tilt={k % 2 ? 1 : -1} className="h-full">
                <IconBox>{x.name[0]}</IconBox>
                <h3 className="mt-3 font-display text-2xl leading-none">{x.name}</h3>
                <p className="mt-1 text-[15px] font-semibold leading-snug opacity-80">{x.note}</p>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>
      <NoxPico />
    </Section>
  )
}

/* ───────── 08 Fit poste ───────── */
export function Fit({ onUsed }) {
  const { t } = useI18n()
  return (
    <Section id="fit" under="dark" num={8} title={t('FIT POSTE')} sub={t('Ton offre colle-t-elle à mon profil ?')} tone="light">
      <Reveal><FitCheck onUsed={onUsed} /></Reveal>
    </Section>
  )
}

/* ───────── 09 Contact ───────── */
export function Contact({ onPdf }) {
  const { c, t } = useI18n()
  return (
    <Section id="contact" under="light" num={9} title={t('CONTACT')} sub={t('Un projet, une alternance, une question ?')} tone="hot">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Reveal>
            <p className="max-w-[46ch] text-lg font-bold leading-relaxed md:text-xl">{t('Écris-moi ou passe par un de mes réseaux.')}</p>
          </Reveal>
          <div className="mt-8"><CommandWheel links={c.LINKS} onPdf={onPdf} /></div>
        </div>
        <Reveal delay={0.1}><ContactForm /></Reveal>
      </div>
    </Section>
  )
}

/* ───────── Pied de page ───────── */
export function Footer({ shareUrl, shareIsExample, onQr, onShake }) {
  const { c, t, col } = useI18n()
  return (
    <footer className="relative bg-ink px-4 pb-28 pt-10 text-paper md:px-8 md:pb-32">
      <div className="mx-auto grid max-w-[1240px] gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]">
        <div>
          <div className="font-display text-3xl">{c.PROFILE.name}</div>
          <p className="mt-1 font-bold opacity-80">{c.PROFILE.title} · {c.PROFILE.subtitle}</p>
          <a href="#top" className="mt-4 inline-block bg-hot px-3 py-1 font-display tracking-wide text-paper">{t('HAUT DE PAGE')} ↑</a>
          <div className="mt-6"><SprayTag /></div>
        </div>
        <div className="text-[14px] font-semibold leading-relaxed opacity-80">
          <p>{c.CREDITS.disclaimer}</p>
          <p className="mt-2">{t('Inspirations')}{col} {c.CREDITS.refs.map((r, k) => (
            <span key={r.url}>{k ? ' · ' : ''}<a href={r.url} target="_blank" rel="noreferrer" className="underline decoration-hot decoration-2 underline-offset-2 hover:text-hot">{r.name}</a></span>
          ))}</p>
          <p className="mt-2 font-mono text-[11px]">{c.CREDITS.fonts}</p>
          {onShake && <button onClick={onShake} data-snd="none" className="mt-3 font-display text-sm tracking-wide text-hot underline underline-offset-2">{t('Psst… secoue ton téléphone')} ★</button>}
        </div>
        <div className="flex items-center gap-3 md:flex-col md:items-start">
          <button onClick={onQr} data-snd="open" aria-label={t('Agrandir le QR code')} className="bg-paper p-1.5 shadow-hotsm transition-transform hover:-translate-y-0.5"><QR text={shareUrl} size={104} label={t('QR code vers la version recruteur')} /></button>
          <p className="max-w-[18ch] text-[13px] font-bold leading-snug">{t('Scanne : version recruteur')}
            <button onClick={onQr} data-snd="open" className="mt-1 block font-display text-sm tracking-wide text-hot underline underline-offset-2">{t('AGRANDIR')}</button>
            {shareIsExample && <span className="mt-1 block text-[11px] font-semibold opacity-60">{t('(adresse exemple, à régler dans SITE_URL)')}</span>}</p>
        </div>
      </div>
    </footer>
  )
}
