import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { norm1 } from '../fit'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Palette de commandes (Ctrl+K / ⌘K ou /) façon menu de jeu.
export function usePaletteHotkey(setOpen) {
  useEffect(() => {
    const h = (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '')
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); setOpen((o) => !o) }
      else if (e.key === '/' && !typing) { e.preventDefault(); setOpen(true) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [setOpen])
}

export default function CommandPalette({ open, onClose, commands }) {
  const { t } = useI18n()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef(null)
  const listRef = useRef(null)
  const lastFocus = useRef(null)

  const list = useMemo(() => {
    const n = norm1(q.trim())
    return commands.filter((c) => (c.secret ? n.length > 2 && norm1(c.keywords).includes(n) : !n || norm1(`${c.label} ${c.group} ${c.keywords || ''}`).includes(n)))
  }, [q, commands])

  useEffect(() => {
    if (!open) return
    play('open')
    lastFocus.current = document.activeElement
    setQ(''); setI(0)
    const id = requestAnimationFrame(() => input.current?.focus())
    return () => { cancelAnimationFrame(id); lastFocus.current?.focus?.() }
  }, [open])
  useEffect(() => { setI(0) }, [q])
  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [i])

  const run = (c) => { onClose(); setTimeout(() => c.run(), 30) }
  const close = () => { play('back'); onClose() }
  const move = (d) => setI((x) => { const n = Math.max(0, Math.min(list.length - 1, x + d)); if (n !== x) play('tick'); return n })
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); move(1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) }
    else if (e.key === 'Enter' && list[i]) { e.preventDefault(); play('select'); run(list[i]) }
  }

  let lastGroup = ''
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="pal" className="fixed inset-0 z-[95] bg-ink/70 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div role="dialog" aria-modal="true" aria-label={t('Palette de commandes')} onClick={(e) => e.stopPropagation()}
            initial={{ y: -30, rotate: -2, opacity: 0 }} animate={{ y: 0, rotate: -1, opacity: 1 }} exit={{ y: -20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="mx-auto mt-[10vh] w-[min(620px,calc(100vw-24px))] bg-paper text-ink shadow-hot">
            <div className="flex items-center gap-3 border-b-4 border-ink px-4 py-3">
              <span className="bg-hot px-1.5 font-display text-paper">⌘K</span>
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
                role="combobox" aria-expanded="true" aria-controls="pal-list" aria-activedescendant={list[i] ? `pal-${list[i].id}` : undefined}
                placeholder={t('Une section, un projet, une action…')}
                className="min-w-0 flex-1 bg-transparent font-display text-xl tracking-wide outline-none placeholder:text-ink/40" />
              <button data-snd="none" onClick={close} className="font-display text-sm tracking-wide underline">{t('ÉCHAP')}</button>
            </div>
            <ul id="pal-list" ref={listRef} role="listbox" className="max-h-[55vh] overflow-y-auto p-2">
              {list.length === 0 && <li className="p-4 text-center font-bold opacity-60">{t('Rien trouvé.')}</li>}
              {list.map((c, k) => {
                const head = c.group !== lastGroup ? (lastGroup = c.group) : null
                const on = k === i
                return (
                  <li key={c.id} role="presentation">
                    {head && <div className="px-2 pb-1 pt-3 font-display text-xs tracking-[0.25em] text-hot">{t(head)}</div>}
                    <button id={`pal-${c.id}`} role="option" aria-selected={on} onMouseEnter={() => setI(k)} onClick={() => run(c)}
                      className={`relative flex w-full items-center gap-3 px-3 py-2 text-left ${on ? 'bg-ink text-paper' : 'hover:bg-ink/5'}`}
                      style={on ? { clipPath: 'polygon(0 0, 100% 0, 98.5% 100%, 0 100%)' } : undefined}>
                      {on && <span aria-hidden className="absolute -left-1 top-1/2 h-5 w-3 -translate-y-1/2 bg-hot" style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }} />}
                      <span className={`w-9 font-display text-sm ${on ? 'text-hot' : 'opacity-50'}`}>{c.tag}</span>
                      <span className="flex-1 font-display text-lg uppercase tracking-wide">{c.label}</span>
                      {c.hint && <span className="text-[12px] font-bold opacity-60">{c.hint}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t-2 border-ink/10 px-4 py-2 text-[12px] font-bold opacity-70">
              <span>{t('↑↓ choisir')}</span><span>{t('Entrée valider')}</span><span>{t('Échap fermer')}</span><span>{t('Ouvre avec Ctrl+K ou /')}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
