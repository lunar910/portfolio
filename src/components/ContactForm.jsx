import { useRef, useState } from 'react'
import { Ransom } from './ui'
import CallingCard from './CallingCard'
import { useI18n } from '../i18n'
import { canSendHere, sendMessage } from '../contact'
import { play } from '../sound'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const EMPTY = { name: '', mail: '', msg: '', website: '' }
const FIELDS = ['name', 'mail', 'msg']

// Formulaire de contact : envoi réel quand le site est en ligne, sinon message prêt à copier.
export default function ContactForm() {
  const { c, t, col } = useI18n()
  const live = canSendHere()
  const [form, setForm] = useState(EMPTY)
  const [bad, setBad] = useState({})
  const [state, setState] = useState('idle') // idle | sending | sent | manual
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)
  const refs = { name: useRef(null), mail: useRef(null), msg: useRef(null) }
  const auto = useRef(false) // focus donné par le formulaire : ne pas effacer l'erreur

  const rules = {
    name: (v) => (v.trim() ? '' : t('Écris ton nom ou un pseudo.')),
    mail: (v) => (EMAIL.test(v.trim()) ? '' : t('Indique une adresse e-mail comme nom@domaine.fr.')),
    msg: (v) => (v.trim().length >= 2 ? '' : t('Écris un message, même court.')),
  }
  const setField = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v })); if (bad[k]) setBad((b) => ({ ...b, [k]: '' })) }
  const onBlur = (k) => () => setBad((b) => ({ ...b, [k]: rules[k](form[k]) }))
  const onFocus = (k) => () => { if (auto.current) { auto.current = false; return } if (bad[k]) setBad((b) => ({ ...b, [k]: '' })) }

  const body = `${t('De')}${col} ${form.name} <${form.mail}>\n\n${form.msg}`
  const copy = async () => { try { await navigator.clipboard.writeText(body); setCopied(true) } catch { setCopied(false) } }
  const reset = () => { setForm(EMPTY); setBad({}); setErr(''); setCopied(false); setState('idle') }

  const submit = async (e) => {
    e?.preventDefault()
    if (state === 'sending') return
    const errs = Object.fromEntries(FIELDS.map((k) => [k, rules[k](form[k])]))
    setBad(errs)
    const first = FIELDS.find((k) => errs[k])
    if (first) { play('error'); auto.current = true; refs[first].current?.focus(); return }
    setErr('')
    if (!live) { setState('manual'); return }
    setState('sending')
    try {
      await sendMessage({ name: form.name.trim(), email: form.mail.trim(), message: form.msg.trim(), website: form.website, subject: `${t('Contact portfolio')} — ${form.name.trim()}` })
      setState('sent')
      play('max')
    } catch (ex) {
      play('error')
      if (ex.code === 'invalid') { setErr(t('Le message n’est pas parti. Vérifie l’adresse e-mail, puis renvoie.')); setState('idle'); return }
      setErr(ex.code === 'rate'
        ? t('Trop d’envois d’un coup. Réessaie dans quelques minutes, ou copie le message ci-dessous.')
        : ex.code === 'unavailable'
          ? t('L’envoi direct n’est pas encore branché sur ce site. Ton message est prêt : copie-le ci-dessous.')
          : t('Le message n’est pas parti (connexion ou service indisponible). Rien n’est perdu : réessaie ou copie-le ci-dessous.'))
      setState('manual')
    }
  }

  const input = (k) => `w-full border-2 bg-paper px-3 py-2 text-[16px] font-bold text-ink outline-none focus:shadow-hotsm ${bad[k] ? 'border-hot' : 'border-ink'}`
  const fieldErr = (k) => bad[k] && <p id={`err-${k}`} role="alert" className="text-sm font-bold text-hot">{bad[k]}</p>
  const mail = c.CONTACT_EMAIL

  return (
    <form noValidate onSubmit={submit} className="relative bg-paper p-6 text-ink shadow-ink" style={{ transform: 'rotate(1deg)' }}>
      <Ransom text={t('ÉCRIS-MOI')} size="text-[clamp(28px,3vw,44px)]" seed={21} live />

      {(state === 'idle' || state === 'sending') && (
        <div className="mt-5 grid gap-3">
          <label className="grid gap-1 font-display text-sm tracking-wide">{t('NOM')}
            <input ref={refs.name} className={input('name')} value={form.name} onChange={setField('name')} onBlur={onBlur('name')} onFocus={onFocus('name')}
              autoComplete="name" maxLength={100} aria-invalid={!!bad.name} aria-describedby={bad.name ? 'err-name' : undefined} />
          </label>
          {fieldErr('name')}
          <label className="grid gap-1 font-display text-sm tracking-wide">EMAIL
            <input ref={refs.mail} type="email" inputMode="email" className={input('mail')} value={form.mail} onChange={setField('mail')} onBlur={onBlur('mail')} onFocus={onFocus('mail')}
              autoComplete="email" maxLength={200} aria-invalid={!!bad.mail} aria-describedby={bad.mail ? 'err-mail' : undefined} />
          </label>
          {fieldErr('mail')}
          <label className="grid gap-1 font-display text-sm tracking-wide">MESSAGE
            <textarea ref={refs.msg} rows={5} className={input('msg') + ' resize-none'} value={form.msg} onChange={setField('msg')} onBlur={onBlur('msg')} onFocus={onFocus('msg')}
              maxLength={5000} aria-invalid={!!bad.msg} aria-describedby={bad.msg ? 'err-msg' : undefined} />
          </label>
          {fieldErr('msg')}
          {/* pot de miel anti-robots : invisible pour les humains */}
          <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
            <label>Site web<input tabIndex={-1} autoComplete="off" value={form.website} onChange={setField('website')} /></label>
          </div>
          {err && <p role="alert" className="bg-hot px-3 py-2 text-sm font-bold text-paper">{err}</p>}
          <button type="submit" aria-busy={state === 'sending'}
            className="justify-self-start bg-hot px-5 py-2 font-display text-lg tracking-wide text-paper shadow-inksm hover:-translate-y-0.5">
            {!live ? `${t('PRÉPARER LE MESSAGE')} ▶` : state === 'sending' ? t('ENVOI EN COURS…') : `${t('ENVOYER LE MESSAGE')} ▶`}
          </button>
          <p className="text-[13px] font-semibold opacity-70">
            {live
              ? t('Ton message m’arrive directement par e-mail. Ton adresse sert seulement à te répondre.')
              : t('Aperçu : l’envoi direct marche une fois le site en ligne. Ici, ton message sera prêt à copier.')}
          </p>
        </div>
      )}

      {state === 'sent' && (
        <div className="mt-5 grid gap-3" role="status">
          <p className="font-display text-3xl leading-none text-hot">{t('MESSAGE ENVOYÉ')} ✓</p>
          <p className="font-bold">{t('Merci {name}, ton message est bien parti.', { name: form.name.trim() })} {t("Bonus : ta carte d'appel.")}</p>
          <CallingCard name={form.name} msg={form.msg} />
          <button type="button" onClick={reset} className="justify-self-start text-sm font-bold underline">{t('Écrire un autre message')}</button>
        </div>
      )}

      {state === 'manual' && (
        <div className="mt-5 grid gap-3">
          {err
            ? <p role="alert" className="bg-hot px-3 py-2 text-sm font-bold text-paper">{err}</p>
            : <p className="font-bold">{t('Message prêt, {name}. Rien n’est envoyé automatiquement : copie-le.', { name: form.name })} {t("Bonus : ta carte d'appel.")}</p>}
          <CallingCard name={form.name} msg={form.msg} />
          <pre className="max-h-40 overflow-auto whitespace-pre-wrap bg-ink p-3 font-mono text-xs text-paper">{body}</pre>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={copy} className="bg-hot px-4 py-1.5 font-display tracking-wide text-paper">{copied ? `${t('COPIÉ')} ✓` : t('COPIER')}</button>
            {err && live && <button type="button" onClick={() => submit()} className="bg-ink px-4 py-1.5 font-display tracking-wide text-paper">{t('RÉESSAYER')}</button>}
            {mail && <a href={`mailto:${mail}?subject=${encodeURIComponent(t('Contact portfolio') + ' — ' + form.name)}&body=${encodeURIComponent(form.msg)}`} className="bg-ink px-4 py-1.5 font-display tracking-wide text-paper">{t('MA MESSAGERIE')}</a>}
            <button type="button" onClick={() => { setState('idle'); setCopied(false) }} className="text-sm font-bold underline">{t('modifier')}</button>
          </div>
          {mail && <p className="font-mono text-xs">{t('Adresse')}{col} {mail}</p>}
        </div>
      )}
    </form>
  )
}
