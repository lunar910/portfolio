import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useRef, useState } from 'react'

// Carte qui s'incline en 3D sous la souris, avec un reflet (ordinateur seulement)
export default function Tilt({ children, className = '', max = 9 }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [fine] = useState(() => { try { return window.matchMedia('(hover: hover) and (pointer: fine)').matches } catch { return false } })
  const rx = useSpring(0, { stiffness: 260, damping: 20 })
  const ry = useSpring(0, { stiffness: 260, damping: 20 })
  const gx = useMotionValue(50)
  const gy = useMotionValue(50)
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgb(255 255 255 / .2), transparent 55%)`
  if (reduce || !fine) return <div className={className}>{children}</div>
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * 2 * max)
    rx.set(-(py - 0.5) * 2 * max)
    gx.set(px * 100)
    gy.set(py * 100)
  }
  const leave = () => { rx.set(0); ry.set(0) }
  return (
    <motion.div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`group/tilt relative ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}>
      {children}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover/tilt:opacity-100" style={{ background: glare }} />
    </motion.div>
  )
}
