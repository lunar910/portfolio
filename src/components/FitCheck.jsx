import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { analyze, SAMPLE_OFFER, SAMPLE_OFFER_EN } from '../fit'
import { useI18n } from '../i18n'

// "Fit poste" : on colle une offre, le site montre ce qui colle avec mon profil.
export default function FitCheck({ light, onUsed }) {
  const { t, lang, col } = useI18n()
  const en = lang === 'en'
  const sample = en ? SAMPLE_OFFER_EN : SAMPLE_OFFER
  const [text, setText] = useState('')
  const [shown, setShown] = useState('')
  const areaRef = useRef(null)
  const r = useMemo(() => analyze(shown), [shown])
  const verdict = !r.total ? '' : r.score >= 75 ? t('ÇA COLLE !') : r.score >= 50 ? t('BON MATCH') : r.score >= 25 ? t('À DISCUTER') : t('PAS ENCORE MON PROFIL')

  useEffect(() => {
    const id = setTimeout(() => setShown(text), 350)
    return () => clearTimeout(id)
  }, [text])
  useEffect(() => { if (r.total) onUsed?.() }, [r.total, onUsed])
  useEffect(() => {
    const f = () => areaRef.current?.focus()
    window.addEventListener('km:focus-fit', f)
    return () => window.removeEventListener('km:focus-fit', f)
  }, [])

  const box = light ? 'bg-white border-2 border-[#111]' : 'bg-paper text-ink'
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <label htmlFor="fit-offre" className="font-display text-lg tracking-wide">{t("COLLE UNE OFFRE D'EMPLOI OU D'ALTERNANCE")}</label>
        <textarea id="fit-offre" ref={areaRef} rows={9} value={text} onChange={(e) => setText(e.target.value)}
          placeholder={t('Missions, compétences demandées, outils…')}
          className={`mt-2 w-full resize-y p-3 text-[16px] font-semibold leading-relaxed outline-none focus:shadow-hotsm ${box} ${light ? '' : 'border-2 border-ink'}`} />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button onClick={() => { setText(sample); setShown(sample) }} className="bg-hot px-3 py-1.5 font-display tracking-wide text-paper shadow-inksm">{t('ESSAYER UNE OFFRE EXEMPLE')}</button>
          {text && <button onClick={() => { setText(''); setShown('') }} className="text-sm font-bold underline">{t('Effacer')}</button>}
        </div>
        <p className="mt-2 text-[13px] font-semibold opacity-70">{t("L'analyse se fait dans ton navigateur : rien n'est envoyé. L'offre exemple est fictive.")}</p>
      </div>

      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {!r.total ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className={`grid h-full min-h-[220px] place-items-center p-6 text-center ${light ? 'border-2 border-dashed border-[#999]' : 'border-2 border-dashed border-current opacity-80'}`}>
              <p className="max-w-[34ch] font-bold">{shown ? t('Pas assez de mots-clés reconnus dans ce texte.') : t('Le résultat apparaît ici : pourcentage de correspondance, compétences qui collent et points à creuser.')}</p>
            </motion.div>
          ) : (
            <motion.div key="res" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <div className="flex flex-wrap items-end gap-4">
                <motion.div key={r.score} initial={{ scale: 1.6, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: -4, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                  className="bg-ink px-4 py-2 text-paper shadow-hot">
                  <div className="font-display text-xs tracking-[0.25em] text-hot">{t('FIT POSTE')}</div>
                  <div className="font-display text-6xl leading-none">{r.score}<span className="text-3xl text-hot"> %</span></div>
                </motion.div>
                <div>
                  <div className="font-display text-3xl leading-none text-hot">{verdict}</div>
                  <div className="mt-1 text-sm font-bold opacity-80">{t('{n} points communs · {g} à creuser', { n: r.matched.length, g: r.gaps.length })}</div>
                </div>
              </div>
              <ul className="mt-5 grid gap-2">
                {r.matched.map((m) => (
                  <li key={m.name} className={`flex flex-wrap items-baseline gap-x-2 px-3 py-1.5 ${light ? 'border-l-4 border-hot bg-[#f4f4f4]' : 'bg-ink/90 text-paper'}`}>
                    <span className="font-display text-lg tracking-wide">✓ {en ? m.en?.[0] ?? m.name : m.name}</span>
                    <span className="text-[13px] font-bold opacity-75">{t('preuve')}{col} {en ? m.en?.[1] ?? m.proof : m.proof}</span>
                  </li>
                ))}
              </ul>
              {r.gaps.length > 0 && (
                <div className="mt-4">
                  <div className="font-display text-sm tracking-wide">{t("À CREUSER (PAS DANS MON PROFIL AUJOURD'HUI)")}</div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {r.gaps.map((g) => <span key={g.name} className="border-2 border-current px-2 text-[13px] font-bold">{en ? g.en ?? g.name : g.name}</span>)}
                  </div>
                </div>
              )}
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-bold underline">{t("Voir l'offre surlignée")}</summary>
                <p className={`mt-2 max-h-56 overflow-auto whitespace-pre-wrap p-3 text-[14px] leading-relaxed ${light ? 'bg-[#f4f4f4]' : 'bg-paper text-ink'}`}>
                  {r.segs.map((s, k) => s.kind
                    ? <mark key={k} className={s.kind === 'skill' ? 'bg-hot px-0.5 text-paper' : 'bg-transparent px-0.5 text-current underline decoration-hot decoration-wavy'}>{s.text}</mark>
                    : <span key={k}>{s.text}</span>)}
                </p>
              </details>
              {!light && <a href="#contact" className="mt-5 inline-block bg-hot px-4 py-2 font-display tracking-wide text-paper shadow-inksm">{t('EN PARLER ENSEMBLE ▶')}</a>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
