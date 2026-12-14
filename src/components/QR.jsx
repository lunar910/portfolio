import qrcode from 'qrcode-generator'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { play } from '../sound'

// Matrice QR (réutilisée par le PDF)
export function qrMatrix(text) {
  const q = qrcode(0, 'M')
  q.addData(text)
  q.make()
  const n = q.getModuleCount()
  return { n, dark: (r, c) => q.isDark(r, c) }
}

// QR code en SVG, net à toutes les tailles (size = nombre de px, ou 'fluid' pour prendre la largeur dispo)
export default function QR({ text, size = 132, fg = 'rgb(var(--ink))', bg = '#fff', label }) {
  const { n, path } = useMemo(() => {
    const m = qrMatrix(text)
    let d = ''
    for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.dark(r, c)) d += `M${c + 2} ${r + 2}h1v1h-1z`
    return { n: m.n, path: d }
  }, [text])
  const dims = size === 'fluid' ? { style: { width: '100%', height: 'auto', display: 'block' } } : { width: size, height: size }
  return (
    <svg viewBox={`0 0 ${n + 4} ${n + 4}`} {...dims} role="img" aria-label={label || `QR code : ${text}`} shapeRendering="crispEdges">
      <rect width={n + 4} height={n + 4} fill={bg} />
      <path d={path} fill={fg} />
    </svg>
  )
}

// QR en grand, à montrer sur son téléphone (salon, entretien…)
export function QRCard({ open, onClose, url, example }) {
  const { t, c } = useI18n()
  const [copied, setCopied] = useState(false)
  const closeRef = useRef(null)
  useEffect(() => {
    if (!open) return
    setCopied(false)
    const last = document.activeElement
    closeRef.current?.focus()
    const h = (e) => { if (e.key === 'Escape') { e.stopPropagation(); play('back'); onClose() } }
    window.addEventListener('keydown', h, true)
    return () => { window.removeEventListener('keydown', h, true); last?.focus?.() }
  }, [open, onClose])
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true) } catch { setCopied(false) } }
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="qr" className="fixed inset-0 z-[95] grid place-items-center overflow-y-auto bg-ink/90 p-4" onClick={onClose}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div role="dialog" aria-modal="true" aria-label={t('QR code du portfolio')} onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.9, rotate: -4 }} animate={{ scale: 1, rotate: -1 }} exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="w-[min(420px,100%)] bg-paper p-5 text-ink shadow-hot">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display text-3xl leading-none">{c.PROFILE.name}</div>
                <div className="mt-1 font-bold">{c.PROFILE.title}</div>
              </div>
              <button ref={closeRef} data-snd="back" onClick={onClose} className="shrink-0 bg-ink px-2 py-0.5 font-display tracking-wide text-paper">✕ {t('FERMER')}</button>
            </div>
            <div className="mx-auto mt-4 max-w-[320px] border-4 border-ink bg-white p-1.5"><QR text={url} size="fluid" fg="#111" label={t('QR code du portfolio')} /></div>
            <p className="mt-3 text-center font-display text-xl tracking-wide">{t('Scanne pour ouvrir la version recruteur')}</p>
            <p className="mt-1 break-all text-center font-mono text-xs opacity-70">{url}</p>
            {example && <p className="mt-2 text-center text-xs font-bold text-hot">{t('Adresse exemple : renseigne SITE_URL (data.js) ou VITE_SITE_URL pour mettre la vraie.')}</p>}
            <div className="mt-4 flex justify-center">
              <button onClick={copy} className="bg-hot px-4 py-1.5 font-display tracking-wide text-paper shadow-inksm">{copied ? `${t('LIEN COPIÉ')} ✓` : t('COPIER LE LIEN')}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
