import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Hero, About, Parcours, Skills, Projects, Personas, Inventory, Interests, Fit, Contact, Footer, Marquee } from './Sections'
import Recruiter from './Recruiter'
import { LangProvider, useI18n } from './i18n'
import { SITE_URL } from './data'
import { useWipe, Wipe, SECTION_LABELS, jump } from './components/Wipe'
import { useSocialLink, LinkBadge, LinkToast, LinkDone } from './components/SocialLink'
import Shatter from './components/Shatter'
import CommandPalette, { usePaletteHotkey } from './components/CommandPalette'
import { useKonami, useTapCode, useMidnight, useShake, AllOutAttack, MidnightBanner } from './components/Easter'
import { Tour, TourInvite } from './components/Tour'
import { QRCard } from './components/QR'
import { inFrame, saveFile } from './download'
import { installUiSounds, setSound, isSoundOn, useSoundOn, play } from './sound'
import { installLamp } from './lamp'
import { tearTo } from './tear'
import { tvSwitch } from './tv'
import Crt from './components/Crt'
import BatonPass, { batonPass, currentSection, nextSection } from './components/BatonPass'
import ShuffleTime, { shuffleTime } from './components/ShuffleTime'
import Screensaver, { showVeille, isVeilleOn, VEILLE_KEY } from './components/Screensaver'

const ALL_THEMES = [
  { id: 'manifeste', label: 'MANIFESTE' },
  { id: 'reload', label: 'RELOAD' },
  { id: 'darkhour', label: 'DARK HOUR', locked: true },
]
const NAV_LINKS = [
  ['profil', 'Profil'], ['parcours', 'Parcours'], ['competences', 'Compétences'], ['projets', 'Projets'],
  ['casquettes', 'Casquettes'], ['inventaire', 'Inventaire'], ['fit', 'Fit poste'], ['contact', 'Contact'],
]
const store = {
  get: (k, d) => { try { return localStorage.getItem(k) ?? d } catch { return d } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch { /* stockage indisponible */ } },
}

// Adresse partagée (QR code, PDF) : SITE_URL si renseignée, sinon l'adresse réelle du site, sinon un exemple
const EXAMPLE_URL = 'https://lorem-ipsum.vercel.app'
/* global __SITE_URL__ */
const baseUrl = SITE_URL || __SITE_URL__ || (!inFrame && /^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, '') : '')
const SHARE_URL = `${(baseUrl || EXAMPLE_URL).replace(/\/$/, '')}/#recruteur`
const SHARE_IS_EXAMPLE = !baseUrl

// Vague de changement de thème : le nouveau thème balaie l'écran en diagonale (View Transitions)
const wavePoly = (p) => {
  const pts = ['-80% -20%']
  for (let i = 0; i <= 24; i++) {
    const y = -20 + (i * 140) / 24
    pts.push(`${(p + (y - 50) * 0.18 + 4 * Math.sin(i * 1.15)).toFixed(2)}% ${y.toFixed(2)}%`)
  }
  pts.push('-80% 120%')
  return `polygon(${pts.join(', ')})`
}
function themeWave(apply) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || typeof document.startViewTransition !== 'function') { apply(); return }
  play('wave')
  try {
    const vt = document.startViewTransition(() => flushSync(apply))
    vt.ready.then(() => {
      document.documentElement.animate({ clipPath: [wavePoly(-35), wavePoly(135)] },
        { duration: 820, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement: '::view-transition-new(root)' })
    }).catch(() => {})
  } catch { apply() }
}

// Lien externe : window.open peut être bloqué (aperçu Claude), on retombe sur un vrai lien
const openExternal = (url) => {
  const w = window.open(url, '_blank', 'noopener')
  if (w) return
  const a = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noreferrer' })
  document.body.appendChild(a); a.click(); a.remove()
}

function SoundIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
      <path d="M3.5 9h4l5-4v14l-5-4h-4z" fill="currentColor" />
      {on
        ? <path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4M18.2 6.2a8.3 8.3 0 0 1 0 11.6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        : <path d="M16 9.5l5 5m0-5l-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  )
}

function TvIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
      <path d="M8 2.5l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      <rect x="2.5" y="6.5" width="19" height="14" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="5.5" y="9.5" width="10" height="8" rx="1.5" fill="currentColor" />
      <circle cx="18.3" cy="11.5" r="1.2" fill="currentColor" /><circle cx="18.3" cy="15.5" r="1.2" fill="currentColor" />
    </svg>
  )
}

function Nav({ theme, themes, setTheme, onRecruiter, onPalette, onLogoTap, onLang, onPdf, crt, onCrt }) {
  const sound = useSoundOn()
  const { t, lang } = useI18n()
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const ti = Math.max(0, themes.findIndex((x) => x.id === theme))
  const cycle = (d) => setTheme(themes[(ti + d + themes.length) % themes.length].id)

  useEffect(() => {
    const els = NAV_LINKS.map(([id]) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id) })
    }, { rootMargin: '-45% 0px -50% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const small = 'h-8 border border-paper/70 px-2 font-display text-[13px] tracking-wide text-paper hover:bg-paper hover:text-ink'
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-2 border-hot bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center gap-2 px-4 md:px-8">
        <a href="#top" onPointerDown={onLogoTap} className="flex items-center font-display text-2xl tracking-tight text-paper" aria-label={t('Haut de page')}>
          <span className="bg-hot px-1 leading-tight">K</span><span className="px-0.5 leading-tight">M</span>
        </a>
        <nav aria-label={t('Sections')} className="ml-4 hidden flex-1 items-center gap-3.5 2xl:flex">
          {NAV_LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined}
              className={`whitespace-nowrap font-display text-[15px] uppercase tracking-wide transition-colors ${active === id ? 'bg-paper px-1.5 text-ink' : 'text-paper/85 hover:text-hot'}`}>{t(label)}</a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={onPalette} data-snd="none" aria-label={t('Ouvrir la palette de commandes (Ctrl+K)')} title="Ctrl+K" className={`hidden sm:block ${small}`}>⌘K</button>
          <button onClick={() => setSound(!sound)} data-snd="none" aria-pressed={sound} aria-label={sound ? t('Couper le son') : t('Activer le son')}
            title={`${sound ? t('Couper le son') : t('Activer le son')} (M)`} className={`grid w-8 place-items-center ${small} ${sound ? 'bg-hot text-paper' : ''}`}><SoundIcon on={sound} /></button>
          <button onClick={onCrt} data-snd="none" aria-pressed={crt} aria-label={crt ? t('Quitter le mode télé') : t('Mode vieille télé')} title={crt ? t('Quitter le mode télé') : t('Mode vieille télé')}
            className={`hidden w-8 place-items-center sm:grid ${small} ${crt ? 'bg-hot text-paper' : ''}`}><TvIcon /></button>
          <button onClick={onLang} data-snd="none" aria-label={t('Changer de langue')} className={small}>{lang === 'fr' ? 'EN' : 'FR'}</button>
          <button onClick={onPdf} className={`hidden md:block ${small}`}>{t('CV PDF')}</button>
          <button onClick={onRecruiter} className={`hidden lg:block ${small}`}>{t('MODE RECRUTEUR')}</button>
          <div role="group" aria-label={t('Thème du site')} className="flex items-center border border-paper/70">
            <button onClick={() => cycle(-1)} data-snd="toggle" aria-label={t('Thème précédent')} className="h-8 px-1.5 text-[11px] text-paper hover:text-hot">◀</button>
            <span className="min-w-[78px] text-center font-display text-[13px] tracking-wide text-hot">{themes[ti].label}</span>
            <button onClick={() => cycle(1)} data-snd="toggle" aria-label={t('Thème suivant')} className="h-8 px-1.5 text-[11px] text-paper hover:text-hot">▶</button>
          </div>
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu-mobile" aria-label={t('Menu')}
            className="grid h-10 w-10 place-items-center border border-paper/70 font-display text-xl text-paper 2xl:hidden">{open ? '✕' : '≡'}</button>
        </div>
      </div>
      {open && (
        <nav id="menu-mobile" aria-label={t('Sections')} className="max-h-[calc(100svh-56px)] overflow-y-auto border-t border-paper/20 bg-ink px-4 pb-4 2xl:hidden">
          {NAV_LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)}
              className={`block border-b border-paper/10 py-3 font-display text-xl uppercase tracking-wide ${active === id ? 'text-hot' : 'text-paper'}`}>{t(label)}</a>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={() => { setOpen(false); onRecruiter() }} className="bg-paper py-2.5 font-display text-lg tracking-wide text-ink">{t('MODE RECRUTEUR')}</button>
            <button onClick={() => { setOpen(false); onPdf() }} className="bg-hot py-2.5 font-display text-lg tracking-wide text-paper">{t('CV PDF')}</button>
            <button onClick={() => { setOpen(false); onPalette() }} data-snd="none" className="border border-paper/70 py-2.5 font-display text-lg tracking-wide text-paper">{t('RECHERCHER')}</button>
            <button onClick={() => { setOpen(false); onCrt() }} data-snd="none" aria-pressed={crt} className={`col-span-2 flex items-center justify-center gap-2 border border-paper/70 py-2.5 font-display text-lg tracking-wide ${crt ? 'bg-hot text-paper' : 'text-paper'}`}>
              <TvIcon />{crt ? t('QUITTER LE MODE TÉLÉ') : t('MODE VIEILLE TÉLÉ')}</button>
            <button onClick={() => setSound(!sound)} data-snd="none" aria-pressed={sound} className={`flex items-center justify-center gap-2 border border-paper/70 py-2.5 font-display text-lg tracking-wide ${sound ? 'bg-hot text-paper' : 'text-paper'}`}>
              <SoundIcon on={sound} />{sound ? t('SON ACTIVÉ') : t('SON COUPÉ')}</button>
          </div>
        </nav>
      )}
    </header>
  )
}

function Notice({ text, onClose }) {
  useEffect(() => { if (!text) return; const id = setTimeout(onClose, 4500); return () => clearTimeout(id) }, [text]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AnimatePresence>
      {text && (
        <motion.div key={text} role="status" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }}
          className="fixed right-3 top-[68px] z-[90] max-w-[calc(100vw-24px)] bg-paper px-4 py-2 font-bold text-ink shadow-hot md:right-8">{text}</motion.div>
      )}
    </AnimatePresence>
  )
}

function Site() {
  const { t, lang, setLang, c, col } = useI18n()
  const { wipe, run, go } = useWipe()
  const [recruiter, setRecruiter] = useState(() => (location.hash || '') === '#recruteur')
  const link = useSocialLink(!recruiter)
  const midnight = useMidnight()
  const [midOff, setMidOff] = useState(false)
  const [cheat, setCheat] = useState(() => store.get('km-cheat', '') === '1')
  const [attack, setAttack] = useState(false)
  const [palette, setPalette] = useState(false)
  const [tour, setTour] = useState(false)
  const [invite, setInvite] = useState(false)
  const [notice, setNotice] = useState('')
  const [qr, setQr] = useState(false)
  const [crt, setCrt] = useState(() => store.get('km-crt', '') === '1')
  const [veille, setVeille] = useState(isVeilleOn)
  const soundOn = useSoundOn()

  const darkOpen = link.max || cheat || midnight
  const themes = ALL_THEMES.filter((x) => !x.locked || darkOpen)
  const [themeRaw, setThemeRaw] = useState(() => store.get('km-theme', 'manifeste'))
  const chosen = themes.some((x) => x.id === themeRaw) ? themeRaw : 'manifeste'
  const midnightOn = midnight && !midOff
  const theme = midnightOn ? 'darkhour' : chosen
  const setTheme = useCallback((x) => themeWave(() => { setThemeRaw(x); store.set('km-theme', x); setMidOff(true) }), [])

  useLayoutEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { document.documentElement.dataset.mode = recruiter ? 'recruiter' : '' }, [recruiter])
  useEffect(() => {
    const id = (location.hash || '').slice(1)
    if (id && id !== 'recruteur') requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
  }, [])
  // Invitation à la visite guidée (première visite seulement)
  useEffect(() => {
    if (recruiter || store.get('km-tour', '')) return
    const show = setTimeout(() => { setInvite(true); store.set('km-tour', '1') }, 2500)
    const hide = setTimeout(() => setInvite(false), 16000)
    return () => { clearTimeout(show); clearTimeout(hide) }
  }, [recruiter])

  const toggleRecruiter = useCallback(() => {
    const apply = () => {
      setRecruiter((r) => {
        try { history.replaceState(null, '', r ? location.pathname + location.search : '#recruteur') } catch { /* bac à sable */ }
        return !r
      })
      window.scrollTo(0, 0)
    }
    tvSwitch(apply, () => run(['30s', recruiter ? 'VERSION COMPLÈTE' : 'MODE RECRUTEUR'], apply))
  }, [recruiter, run])
  const toggleCrt = useCallback(() => {
    tvSwitch(() => setCrt((v) => { store.set('km-crt', v ? '' : '1'); return !v }))
  }, [])

  const toggleVeille = useCallback(() => {
    const v = !veille
    store.set(VEILLE_KEY, v ? '1' : '0')
    setVeille(v)
    setNotice(v ? t('Écran de veille activé') : t('Écran de veille coupé'))
  }, [veille, t])
  const toggleLang = useCallback(() => {
    const to = lang === 'fr' ? 'en' : 'fr'
    tearTo(() => setLang(to), to === 'en' ? 'ENGLISH' : 'FRANÇAIS')
  }, [lang, setLang])

  const closeQr = useCallback(() => setQr(false), [])
  const startTour = useCallback(() => { setInvite(false); store.set('km-tour', '1'); setTour(true) }, [])

  const makePdf = useCallback(async () => {
    setNotice(t('Création du CV…'))
    try {
      const { buildCvPdf } = await import('./cvpdf')
      const blob = await buildCvPdf({ c, t, lang, url: SHARE_IS_EXAMPLE ? '' : SHARE_URL })
      await saveFile(blob, `CV-Killian-Moreau-${lang.toUpperCase()}.pdf`)
      setNotice(t('CV PDF prêt.'))
    } catch (e) {
      setNotice(e?.code === 'declined' ? t('Téléchargement annulé.') : e?.code === 'rate_limited' ? t('Réessaie dans un instant.') : t('Le téléchargement n’est pas disponible ici : il marche sur le site en ligne.'))
    }
  }, [c, t, lang])

  // Easter eggs
  const secret = useCallback(() => { setAttack(true); setCheat(true); store.set('km-cheat', '1') }, [])
  useKonami(secret)
  const onLogoTap = useTapCode(secret)
  const shake = useShake(useCallback(() => { try { navigator.vibrate?.([80, 40, 160]) } catch { /* pas de vibreur */ } secret() }, [secret]))
  const [touch] = useState(() => { try { return matchMedia('(hover: none) and (pointer: coarse)').matches } catch { return false } })
  const onShakeHint = useCallback(async () => {
    if (shake.needsPermission) {
      const r = await shake.ask()
      setNotice(r === 'granted' ? t('C’est parti : secoue ton téléphone !') : t('Sans l’accès aux mouvements, la secousse ne marche pas.'))
    } else setNotice(t('Vas-y : secoue ton téléphone !'))
  }, [shake, t])
  usePaletteHotkey(setPalette)
  useEffect(() => installUiSounds(), [])
  useEffect(() => installLamp(), [])
  useEffect(() => {
    const h = (e) => {
      if (e.key !== 'm' && e.key !== 'M') return
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '') || e.target?.isContentEditable) return
      const next = !isSoundOn()
      setSound(next)
      setNotice(next ? t('Son activé (M pour couper)') : t('Son coupé'))
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [t])

  const Q = c.QUESTS
  const done = Q.filter((q) => q.status === 'CLEARED').length
  const stats = [t('{n} PROJETS', { n: Q.length }), t('{n} TERMINÉS', { n: done }), t('{n} LIVRABLES', { n: c.ITEMS.length }), t('{n} COMPÉTENCES', { n: c.SKILLS.length }), t('1 ALTERNANCE EN COURS'), t('MASTÈRE ESGI')]
  const burst = [t('{n} PROJETS', { n: Q.length }), t('{n} COMPÉTENCES', { n: c.SKILLS.length }), t('{n} LIVRABLES', { n: c.ITEMS.length }), 'ESGI', t('1 ALTERNANCE'), 'GLPI', 'SUPPORT', 'IA']
  const markFit = useCallback(() => link.mark('fit'), [link.mark]) // eslint-disable-line react-hooks/exhaustive-deps
  const markDetail = useCallback(() => link.mark('detail'), [link.mark]) // eslint-disable-line react-hooks/exhaustive-deps

  const commands = useMemo(() => {
    const ti = Math.max(0, themes.findIndex((x) => x.id === theme))
    const next = themes[(ti + 1) % themes.length]
    return [
      ...Object.entries(SECTION_LABELS).map(([id, [num, label]]) => ({ id: `s-${id}`, group: 'SECTIONS', tag: num, label: t(label), run: () => go(id) })),
      ...Q.map((q, k) => ({ id: `p-${q.id}`, group: 'PROJETS', tag: String(k + 1).padStart(2, '0'), label: q.name, hint: q.client, keywords: q.stack.join(' '),
        run: () => { jump('projets'); setTimeout(() => window.dispatchEvent(new CustomEvent('km:open-project', { detail: k })), 60) } })),
      { id: 'a-tour', group: 'ACTIONS', tag: '▶', label: t('Visite guidée 30 s'), run: startTour },
      { id: 'a-pdf', group: 'ACTIONS', tag: 'PDF', label: t('Télécharger le CV (PDF)'), run: makePdf },
      { id: 'a-qr', group: 'ACTIONS', tag: 'QR', label: t('Afficher le QR code'), hint: t('salon, entretien'), keywords: 'qr code partager share scanner', run: () => setQr(true) },
      { id: 'a-fit', group: 'ACTIONS', tag: '%', label: t('Tester le Fit poste'), hint: t('colle une offre'), run: () => { go('fit'); setTimeout(() => window.dispatchEvent(new Event('km:focus-fit')), 900) } },
      { id: 'a-recruteur', group: 'ACTIONS', tag: '30s', label: t('Mode recruteur 30 s'), hint: t('CV express'), run: toggleRecruiter },
      { id: 'a-relais', group: 'ACTIONS', tag: '▶▶', label: t('Section suivante (tope-là)'), keywords: 'suivant next relais passe tope high five', run: () => batonPass(nextSection(currentSection()) || 'profil') },
      { id: 'a-shuffle', group: 'ACTIONS', tag: '?', label: t('Shuffle Time (projet au hasard)'), keywords: 'shuffle carte card hasard random tirage tarot quete quest', run: shuffleTime },
      { id: 'a-veille', group: 'ACTIONS', tag: 'Zz', label: t('Écran de veille (aperçu)'), hint: t('après 1 min sans bouger'), keywords: 'veille screensaver ecran pause idle afk toujours la', run: showVeille },
      { id: 'a-veille-onoff', group: 'ACTIONS', tag: 'Zz', label: veille ? t('Couper l’écran de veille') : t('Activer l’écran de veille'), keywords: 'veille screensaver desactiver couper activer', run: toggleVeille },
      { id: 'a-tv', group: 'ACTIONS', tag: 'TV', label: crt ? t('Quitter le mode télé') : t('Mode vieille télé'), keywords: 'tele tv crt retro vieille ecran cathodique', run: toggleCrt },
      { id: 'a-son', group: 'ACTIONS', tag: '♪', label: soundOn ? t('Couper le son') : t('Activer le son'), hint: t('touche M'), keywords: 'son sound audio musique mute muet', run: () => setSound(!soundOn) },
      { id: 'a-lang', group: 'ACTIONS', tag: lang === 'fr' ? 'EN' : 'FR', label: lang === 'fr' ? 'English version' : 'Version française', keywords: 'langue language anglais english francais', run: toggleLang },
      { id: 'a-theme', group: 'ACTIONS', tag: '◐', label: `${t('Thème')}${col} ${next.label}`, hint: `${t('actuel')}${col} ${themes[ti].label}`, keywords: 'theme couleur color', run: () => setTheme(next.id) },
      { id: 'a-lien', group: 'ACTIONS', tag: '0', label: t('Voir mon lien social'), hint: `${t('rang')} ${link.max ? 'MAX' : link.rank}`, run: () => window.dispatchEvent(new Event('km:open-link')) },
      ...(c.PROFILE.github ? [{ id: 'a-github', group: 'ACTIONS', tag: 'GH', label: t('Ouvrir mon GitHub'), hint: `@${c.PROFILE.github}`, run: () => openExternal(`https://github.com/${c.PROFILE.github}`) }] : []),
      { id: 'a-secret', group: 'SECRET', tag: '★', label: t('Attaque générale'), keywords: 'attaque generale konami secret code all-out attack secouer shake', secret: true, run: secret },
    ]
  }, [themes, theme, go, toggleRecruiter, toggleLang, setTheme, link.max, link.rank, secret, startTour, makePdf, t, lang, c, col, Q, soundOn, crt, toggleCrt, veille, toggleVeille])

  if (recruiter) {
    return (
      <>
        <Recruiter onExit={toggleRecruiter} onPdf={makePdf} onQr={() => setQr(true)} shareUrl={SHARE_URL} shareIsExample={SHARE_IS_EXAMPLE} lang={lang} onLang={toggleLang} />
        <QRCard open={qr} onClose={closeQr} url={SHARE_URL} example={SHARE_IS_EXAMPLE} />
        <Notice text={notice} onClose={() => setNotice('')} />
        <Wipe wipe={wipe} />
        <Crt on={crt} />
      </>
    )
  }

  return (
    <>
      <a href="#profil" data-no-wipe className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[90] focus:bg-paper focus:px-3 focus:py-1 focus:text-ink">{t('Aller au contenu')}</a>
      <Nav theme={theme} themes={themes} setTheme={setTheme} onRecruiter={toggleRecruiter} onPalette={() => setPalette(true)}
        onLogoTap={onLogoTap} onLang={toggleLang} onPdf={makePdf} crt={crt} onCrt={toggleCrt} />
      <MidnightBanner show={midnightOn} onLeave={() => themeWave(() => setMidOff(true))} />
      <LinkDone.Provider value={link.done}>
      <main>
        <Hero onRecruiter={toggleRecruiter} onTour={startTour} onPdf={makePdf} />
        <About />
        <Parcours />
        <Skills />
        <div className="relative z-10 -my-10 overflow-hidden py-4"><Marquee items={stats} tone="ink" tilt={1.5} /></div>
        <Projects onDetail={markDetail} />
        <Personas />
        <Inventory />
        <Interests />
        <Fit onUsed={markFit} />
        <Contact onPdf={makePdf} />
      </main>
      </LinkDone.Provider>
      <Footer shareUrl={SHARE_URL} shareIsExample={SHARE_IS_EXAMPLE} onQr={() => setQr(true)} onShake={touch && shake.supported && !inFrame ? onShakeHint : null} />
      {!tour && <LinkBadge link={link} onUnlock={() => setTheme('darkhour')} />}
      <LinkToast toast={tour ? null : link.toast} onUnlock={() => setTheme('darkhour')} onClose={link.closeToast} />
      <TourInvite show={invite && !tour} onStart={startTour} onDismiss={() => { setInvite(false); store.set('km-tour', '1') }} />
      <Tour open={tour} onClose={() => setTour(false)} />
      <QRCard open={qr} onClose={closeQr} url={SHARE_URL} example={SHARE_IS_EXAMPLE} />
      <Notice text={notice} onClose={() => setNotice('')} />
      <CommandPalette open={palette} onClose={() => setPalette(false)} commands={commands} />
      <Shatter />
      <BatonPass />
      <ShuffleTime />
      <Screensaver enabled={veille && !tour && !palette} />
      <AllOutAttack show={attack} onClose={() => setAttack(false)} items={burst} />
      <Wipe wipe={wipe} />
      <Crt on={crt} />
    </>
  )
}

export default function App() {
  return <LangProvider><Site /></LangProvider>
}
