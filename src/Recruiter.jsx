import FitCheck from './components/FitCheck'
import QR from './components/QR'
import { inFrame } from './download'
import { useI18n } from './i18n'

// Version "recruteur 30 s" : sobre, une colonne, imprimable.
function Block({ title, children }) {
  return (
    <section className="mt-9 break-inside-avoid">
      <h2 className="border-b-4 border-hot pb-1 font-display text-2xl uppercase tracking-wide">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

export default function Recruiter({ onExit, onPdf, onQr, shareUrl, shareIsExample, lang, onLang }) {
  const { c, t, col } = useI18n()
  const P = c.PROFILE
  const domains = Object.keys(c.ELEMENTS)
    .map((el) => ({ label: c.ELEMENTS[el].label, list: c.SKILLS.filter((s) => s.el === el) }))
    .filter((d) => d.list.length)
  const glpi = c.QUESTS.find((q) => q.id === 'glpi')
  const mind = c.QUESTS.find((q) => q.id === 'mindcare')
  return (
    <div className="min-h-screen bg-white text-[#111]">
      <header className="no-print sticky top-0 z-50 border-b-2 border-hot bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[860px] items-center gap-2 px-4">
          <span className="whitespace-nowrap font-display text-base tracking-wide sm:text-lg"><span className="sm:hidden">{t('RECRUTEUR')}</span><span className="hidden sm:inline">{t('MODE RECRUTEUR')}</span> <span className="text-hot">· 30 s</span></span>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={onLang} data-snd="none" className="h-8 border-2 border-[#111] px-2 font-display text-sm" aria-label={t('Changer de langue')}>{lang === 'fr' ? 'EN' : 'FR'}</button>
            <button onClick={onPdf} className="h-8 border-2 border-[#111] px-2 font-display text-sm hover:bg-[#111] hover:text-white">PDF</button>
            {!inFrame && <button onClick={() => window.print()} className="hidden h-8 border-2 border-[#111] px-2 font-display text-sm hover:bg-[#111] hover:text-white sm:block">{t('IMPRIMER')}</button>}
            <button onClick={onExit} className="h-8 whitespace-nowrap bg-hot px-3 font-display text-sm text-white hover:bg-[#111]"><span className="sm:hidden">← {t('SITE')}</span><span className="hidden sm:inline">← {t('VERSION COMPLÈTE')}</span></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[860px] px-5 py-10 text-[16px] leading-relaxed">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="font-display text-5xl leading-none md:text-6xl">{P.name}</h1>
            <p className="mt-2 text-xl font-bold">{P.title} — {P.subtitle}</p>
            <p className="mt-1 font-semibold text-[#444]">{P.status} · {P.location} · {P.availability}</p>
          </div>
          <button onClick={onQr} data-snd="open" className="hidden shrink-0 text-center sm:block" aria-label={t('Agrandir le QR code')}>
            <QR text={shareUrl} size={96} fg="#111" label={t('QR code vers la version recruteur')} />
            <span className="mt-1 block text-[11px] font-bold text-[#555]">{t('Portfolio en ligne')}{shareIsExample && ` (${t('exemple')})`}</span>
          </button>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-bold">
          {c.LINKS.map((l) => (
            <li key={l.name}>
              <span className="text-hot">{l.name}{col}</span>{' '}
              {l.action === 'pdf'
                ? <button onClick={onPdf} className="font-bold underline underline-offset-2">{t('télécharger')}</button>
                : l.url ? <a href={l.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{l.value}</a> : <span className="text-[#777]">{l.value}</span>}
            </li>
          ))}
        </ul>

        <Block title={t('Votre offre colle ?')}>
          <FitCheck light />
        </Block>

        <Block title={t('En bref')}>
          <ul className="grid gap-1.5 font-semibold">
            <li>◆ {t("En Mastère Management et Conseil en SI à l'ESGI Paris (2026-2028), alternant chez Hexafret depuis 4 ans. Disponible en septembre 2028.")}</li>
            {glpi && <li>◆ {glpi.name} : {glpi.summary} {glpi.results[0]}.</li>}
            {mind && <li>◆ {mind.name} : {mind.summary}</li>}
            <li>◆ {t('2 ans de support informatique, puis assistant coordinateur : GLPI, gestion de parc, facturation, numérique responsable.')}</li>
          </ul>
        </Block>

        <Block title={t('Compétences clés')}>
          <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[110px_minmax(0,1fr)]">
            {domains.map((d) => (
              <div key={d.label} className="contents">
                <dt className="font-display tracking-wide text-hot">{d.label}</dt>
                <dd className="font-semibold">{d.list.map((s) => s.name).join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block title={t('Parcours')}>
          <ul className="grid gap-2.5">
            {c.TIMELINE.map((e, k) => (
              <li key={e.label + k} className="grid gap-x-4 sm:grid-cols-[110px_minmax(0,1fr)]">
                <span className="font-display tracking-wide text-hot">{e.when}</span>
                <span><b>{e.label}</b> <span className="text-[#555]">— {e.note}</span></span>
              </li>
            ))}
          </ul>
        </Block>

        <Block title={t('Projets')}>
          <ul className="grid gap-4">
            {c.QUESTS.map((q) => (
              <li key={q.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <b className="font-display text-xl tracking-wide">{q.name}</b>
                  <span className="text-sm font-bold text-[#555]">{q.client} · {q.date} · {q.status === 'CLEARED' ? t('terminé') : t('en cours')}</span>
                </div>
                <p className="font-semibold">{q.summary} <span className="text-[#555]">{t('Rôle')}{col} {q.role}.</span></p>
                <p className="text-[15px] text-[#333]"><span className="font-bold text-hot">{t('Résultats')}{col}</span> {q.results.join(' · ')}</p>
                <p className="text-sm text-[#555]">{q.stack.join(', ')}</p>
                {(q.live || q.source) && (
                  <p className="text-sm font-bold">
                    {q.live && <a href={q.live} target="_blank" rel="noreferrer" className="mr-4 underline">{q.live.replace('https://', '')}</a>}
                    {q.source && <a href={q.source} target="_blank" rel="noreferrer" className="underline">{q.source.replace('https://', '')}</a>}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Block>

        <Block title={t('Outils')}>
          <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[110px_minmax(0,1fr)]">
            {c.EQUIP.map((cat) => (
              <div key={cat.cat} className="contents">
                <dt className="font-display tracking-wide text-hot">{cat.cat}</dt>
                <dd className="font-semibold">{cat.items.map((x) => x.name).join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block title={t('Langues & loisirs')}>
          <p className="font-semibold">{P.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}</p>
          <p className="mt-1 font-semibold text-[#555]">{P.interests.map((i) => i.name).join(' · ')}</p>
        </Block>

        <p className="no-print mt-12 text-sm text-[#777]">{t('Version courte du portfolio. La version complète a les fiches détaillées et le reste.')}</p>
      </main>
    </div>
  )
}
