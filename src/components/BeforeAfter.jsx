import { useRef, useState } from 'react'
import { useI18n } from '../i18n'

// Curseur avant / après. Sans image fournie, affiche une illustration (maquette filaire).
function Mock({ kind, t }) {
  const ink = 'rgb(var(--ink))', paper = 'rgb(var(--paper))', hot = 'rgb(var(--hot))', grey = 'rgb(127 127 127 / .35)'
  const W = 640, H = 360
  const field = (x, y, w, h = 14, fill = grey) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} fill={fill} />
  if (kind === 'cluttered') {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden>
        <rect width={W} height={H} fill={paper} />
        <rect width={W} height="30" fill={grey} />
        {Array.from({ length: 6 }, (_, r) => Array.from({ length: 4 }, (_, c) => (
          <g key={`${r}${c}`}>{field(20 + c * 155, 48 + r * 48, 60, 8)}{field(20 + c * 155, 60 + r * 48, 140, 16, 'rgb(127 127 127 / .18)')}</g>
        )))}
        <text x="20" y="345" fontFamily="Anton" fontSize="18" fill={ink}>{t('CHAMPS EN TROP · LIBELLÉS FLOUS')}</text>
      </svg>
    )
  }
  if (kind === 'clean') {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden>
        <rect width={W} height={H} fill={paper} />
        <rect width={W} height="30" fill={ink} />
        {[0, 1, 2, 3].map((r) => (
          <g key={r}>{field(120, 56 + r * 62, 120, 10, ink)}{field(120, 72 + r * 62, 400, 26, 'rgb(127 127 127 / .18)')}</g>
        ))}
        <rect x="120" y="306" width="150" height="34" fill={hot} />
        <text x="140" y="329" fontFamily="Anton" fontSize="17" fill={paper}>{t('ENVOYER')}</text>
        <text x="300" y="329" fontFamily="Anton" fontSize="16" fill={ink}>{t('CHAMPS UTILES, LIBELLÉS CLAIRS')}</text>
      </svg>
    )
  }
  if (kind === 'figma') {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden>
        <rect width={W} height={H} fill="rgb(127 127 127 / .2)" />
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <text x={40 + k * 200} y="44" fontFamily="Anton" fontSize="13" fill={ink}>{[t('Accueil'), t('Humeur'), t('Journal')][k]}</text>
            <rect x={40 + k * 200} y="52" width="160" height="280" fill={paper} stroke={hot} strokeWidth="2" strokeDasharray="6 4" />
            {field(56 + k * 200, 72, 90, 12, ink)}{field(56 + k * 200, 96, 128, 60)}{field(56 + k * 200, 166, 128, 18)}{field(56 + k * 200, 192, 128, 18)}
            <rect x={56 + k * 200} y="290" width="128" height="26" fill={hot} opacity=".5" />
          </g>
        ))}
      </svg>
    )
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden>
      <rect width={W} height={H} fill={ink} />
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <rect x={40 + k * 200} y="52" width="160" height="280" rx="14" fill={paper} />
          {field(56 + k * 200, 72, 90, 12, ink)}
          <rect x={56 + k * 200} y="96" width="128" height="60" rx="8" fill={hot} opacity=".85" />
          {field(56 + k * 200, 166, 128, 18)}{field(56 + k * 200, 192, 100, 18)}
          <rect x={56 + k * 200} y="290" width="128" height="26" rx="13" fill={hot} />
        </g>
      ))}
    </svg>
  )
}

function Pane({ side, t }) {
  return side.src
    ? <img src={side.src} alt={side.label} className="h-full w-full object-cover" draggable={false} />
    : <Mock kind={side.mock} t={t} />
}

export default function BeforeAfter({ before, after }) {
  const { t } = useI18n()
  const [pos, setPos] = useState(50)
  const box = useRef(null)
  const drag = (clientX) => {
    const r = box.current.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }
  const illustrated = !before.src || !after.src
  return (
    <div>
      <div ref={box} className="relative aspect-video touch-none select-none overflow-hidden border-4 border-ink"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e.clientX) }}
        onPointerMove={(e) => { if (e.buttons) drag(e.clientX) }}>
        <div className="absolute inset-0"><Pane side={after} t={t} /></div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}><Pane side={before} t={t} /></div>
        <span className="absolute left-2 top-2 bg-ink px-2 font-display text-sm text-paper">{t('AVANT')}</span>
        <span className="absolute right-2 top-2 bg-hot px-2 font-display text-sm text-paper">{t('APRÈS')}</span>
        <div aria-hidden className="absolute inset-y-0 w-1 bg-hot" style={{ left: `calc(${pos}% - 2px)` }}>
          <span className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center bg-hot font-display text-paper shadow-inksm">◀▶</span>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px] font-bold">
        <span>{before.label} → {after.label}</span>
        <label className="flex items-center gap-2">
          <span className="sr-only">{t('Comparer avant et après')}</span>
          <input type="range" min="0" max="100" value={Math.round(pos)} onChange={(e) => setPos(+e.target.value)} className="w-32 accent-[rgb(var(--hot))]" />
        </label>
      </div>
      {illustrated && <p className="mt-1 text-[12px] font-semibold opacity-60">{t('Illustration : remplace-la par tes vraies captures (champ « compare » dans data.js).')}</p>}
    </div>
  )
}
