import { useEffect, useRef, useState } from 'react'
import { motion, animate, interpolate, useScroll, useSpring, useMotionValue, useTransform } from 'framer-motion'
import { EASE_OUT } from './Motion'
import { chapters, profile } from '../data'

const LOAD_DURATION = 1.7
const SPLIT_DURATION = 0.9
const LOADER_PATHS = [
  'M-50 620 C 200 520, 380 700, 620 600 S 1040 460, 1300 560 S 1600 700, 1800 600',
  'M-50 520 C 220 420, 420 600, 660 500 S 1060 360, 1320 460 S 1620 600, 1800 500',
  'M-50 420 C 240 320, 460 500, 700 400 S 1080 260, 1340 360 S 1640 500, 1800 400',
  'M-50 320 C 260 220, 500 400, 740 300 S 1100 160, 1360 260 S 1660 400, 1800 300'
]
const PROGRESS_SPRING = { stiffness: 120, damping: 24, restDelta: 0.001 }
const CURSOR_SPRING = { stiffness: 380, damping: 30, mass: 0.5 }
const CURSOR_GROW = 2.2
const ACTIVE_LINE = '-49% 0px -50% 0px'

export const Loader = ({ onDone }) => {
  const [count, setCount] = useState(0)
  const [split, setSplit] = useState(false)
  useEffect(() => {
    document.body.classList.add('loading')
    const controls = animate(0, 100, {
      duration: LOAD_DURATION,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: v => setCount(Math.round(v)),
      onComplete: () => setSplit(true)
    })
    return () => controls.stop()
  }, [])
  const finish = () => {
    document.body.classList.remove('loading')
    onDone()
  }
  return (
    <div className="loader" aria-hidden="true">
      <motion.div className="half top" animate={split ? { y: '-100%' } : { y: 0 }} transition={{ duration: SPLIT_DURATION, ease: [0.76, 0, 0.24, 1] }} onAnimationComplete={() => split && finish()} />
      <motion.div className="half bottom" animate={split ? { y: '100%' } : { y: 0 }} transition={{ duration: SPLIT_DURATION, ease: [0.76, 0, 0.24, 1] }} />
      <motion.svg viewBox="0 0 1750 900" preserveAspectRatio="xMidYMid slice" animate={{ opacity: split ? 0 : 1 }} transition={{ duration: 0.3 }}>
        {LOADER_PATHS.map((d, i) => (
          <motion.path key={i} d={d} fill="none" stroke={i === 0 ? '#ff5a36' : 'rgba(242,239,230,.25)'} strokeWidth={i === 0 ? 2.5 : 1.5} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: LOAD_DURATION, delay: i * 0.08, ease: 'easeInOut' }} />
        ))}
      </motion.svg>
      <motion.div className="lname" animate={{ opacity: split ? 0 : 1 }}>{profile.name}<br />Portfolio · {profile.year}</motion.div>
      <motion.div className="count" animate={{ opacity: split ? 0 : 1, y: split ? -40 : 0 }} transition={{ duration: 0.3 }}>{count}</motion.div>
    </div>
  )
}

const BLEND_START = 1.3
const BLEND_END = 0.45

export const Backdrop = () => {
  const { scrollY } = useScroll()
  const mapRef = useRef(() => chapters[0].color)
  const [, setVersion] = useState(0)
  useEffect(() => {
    const measure = () => {
      const vh = window.innerHeight
      const input = [0]
      const output = [chapters[0].color]
      chapters.slice(1).forEach((c, i) => {
        const el = document.getElementById(c.id)
        if (!el) return
        const top = el.getBoundingClientRect().top + window.scrollY
        const a = Math.max(top - vh * BLEND_START, input[input.length - 1] + 1)
        input.push(a, Math.max(top - vh * BLEND_END, a + 1))
        output.push(chapters[i].color, c.color)
      })
      mapRef.current = interpolate(input, output, { clamp: true })
      setVersion(v => v + 1)
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(document.body)
    return () => watch.disconnect()
  }, [])
  const background = useTransform(scrollY, v => mapRef.current(v))
  return <motion.div className="backdrop" style={{ background }} />
}

export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, PROGRESS_SPRING)
  return <motion.div className="progress" style={{ scaleX }} />
}

export const TopBar = ({ ready }) => (
  <motion.header className="topbar blend" initial={{ y: -80 }} animate={{ y: ready ? 0 : -80 }} transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.6 }}>
    <a href="#prologue" data-cursor="Top">Rishik K.</a>
    <a href="#contact" className="say" data-cursor="Hi">Say hi</a>
  </motion.header>
)

export const Rail = () => {
  const [active, setActive] = useState(chapters[0].id)
  useEffect(() => {
    const watch = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id) })
    }, { rootMargin: ACTIVE_LINE })
    chapters.forEach(c => {
      const el = document.getElementById(c.id)
      if (el) watch.observe(el)
    })
    return () => watch.disconnect()
  }, [])
  return (
    <nav className="rail blend" aria-label="Chapters">
      {chapters.map(c => (
        <a key={c.id} href={`#${c.id}`} className={active === c.id ? 'on' : ''}>
          <span>{c.label}</span><b />
        </a>
      ))}
    </nav>
  )
}

export const Cursor = () => {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, CURSOR_SPRING)
  const sy = useSpring(y, CURSOR_SPRING)
  const [label, setLabel] = useState('')
  const [hover, setHover] = useState(false)
  useEffect(() => {
    const move = e => {
      x.set(e.clientX)
      y.set(e.clientY)
      const tagged = e.target.closest('[data-cursor]')
      setLabel(tagged ? tagged.dataset.cursor : '')
      setHover(!!e.target.closest('a,button,[data-cursor]'))
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [x, y])
  return (
    <motion.div className="cursor" style={{ x: sx, y: sy }} animate={{ scale: hover ? CURSOR_GROW : 0.35 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
      {label && <span>{label}</span>}
    </motion.div>
  )
}
