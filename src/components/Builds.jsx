import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, useVelocity, useMotionValue } from 'framer-motion'
import { useScene, Kicker, SlideWords, Magnetic, Stage } from './Motion'
import { builds, chatDemo, backupFiles, profile } from '../data'

const SCENE_HEIGHT = '420vh'
const TILT_MAX = 8
const TILT_SPRING = { stiffness: 200, damping: 20 }
const SKEW_RANGE = 3000
const SKEW_MAX = 6
const TYPE_SPEED = 30
const HOLD_TIME = 2400
const LOG_LINES = 8
const LOG_GAP = 700
const HEX = '0123456789abcdef'

const ChatViz = () => {
  const [n, setN] = useState(0)
  useEffect(() => {
    const done = n >= chatDemo.answer.length
    const id = setTimeout(() => setN(done ? 0 : n + 1), done ? HOLD_TIME : TYPE_SPEED)
    return () => clearTimeout(id)
  }, [n])
  return (
    <div className="chat">
      <div className="q">{chatDemo.question}</div>
      <div className="a">
        {chatDemo.answer.slice(0, n)}
        <motion.span className="caret" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
      </div>
    </div>
  )
}

const hex = len => Array.from({ length: len }, () => HEX[Math.floor(Math.random() * HEX.length)]).join('')
let lineId = 0
const makeLine = () => ({ id: lineId++, file: backupFiles[Math.floor(Math.random() * backupFiles.length)], hash: `${hex(6)}…${hex(4)}` })

const BackupViz = () => {
  const [lines, setLines] = useState(() => Array.from({ length: LOG_LINES }, makeLine))
  useEffect(() => {
    const id = setInterval(() => setLines(l => [...l.slice(1), makeLine()]), LOG_GAP)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="log">
      {lines.map(l => (
        <motion.div key={l.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <s>sha256</s> {l.hash} {l.file} <motion.b initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>verified</motion.b>
        </motion.div>
      ))}
    </div>
  )
}

const VIZ = { chat: ChatViz, backup: BackupViz }

const Card = ({ b }) => {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const rotateX = useSpring(rx, TILT_SPRING)
  const rotateY = useSpring(ry, TILT_SPRING)
  const Viz = VIZ[b.id]
  const move = e => {
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * TILT_MAX * 2)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * TILT_MAX * 2)
  }
  const reset = () => { rx.set(0); ry.set(0) }
  return (
    <motion.article className="bcard" style={{ rotateX, rotateY, transformPerspective: 1000 }} onPointerMove={move} onPointerLeave={reset}>
      <div className="viz"><Viz /></div>
      <div className="cbody">
        <h3>{b.name}</h3>
        <div className="date">{b.date}</div>
        <ul className="pts">{b.points.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <ul className="tags">{b.stack.map(s => <li key={s}>{s}</li>)}</ul>
      </div>
    </motion.article>
  )
}

export const Builds = () => {
  const [ref, progress] = useScene()
  const track = useRef(null)
  const [distance, setDistance] = useState(0)
  const smooth = useSpring(progress, { stiffness: 140, damping: 30, restDelta: 0.0005 })
  const x = useTransform(smooth, v => -v * distance)
  const { scrollY } = useScroll()
  const skewX = useTransform(useSpring(useVelocity(scrollY), { stiffness: 300, damping: 40 }), [-SKEW_RANGE, SKEW_RANGE], [SKEW_MAX, -SKEW_MAX])
  useLayoutEffect(() => {
    const measure = () => setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth))
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(track.current)
    window.addEventListener('resize', measure)
    return () => { watch.disconnect(); window.removeEventListener('resize', measure) }
  }, [])
  return (
    <section className="scene builds" id="builds" ref={ref} style={{ height: SCENE_HEIGHT }}>
      <Stage scene={ref}>
        <motion.div className="htrack" ref={track} style={{ x, skewX }}>
          <div className="hintro">
            <Kicker>Chapter five · Builds</Kicker>
            <SlideWords className="huge" text="Then I built my own tools." />
            <p>Side projects I made to solve my own problems. Keep scrolling, they slide past.</p>
          </div>
          {builds.map(b => <Card key={b.id} b={b} />)}
          <div className="hend">
            <h2 className="big">More on GitHub.</h2>
            <Magnetic href={profile.github}>Open GitHub →</Magnetic>
          </div>
        </motion.div>
      </Stage>
    </section>
  )
}
