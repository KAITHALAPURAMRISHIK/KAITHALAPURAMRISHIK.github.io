import { motion, useTransform } from 'framer-motion'
import { useScene, Stage } from './Motion'
import { origin } from '../data'

const SCENE_HEIGHT = '440vh'
const RINGS = [1, 2, 3, 4]
const RING_BASE = 40
const RING_GROW = 520
const ORBIT_RADIUS_X = 38
const ORBIT_RADIUS_Y = 32
const ORBIT_SPIN = 50
const LINE_RANGES = [[0.04, 0.28], [0.28, 0.5], [0.5, 0.72], [0.72, 0.97]]
const ORBIT_START = 0.72
const ORBIT_END = 0.86
const PORTAL_SCALE = 14

const Word = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.08, 1])
  const y = useTransform(progress, range, [30, 0])
  return <motion.span style={{ opacity, y, marginRight: '.24em' }}>{children}</motion.span>
}

const Line = ({ text, progress, range }) => {
  const [a, b] = range
  const span = (b - a) * 0.5
  const words = text.split(' ')
  const opacity = useTransform(progress, [a, a + 0.02, b - 0.03, b], [0, 1, 1, 0])
  const scale = useTransform(progress, [a, b], [0.92, 1.06])
  return (
    <motion.div className="oline" style={{ opacity, scale }}>
      <p className="big">
        {words.map((w, i) => (
          <Word key={i} progress={progress} range={[a + (i / words.length) * span, a + ((i + 1) / words.length) * span]}>{w}</Word>
        ))}
      </p>
    </motion.div>
  )
}

const Ring = ({ progress, i }) => {
  const size = useTransform(progress, [0, 1], [RING_BASE * i, RING_BASE * i + RING_GROW * i])
  const opacity = useTransform(progress, [0, 0.05, 0.9, 1], [0, 0.7 / i, 0.5 / i, 0])
  return <motion.i style={{ width: size, height: size, opacity }} />
}

const Course = ({ name, i, total, progress }) => {
  const angle = (i / total) * Math.PI * 2
  const start = ORBIT_START + (i / total) * 0.08
  const t = useTransform(progress, [start, ORBIT_END], [0, 1], { clamp: true })
  const spin = useTransform(progress, [ORBIT_START, 1], [0, ORBIT_SPIN])
  const left = useTransform([t, spin], ([v, s]) => `calc(50% + ${Math.cos(angle + (s * Math.PI) / 180) * ORBIT_RADIUS_X * v}vw)`)
  const top = useTransform([t, spin], ([v, s]) => `calc(50% + ${Math.sin(angle + (s * Math.PI) / 180) * ORBIT_RADIUS_Y * v}vh)`)
  const opacity = useTransform(progress, [start, start + 0.04, 0.96, 1], [0, 1, 1, 0])
  return <motion.span style={{ left, top, opacity, x: '-50%', y: '-50%' }}>{name}</motion.span>
}

export const Origin = () => {
  const [ref, progress] = useScene()
  const dotScale = useTransform(progress, [0, 0.05, 0.85, 1], [0, 1, 1, PORTAL_SCALE])
  const dotOpacity = useTransform(progress, [0.85, 0.97], [1, 0])
  return (
    <section className="scene origin" id="origin" ref={ref} style={{ height: SCENE_HEIGHT }}>
      <Stage scene={ref}>
        <div className="chapter kicker">Chapter one · Origin</div>
        <div className="radar">
          {RINGS.map(i => <Ring key={i} i={i} progress={progress} />)}
          <motion.b style={{ scale: dotScale, opacity: dotOpacity }} animate={{ boxShadow: ['0 0 0 0 rgba(255,90,54,.6)', '0 0 0 22px rgba(255,90,54,0)'] }} transition={{ duration: 1.6, repeat: Infinity }} />
        </div>
        <div className="orbit">
          {origin.courses.map((c, i) => <Course key={c} name={c} i={i} total={origin.courses.length} progress={progress} />)}
        </div>
        {origin.lines.map((l, i) => <Line key={i} text={l} progress={progress} range={LINE_RANGES[i]} />)}
      </Stage>
    </section>
  )
}
