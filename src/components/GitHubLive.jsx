import { useEffect, useState } from 'react'
import { Card } from './ui'
import { useI18n } from '../i18n'

// Stats GitHub en direct (API publique). Repli propre si l'appel est bloqué (ex. aperçu).
const KEY = 'km-gh'
const ago = (iso, t) => {
  const d = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86400000))
  return d === 0 ? t("aujourd'hui") : d === 1 ? t('hier') : t('il y a {d} j', { d })
}

export default function GitHubLive({ user }) {
  const { t } = useI18n()
  const [state, setState] = useState({ status: 'loading' })
  useEffect(() => {
    let dead = false
    const cached = (() => { try { const v = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return v && Date.now() - v.t < 600000 && v.user === user ? v : null } catch { return null } })()
    if (cached) { setState({ status: 'ok', ...cached }); return }
    const ctl = new AbortController()
    const t = setTimeout(() => ctl.abort(), 7000)
    Promise.all([
      fetch(`https://api.github.com/users/${user}`, { signal: ctl.signal }).then((r) => (r.ok ? r.json() : Promise.reject(r.status))),
      fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=5`, { signal: ctl.signal }).then((r) => (r.ok ? r.json() : Promise.reject(r.status))),
    ]).then(([u, repos]) => {
      const v = {
        user, t: Date.now(),
        repos: u.public_repos, followers: u.followers, since: u.created_at,
        list: repos.filter((r) => !r.fork).slice(0, 4).map((r) => ({ name: r.name, url: r.html_url, lang: r.language, pushed: r.pushed_at, desc: r.description })),
      }
      try { sessionStorage.setItem(KEY, JSON.stringify(v)) } catch { /* rien */ }
      if (!dead) setState({ status: 'ok', ...v })
    }).catch(() => { if (!dead) setState({ status: 'off' }) }).finally(() => clearTimeout(t))
    return () => { dead = true; ctl.abort(); clearTimeout(t) }
  }, [user])

  const profile = `https://github.com/${user}`
  return (
    <Card tilt={-0.4}>
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-2xl">{t('GITHUB EN DIRECT')}</h3>
        <span className={`flex items-center gap-1.5 text-xs font-bold ${state.status === 'ok' ? 'text-hot' : 'opacity-60'}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${state.status === 'ok' ? 'bg-hot' : 'bg-ink/30'}`} style={state.status === 'ok' ? { animation: 'twinkle 1.6s infinite' } : undefined} />
          {state.status === 'ok' ? 'LIVE' : state.status === 'loading' ? t('chargement…') : t('hors ligne')}
        </span>
        <a href={profile} target="_blank" rel="noreferrer" className="ml-auto font-display text-sm tracking-wide text-hot underline">@{user} ↗</a>
      </div>
      {state.status === 'ok' && (
        <>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[[state.repos, t('repos publics')], [state.followers, t('abonnés')], [new Date(state.since).getFullYear(), t('sur GitHub depuis')]].map(([v, l]) => (
              <div key={l} className="bg-ink px-2 py-2 text-paper"><div className="font-display text-3xl leading-none text-hot">{v}</div><div className="text-[12px] font-bold">{l}</div></div>
            ))}
          </div>
          <ul className="mt-4 grid gap-2">
            {state.list.map((r) => (
              <li key={r.name} className="flex flex-wrap items-baseline gap-x-3 border-l-4 border-hot pl-3">
                <a href={r.url} target="_blank" rel="noreferrer" className="font-display text-lg uppercase hover:text-hot">{r.name}</a>
                <span className="text-[13px] font-bold opacity-70">{[r.lang, `${t('mis à jour')} ${ago(r.pushed, t)}`].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {state.status === 'off' && (
        <p className="mt-2 text-[15px] font-semibold leading-snug opacity-85">
          {t("Les stats en direct (repos, derniers commits) s'affichent sur le site en ligne : cet aperçu bloque les appels externes.")}{' '}
          <a href={profile} target="_blank" rel="noreferrer" className="font-bold text-hot underline">{t('Voir mon GitHub')}</a>.
        </p>
      )}
      {state.status === 'loading' && <div className="mt-3 h-16 animate-pulse bg-ink/10" />}
    </Card>
  )
}
