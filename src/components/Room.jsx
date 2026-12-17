import { useMemo, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useTransform } from 'framer-motion'
import { useScene, Step, Stage } from './Motion'
import { useCanvas } from '../hooks/useCanvas'
import { seg, lerp, easeInOut, seeded } from '../lib/scroll'
import { room } from '../data'

const SCENE_HEIGHT = '460vh'
const COLS = 15
const ROWS = 10
const WIDE = 820
const DOT = 4
const ARC = 0.12
const JITTER = 2.2
const JITTER_SPEED = 0.002
const GATHER = [0.08, 0.55]
const LIGHT = [0.62, 0.95]
const STEP_RANGES = [[0, 0.36], [0.36, 0.64], [0.64, 1.01]]
const SEED = 11
const CHALK = '#e8f2ec'
const LIT = '#ff8a5c'
const BOARD_LINE = 'rgba(232,242,236,.08)'

const makeDots = () => {
  const rand = seeded(SEED)
  return Array.from({ length: room.total }, (_, i) => ({
    sx: rand(), sy: rand(), phase: rand() * Math.PI * 2, order: rand(), row: Math.floor(i / COLS), col: i % COLS
  }))
}

const seatOf = (d, w, h) => {
  const wide = w > WIDE
  const x0 = wide ? 0.46 : 0.08
  const x1 = wide ? 0.94 : 0.92
  const y0 = wide ? 0.16 : 0.1
  const y1 = wide ? 0.82 : 0.48
  const rowT = d.row / (ROWS - 1)
  const spread = 0.75 + rowT * 0.25
  const cx = (x0 + x1) / 2
  const colT = d.col / (COLS - 1) - 0.5
  const x = cx + colT * (x1 - x0) * spread
  const y = lerp(y0, y1, rowT) + (colT * colT) * ARC * (y1 - y0)
  return [x * w, y * h]
}

export const Room = () => {
  const [ref, progress] = useScene()
  const canvasRef = useRef(null)
  const dots = useMemo(makeDots, [])
  const [count, setCount] = useState(0)
  useMotionValueEvent(progress, 'change', p => setCount(Math.round(easeInOut(seg(p, ...GATHER)) * room.total)))
  const countScale = useTransform(progress, [0.05, 0.55], [0.6, 1])

  useCanvas(canvasRef, (ctx, w, h, p, t) => {
    ctx.strokeStyle = BOARD_LINE
    ctx.lineWidth = 1
    for (let x = 0; x < w; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke() }
    const g = easeInOut(seg(p, ...GATHER))
    const lit = seg(p, ...LIGHT)
    dots.forEach(d => {
      const [tx, ty] = seatOf(d, w, h)
      const wob = (1 - g) * 40 + JITTER
      const x = lerp(d.sx * w, tx, g) + Math.sin(t * JITTER_SPEED + d.phase) * wob
      const y = lerp(d.sy * h, ty, g) + Math.cos(t * JITTER_SPEED * 1.3 + d.phase) * wob
      const on = d.order < lit
      ctx.fillStyle = on ? LIT : CHALK
      ctx.globalAlpha = 0.35 + g * 0.65
      ctx.beginPath()
      ctx.arc(x, y, on ? DOT * 1.4 : DOT, 0, Math.PI * 2)
      ctx.fill()
      if (on) {
        ctx.globalAlpha = 0.25
        ctx.beginPath()
        ctx.arc(x, y, DOT * 3.2, 0, Math.PI * 2)
        ctx.fill()
      }
    })
    ctx.globalAlpha = 1
  }, { progress, loop: true })

  return (
    <section className="scene room" id="room" ref={ref} style={{ height: SCENE_HEIGHT }}>
      <Stage scene={ref}>
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className="chapter kicker" style={{ color: '#4ade80' }}>Chapter two · The room</div>
        <div className="roomtext">
          {room.steps.map((s, i) => (
            <Step key={s.title} progress={progress} range={STEP_RANGES[i]}>
              <h2 className="big">{s.title}</h2>
              <p>{s.body}</p>
            </Step>
          ))}
        </div>
        <motion.div className="roomcount" style={{ scale: countScale, transformOrigin: '100% 100%' }}>
          {count}
          <small>students in the room</small>
        </motion.div>
      </Stage>
    </section>
  )
}
