import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion'

export const EASE_OUT = [0.22, 1, 0.36, 1]
const MAGNET_PULL = 0.35
const MAGNET_SPRING = { stiffness: 220, damping: 16, mass: 0.4 }
const STEP_FADE = 0.04
const STEP_SHIFT = 60

export const useScene = () => {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return [ref, scrollYProgress]
}

const ENTER_SCALE = 0.9
const EXIT_SCALE = 0.08
const ENTER_FADE = 1.2
const EXIT_FADE = 1.1

const ENTER_FROM = 0.9
const ENTER_SPAN = 0.75
const LEAVE_FROM = 1.45
const LEAVE_SPAN = 0.85

const useStageFx = scene => {
  const { scrollY } = useScroll()
  const box = useRef({ top: 0, height: 1, vh: 1 })
  useEffect(() => {
    const measure = () => {
      const el = scene.current
      box.current = { top: el.getBoundingClientRect().top + window.scrollY, height: el.offsetHeight, vh: window.innerHeight }
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(document.body)
    window.addEventListener('resize', measure)
    return () => { watch.disconnect(); window.removeEventListener('resize', measure) }
  }, [scene])
  const phase = v => {
    const { top, height, vh } = box.current
    const enter = Math.min(Math.max((v - (top - ENTER_FROM * vh)) / (ENTER_SPAN * vh), 0), 1)
    const leave = Math.min(Math.max((v - (top + height - LEAVE_FROM * vh)) / (LEAVE_SPAN * vh), 0), 1)
    return [enter, leave]
  }
  const opacity = useTransform(scrollY, v => {
    const [a, b] = phase(v)
    return Math.min(a * ENTER_FADE, 1) * Math.max(1 - b * EXIT_FADE, 0)
  })
  const scale = useTransform(scrollY, v => {
    const [a, b] = phase(v)
    return (ENTER_SCALE + (1 - ENTER_SCALE) * a) * (1 - EXIT_SCALE * b)
  })
  return { opacity, scale }
}

export const Stage = ({ scene, children, className = '', ...rest }) => {
  const style = useStageFx(scene)
  return <motion.div className={`stage ${className}`} style={style} {...rest}>{children}</motion.div>
}

export const Step = ({ progress, range, children, className }) => {
  const [a, b] = range
  const opacity = useTransform(progress, [a, a + STEP_FADE, b - STEP_FADE, b], [0, 1, 1, 0])
  const y = useTransform(progress, [a, a + STEP_FADE * 2, b - STEP_FADE, b], [STEP_SHIFT, 0, 0, -STEP_SHIFT])
  return <motion.div className={className} style={{ opacity, y }}>{children}</motion.div>
}

export const HoldStep = ({ progress, from, children, className }) => {
  const opacity = useTransform(progress, [from, from + STEP_FADE], [0, 1])
  const y = useTransform(progress, [from, from + STEP_FADE * 2], [STEP_SHIFT, 0])
  return <motion.div className={className} style={{ opacity, y }}>{children}</motion.div>
}

export const Magnetic = ({ as = 'a', className, children, ...rest }) => {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, MAGNET_SPRING)
  const sy = useSpring(y, MAGNET_SPRING)
  const Tag = motion[as]
  const move = e => {
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * MAGNET_PULL)
    y.set((e.clientY - r.top - r.height / 2) * MAGNET_PULL)
  }
  const reset = () => { x.set(0); y.set(0) }
  return (
    <Tag className={className} style={{ x: sx, y: sy }} onPointerMove={move} onPointerLeave={reset} whileTap={{ scale: 0.94 }} data-cursor="Open" {...rest}>
      {children}
    </Tag>
  )
}

export const Kicker = ({ children }) => (
  <motion.div className="kicker" initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE_OUT }}>
    {children}
  </motion.div>
)

export const SlideWords = ({ text, className, as = 'h2' }) => {
  const Tag = motion[as]
  const words = text.split(' ')
  return (
    <Tag className={className} initial="hide" whileInView="show" viewport={{ once: true, margin: '0px 0px -15% 0px' }} transition={{ staggerChildren: 0.06 }}>
      {words.map((w, i) => (
        <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', marginRight: '.22em', paddingBottom: '.06em' }}>
          <motion.span
            style={{ display: 'inline-block' }}
            variants={{ hide: { y: '110%', rotate: 6 }, show: { y: '0%', rotate: 0 } }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
