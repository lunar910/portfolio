import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Roue de commandes (façon menu de combat de Persona 5) : chaque contact est une commande,
// l'aiguille pointe celle qu'on vise et le panneau du dessous dit ce qu'elle fait.
// Souris : survol = viser, clic = lancer. Tactile : toucher = viser, le panneau lance.
// Clavier : flèches ou chiffres pour viser, Entrée pour lancer.
const R = 37 // rayon de la roue, en % de la scène
const TICKS = Array.from({ length: 48 }, (_, k) => k)

export default function CommandWheel({ links, onPdf }) {
  const { t, col } = useI18n()
  const reduce = useReducedMotion()
  const [sel, setSel] = useState(null)
  const [shake, setShake] = useState({ k: -1, n: 0 })
  const [fine] = useState(() => { try { return window.matchMedia('(hover: hover) and (pointer: fine)').matches } catch { return true } })
  const btns = useRef([])
  const n = links.length
  const ang = (k) => -90 + (k * 360) / n
  const needle = useSpring(-90, { stiffness: 320, damping: 19 })
  const cur = useRef(-90)

  useEffect(() => {
    if (sel === null) return
    const d = ((((ang(sel) - cur.current) % 360) + 540) % 360) - 180 // plus court chemin
    cur.current += d
    if (reduce) needle.jump(cur.current)
    else needle.set(cur.current)
  }, [sel]) // eslint-disable-line react-hooks/exhaustive-deps

  const usable = (l) => l.action === 'pdf' || !!l.url
  const aim = (k) => { if (k !== sel) setSel(k) }
  const blocked = (k) => { setSel(k); setShake((s) => ({ k, n: s.n + 1 })); play('error') }

  const onKey = (e) => {
    const i = btns.current.indexOf(document.activeElement)
    let j = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1 + n) % n
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (Math.max(i, 0) - 1 + n) % n
    else if (e.key === 'Home') j = 0
    else if (e.key === 'End') j = n - 1
    else if (/^[1-9]$/.test(e.key) && +e.key <= n) j = +e.key - 1
    if (j === null) return
    e.preventDefault()
    btns.current[j]?.focus()
    play('tick')
  }

  const l = sel !== null ? links[sel] : null
  const action = (x, big) => {
    const cls = `inline-block font-display tracking-wide transition-transform hover:-translate-y-0.5 ${big ? 'bg-hot px-4 py-1.5 text-lg text-paper shadow-papersm' : ''}`
    if (x.action === 'pdf') return <button type="button" onClick={onPdf} className={cls}>{t('TÉLÉCHARGER')} ↓</button>
    if (x.url) return <a href={x.url} target="_blank" rel="noreferrer" className={cls}>{t('OUVRIR')} ↗</a>
    return <span className="font-display text-sm tracking-wide opacity-70">{t('À REMPLIR')} — {t('Lien pas encore renseigné')}</span>
  }

  return (
    <nav aria-label={t('Commandes de contact')} onKeyDown={onKey}>
      <div className="relative mx-auto aspect-square w-full max-w-[440px]">
        {/* Décor : couronne graduée, rayons vers chaque commande */}
        <svg viewBox="0 0 100 100" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <g className="origin-center" style={{ animation: reduce ? 'none' : 'spin-slow 60s linear infinite', transformBox: 'fill-box' }}>
            <circle cx="50" cy="50" r="47" fill="none" stroke="rgb(var(--ink) / .35)" strokeWidth=".5" strokeDasharray="1.2 1.8" />
            {TICKS.map((k) => {
              const a = (k / TICKS.length) * Math.PI * 2
              const r1 = k % 4 ? 44.6 : 43.2
              return <line key={k} x1={50 + Math.cos(a) * r1} y1={50 + Math.sin(a) * r1} x2={50 + Math.cos(a) * 46} y2={50 + Math.sin(a) * 46} stroke="rgb(var(--ink) / .45)" strokeWidth={k % 4 ? 0.35 : 0.7} />
            })}
          </g>
          <circle cx="50" cy="50" r={R} fill="none" stroke="rgb(var(--ink) / .3)" strokeWidth=".6" />
          {links.map((x, k) => {
            const a = (ang(k) * Math.PI) / 180
            return <line key={x.arcana} x1="50" y1="50" x2={50 + Math.cos(a) * (R - 6)} y2={50 + Math.sin(a) * (R - 6)}
              stroke={sel === k ? 'rgb(var(--ink))' : 'rgb(var(--ink) / .28)'} strokeWidth={sel === k ? 1.3 : 0.5} strokeDasharray={usable(x) ? undefined : '1 1.2'} />
          })}
          <circle cx="50" cy="50" r="16" fill="rgb(var(--ink) / .12)" />
        </svg>

        {/* Aiguille */}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ rotate: needle }}>
          <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
            <polygon points="50,45.4 79,50 50,54.6" fill="rgb(var(--paper))" stroke="rgb(var(--ink))" strokeWidth="1" strokeLinejoin="round" />
            <polygon points="50,48.4 76,50 50,51.6" fill="rgb(var(--ink))" />
          </svg>
        </motion.div>
        <svg viewBox="0 0 100 100" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
          <circle cx="50" cy="50" r="10.5" fill="rgb(var(--ink))" stroke="rgb(var(--paper))" strokeWidth="1.2" />
          <text x="50" y="53.1" textAnchor="middle" fontFamily="Anton, sans-serif" fontSize="8.4" fill="rgb(var(--paper))">KM</text>
        </svg>

        {/* Commandes */}
        <ul>
          {links.map((x, k) => {
            const a = (ang(k) * Math.PI) / 180
            const on = sel === k
            const ok = usable(x)
            const short = x.name.split(' — ')[0]
            const showName = short.toLowerCase() !== (x.cmd || '').toLowerCase()
            const common = {
              ref: (el) => { btns.current[k] = el },
              onPointerEnter: (e) => { if (e.pointerType === 'mouse') aim(k) },
              onFocus: () => aim(k),
              'data-snd-hover': true,
              'data-cmd': k,
              className: 'relative block text-center focus-visible:outline-ink',
            }
            const shaking = shake.k === k && shake.n > 0
            const body = (
              <motion.span key={shaking ? `x${shake.n}` : 'x'} className="flex flex-col items-center"
                animate={{ x: shaking ? [0, -7, 7, -4, 4, 0] : 0 }} transition={{ duration: 0.35 }}>
                <motion.span className="flex flex-col items-center" animate={{ scale: on ? 1.14 : 1 }} transition={{ type: 'spring', stiffness: 520, damping: 22 }}>
                  <span className="flex items-center gap-1.5">
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-bold ${on ? 'border-paper bg-paper text-ink' : 'border-ink bg-ink text-paper'}`}>{k + 1}</span>
                    <span className={`skew inline-block whitespace-nowrap px-3 py-1 font-display text-lg leading-none tracking-wide md:text-xl ${on ? 'bg-ink text-paper shadow-papersm' : ok ? 'bg-paper text-ink shadow-inksm' : 'border-2 border-dashed border-ink/70 bg-paper/30 text-ink/75'}`}>
                      <span className="unskew inline-block">{x.cmd || short}</span>
                    </span>
                  </span>
                  {showName && <span className={`mt-1 max-w-[120px] truncate text-[11px] font-bold leading-tight ${on ? 'opacity-100' : 'opacity-70'}`}>{short}</span>}
                </motion.span>
              </motion.span>
            )
            let el
            if (!ok) el = <button type="button" aria-disabled="true" aria-label={`${x.name}${col} ${t('À REMPLIR')}`} onClick={() => blocked(k)} data-snd="none" {...common}>{body}</button>
            else if (!fine) el = <button type="button" aria-label={x.name} aria-pressed={on} onClick={() => { aim(k); play('select') }} data-snd="none" {...common}>{body}</button>
            else if (x.action === 'pdf') el = <button type="button" aria-label={`${x.name} — ${t('TÉLÉCHARGER')}`} onClick={onPdf} {...common}>{body}</button>
            else el = <a href={x.url} target="_blank" rel="noreferrer" aria-label={`${x.name} — ${x.value}`} {...common}>{body}</a>
            return (
              <li key={x.arcana} className="absolute" style={{ left: `${50 + R * Math.cos(a)}%`, top: `${50 + R * Math.sin(a)}%`, zIndex: on ? 2 : 1 }}>
                <div className="-translate-x-1/2 -translate-y-1/2">
                  <motion.div initial={reduce ? false : { opacity: 0, scale: 0.3, rotate: -25 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                    viewport={{ once: true, margin: '-40px' }} transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.1 + k * 0.06 }}>
                    {el}
                  </motion.div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Panneau : ce que fait la commande visée */}
      <div className="skew mx-auto mt-4 max-w-[440px] bg-ink px-5 py-3 text-paper shadow-papersm">
        <div className="unskew min-h-[78px]" aria-live="polite">
          {l ? (
            <>
              <div className="flex items-baseline gap-2"><span className="font-display text-hot">{l.num}</span><span className="font-display text-xl uppercase leading-none">{l.name}</span></div>
              <div className="mt-1 truncate text-sm font-bold opacity-80">{l.value}</div>
              <div className="mt-2">{action(l, !fine)}</div>
            </>
          ) : (
            <>
              <div className="font-display text-2xl leading-none">{t('QUE FAIRE ?')}</div>
              <div className="mt-1.5 text-sm font-bold opacity-75">{fine ? `${t('Survole une commande')} · ${t('← → pour choisir, Entrée pour valider')}` : t('Touche une commande')}</div>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
