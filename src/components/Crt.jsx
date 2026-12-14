import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useI18n } from '../i18n'

// Mode vieille télé : lignes, grille de couleurs, bande qui défile, grain, coins arrondis, reflet.
// Une couche par-dessus le site (ne capte aucun clic) + un léger bavement de couleurs sur le texte (CSS .crt-on).
function Grain() {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = cv.getContext('2d')
    const W = 400, H = 225
    const img = ctx.createImageData(W, H)
    let raf = 0, last = 0
    const draw = (now) => {
      raf = requestAnimationFrame(draw)
      if (now - last < 70 || document.hidden) return
      last = now
      for (let i = 0; i < img.data.length; i += 4) { const v = (Math.random() * 255) | 0; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255 }
      ctx.putImageData(img, 0, 0)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} width={400} height={225} className="absolute inset-0 h-full w-full opacity-[.06] mix-blend-screen" style={{ imageRendering: 'pixelated' }} />
}

export default function Crt({ on }) {
  const { t } = useI18n()
  useLayoutEffect(() => { // avant l'image suivante : la transition télé capture bien le nouvel état
    document.documentElement.classList.toggle('crt-on', on)
  }, [on])
  if (!on) return null
  return (
    <div aria-hidden className="crt-layer pointer-events-none fixed inset-0 z-[110]">
      <Grain />
      <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(to bottom, rgb(0 0 0 / .22) 0 1px, transparent 1px 3px)' }} />
      <div className="absolute inset-0 opacity-70" style={{ background: 'repeating-linear-gradient(90deg, rgb(255 0 40 / .07) 0 1px, rgb(0 255 90 / .05) 1px 2px, rgb(0 90 255 / .07) 2px 3px)' }} />
      <div className="crt-roll absolute inset-x-0 top-0 h-[22vh]" style={{ background: 'linear-gradient(to bottom, transparent, rgb(255 255 255 / .06), transparent)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgb(0 0 0 / .6) 100%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 22% 12%, rgb(255 255 255 / .09), transparent 40%)' }} />
      {/* cadre du téléviseur : coins arrondis */}
      <div className="absolute inset-[6px] rounded-[36px] md:inset-[10px] md:rounded-[56px]" style={{ boxShadow: '0 0 0 60px #050505, inset 0 0 70px rgb(0 0 0 / .75), inset 0 0 6px rgb(255 255 255 / .08)' }} />
      <AnimatePresence>
        <motion.div key="osd" className="absolute right-8 top-20 font-mono text-lg font-bold tracking-widest md:right-14"
          style={{ color: '#3dff7a', textShadow: '0 0 8px #3dff7a, 0 0 2px #3dff7a' }}
          initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0] }} transition={{ duration: 3.4, times: [0, 0.82, 1] }}>
          ▶ AV-1 · {t('TÉLÉ')}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
