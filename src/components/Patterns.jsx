import { useMemo, useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { useScene, Step, Stage } from './Motion'
import { useCanvas } from '../hooks/useCanvas'
import { seg, lerp, easeInOut, easeOut, seeded } from '../lib/scroll'
import { patterns } from '../data'

const SCENE_HEIGHT = '560vh'
const POINTS = 2600
const HOT_SHARE = 0.42
const HOTSPOTS = 25
const GRID = 14
const SEED = 23
const STREET_JITTER = 0.004
const HOT_SPREAD = 0.012
const FALL = [0.02, 0.26]
const STREETS = [0.2, 0.4]
const CLUSTER = [0.48, 0.7]
const RANK = [0.74, 0.92]
const ZOOM = [0.5, 1]
const ZOOM_MAX = 1.22
const PULSE_SPEED = 0.004
const STEP_RANGES = [[0, 0.27], [0.27, 0.5], [0.5, 0.74], [0.74, 1.01]]
const CAR_COUNT = 22
const CAR_SPEED_MIN = 0.00004
const CAR_SPEED_MAX = 0.00009
const CAR_WRAP = 1.2
const CAR_LEN = 0.019
const CAR_WID = 0.0095
const CAR_COLORS = ['#e9edf5', '#60a5fa', '#facc15', '#f472b6', '#34d399', '#c4b5fd']
const CARS_IN = [0.16, 0.26]
const CRASH_PERIOD_MIN = 5200
const CRASH_PERIOD_MAX = 9000
const CRASH_WINDOW = 0.42
const CRASH_HIT = 0.5
const CRASH_REACH = 0.1
const SPARKS = 12
const SPARK_COLOR = '255,209,102'
const COLORS = { dot: '#8fa3c0', hot: '#ff8a5c', street: 'rgba(143,163,192,', ring: 'rgba(255,138,92,' }

const build = () => {
  const rand = seeded(SEED)
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand())
  const hubs = Array.from({ length: HOTSPOTS }, () => [Math.floor(rand() * (GRID - 2)) + 1, Math.floor(rand() * (GRID - 2)) + 1])
  const pts = Array.from({ length: POINTS }, () => {
    const hot = rand() < HOT_SHARE
    let tx
    let ty
    let hub = -1
    if (hot) {
      hub = Math.floor(rand() * HOTSPOTS)
      tx = hubs[hub][0] / GRID + gauss() * HOT_SPREAD
      ty = hubs[hub][1] / GRID + gauss() * HOT_SPREAD
    } else if (rand() < 0.5) {
      tx = Math.floor(rand() * (GRID + 1)) / GRID + gauss() * STREET_JITTER
      ty = rand()
    } else {
      tx = rand()
      ty = Math.floor(rand() * (GRID + 1)) / GRID + gauss() * STREET_JITTER
    }
    return { sx: rand() * 1.4 - 0.2, sy: rand() * 1.4 - 0.2, tx, ty, hub, delay: rand() * 0.5 }
  })
  const cars = Array.from({ length: CAR_COUNT }, () => ({
    vertical: rand() < 0.5,
    line: Math.floor(rand() * (GRID + 1)) / GRID,
    dir: rand() < 0.5 ? 1 : -1,
    speed: CAR_SPEED_MIN + rand() * (CAR_SPEED_MAX - CAR_SPEED_MIN),
    offset: rand() * CAR_WRAP,
    color: CAR_COLORS[Math.floor(rand() * CAR_COLORS.length)]
  }))
  const crashes = hubs.map(() => ({
    period: CRASH_PERIOD_MIN + rand() * (CRASH_PERIOD_MAX - CRASH_PERIOD_MIN),
    phase: rand(),
    a: CAR_COLORS[Math.floor(rand() * CAR_COLORS.length)],
    b: CAR_COLORS[Math.floor(rand() * CAR_COLORS.length)],
    spin: (rand() - 0.5) * 1.2
  }))
  return { hubs, pts, cars, crashes }
}

const drawCar = (ctx, x, y, angle, color, size, alpha) => {
  const len = CAR_LEN * size
  const wid = CAR_WID * size
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.fillStyle = 'rgba(0,0,0,.45)'
  ctx.fillRect(-len / 2 + 1.5, -wid / 2 + 1.5, len, wid)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(-len / 2, -wid / 2, len, wid, wid * 0.35)
  ctx.fill()
  ctx.fillStyle = 'rgba(11,18,32,.75)'
  ctx.fillRect(-len * 0.1, -wid * 0.36, len * 0.28, wid * 0.72)
  ctx.fillStyle = '#fff7c2'
  ctx.fillRect(len / 2 - 2.5, -wid / 2 + 1, 2.5, 2.5)
  ctx.fillRect(len / 2 - 2.5, wid / 2 - 3.5, 2.5, 2.5)
  ctx.restore()
}

export const Patterns = () => {
  const [ref, progress] = useScene()
  const canvasRef = useRef(null)
  const data = useMemo(build, [])
  const headOpacity = useTransform(progress, [0, 0.04], [0, 1])

  useCanvas(canvasRef, (ctx, w, h, p, t) => {
    const size = Math.max(w, h) * 0.95
    const ox = (w - size) / 2
    const oy = (h - size) / 2
    const zoom = lerp(1, ZOOM_MAX, easeInOut(seg(p, ...ZOOM)))
    ctx.translate(w / 2, h / 2)
    ctx.scale(zoom, zoom)
    ctx.translate(-w / 2, -h / 2)
    const px = v => ox + v * size
    const py = v => oy + v * size

    const streets = seg(p, ...STREETS)
    if (streets > 0) {
      ctx.strokeStyle = `${COLORS.street}${0.18 * streets})`
      ctx.lineWidth = 1
      for (let i = 0; i <= GRID; i++) {
        const v = i / GRID
        ctx.beginPath(); ctx.moveTo(px(v), py(0)); ctx.lineTo(px(v), py(1)); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(px(0), py(v)); ctx.lineTo(px(1), py(v)); ctx.stroke()
      }
    }

    const fall = seg(p, ...FALL)
    const cluster = easeOut(seg(p, ...CLUSTER))
    data.pts.forEach(d => {
      const f = easeInOut(seg(fall, d.delay, d.delay + 0.5))
      const x = px(lerp(d.sx, d.tx, f))
      const y = py(lerp(d.sy, d.ty, f))
      const hot = d.hub >= 0
      ctx.fillStyle = hot && cluster > 0 ? COLORS.hot : COLORS.dot
      ctx.globalAlpha = hot ? 0.75 + cluster * 0.25 : 0.7 - cluster * 0.5
      const r = hot ? 1.6 + cluster * 0.8 : 1.5
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    })
    ctx.globalAlpha = 1

    const carsIn = seg(p, ...CARS_IN)
    if (carsIn > 0) {
      data.cars.forEach(c => {
        const v = (((c.offset + t * c.speed * c.dir) % CAR_WRAP) + CAR_WRAP) % CAR_WRAP - (CAR_WRAP - 1) / 2
        const x = c.vertical ? px(c.line) : px(v)
        const y = c.vertical ? py(v) : py(c.line)
        const angle = c.vertical ? (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (c.dir > 0 ? 0 : Math.PI)
        drawCar(ctx, x, y, angle, c.color, size, carsIn * 0.9)
      })

      data.hubs.forEach(([hx, hy], i) => {
        const crash = data.crashes[i]
        const cycle = ((t / crash.period + crash.phase) % 1)
        if (cycle > CRASH_WINDOW) return
        const k = cycle / CRASH_WINDOW
        const cx = px(hx / GRID)
        const cy = py(hy / GRID)
        const approach = easeInOut(Math.min(k / CRASH_HIT, 1))
        const gap = CAR_LEN * size * 0.55
        const reach = CRASH_REACH * size
        const after = Math.max((k - CRASH_HIT) / (1 - CRASH_HIT), 0)
        const fade = carsIn * (1 - Math.max((after - 0.6) / 0.4, 0))
        const shake = after > 0 ? crash.spin * easeOut(Math.min(after * 3, 1)) : 0
        drawCar(ctx, cx - gap - reach * (1 - approach), cy, shake, crash.a, size, fade)
        drawCar(ctx, cx, cy - gap - reach * (1 - approach), Math.PI / 2 - shake, crash.b, size, fade)
        if (after > 0) {
          const burst = easeOut(Math.min(after * 1.6, 1))
          const sparkAlpha = (1 - burst) * carsIn
          ctx.strokeStyle = `rgba(${SPARK_COLOR},${sparkAlpha})`
          ctx.lineWidth = 2.5
          for (let s = 0; s < SPARKS; s++) {
            const a = (s / SPARKS) * Math.PI * 2 + i
            const r0 = 6 + burst * 12
            const r1 = r0 + 6 + burst * 20
            ctx.beginPath()
            ctx.moveTo(cx - gap * 0.4 + Math.cos(a) * r0, cy - gap * 0.4 + Math.sin(a) * r0)
            ctx.lineTo(cx - gap * 0.4 + Math.cos(a) * r1, cy - gap * 0.4 + Math.sin(a) * r1)
            ctx.stroke()
          }
          ctx.fillStyle = `rgba(255,255,255,${sparkAlpha * 0.9})`
          ctx.beginPath(); ctx.arc(cx - gap * 0.4, cy - gap * 0.4, 5 + burst * 9, 0, Math.PI * 2); ctx.fill()
        }
      })
      ctx.globalAlpha = 1
    }

    if (cluster > 0) {
      const ringBase = size * HOT_SPREAD * 3
      data.hubs.forEach(([hx, hy], i) => {
        const pulse = (Math.sin(t * PULSE_SPEED + i) + 1) / 2
        ctx.strokeStyle = `${COLORS.ring}${(0.3 + pulse * 0.5) * cluster})`
        ctx.lineWidth = 1.8
        ctx.beginPath()
        ctx.arc(px(hx / GRID), py(hy / GRID), ringBase * cluster + pulse * 6, 0, Math.PI * 2)
        ctx.stroke()
      })
    }

    const rank = seg(p, ...RANK)
    if (rank > 0) {
      ctx.font = '700 13px Barlow, sans-serif'
      ctx.textAlign = 'center'
      data.hubs.forEach(([hx, hy], i) => {
        const show = seg(rank, i / HOTSPOTS, (i + 1) / HOTSPOTS)
        if (show <= 0) return
        const x = px(hx / GRID)
        const y = py(hy / GRID) - size * HOT_SPREAD * 3 - 10
        ctx.globalAlpha = show
        ctx.fillStyle = '#ff5a36'
        ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = '#fff'
        ctx.fillText(String(i + 1), x, y + 4.5)
      })
      ctx.globalAlpha = 1
    }
  }, { progress, loop: true })

  return (
    <section className="scene patterns" id="patterns" ref={ref} style={{ height: SCENE_HEIGHT }}>
      <Stage scene={ref}>
        <canvas ref={canvasRef} aria-hidden="true" />
        <motion.div className="phead" style={{ opacity: headOpacity }}>
          <div>
            <div className="kicker">Chapter four · Patterns</div>
            <h3 style={{ marginTop: 10 }}>{patterns.project}</h3>
            <ul className="tags">{patterns.stack.map(s => <li key={s}>{s}</li>)}</ul>
          </div>
          <span style={{ fontSize: 13, opacity: 0.6 }}>{patterns.date} · illustration of the method</span>
        </motion.div>
        <div className="ptext">
          {patterns.steps.map((s, i) => (
            <Step key={s.big} progress={progress} range={STEP_RANGES[i]}>
              <div className="big">{s.big}</div>
              <p>{s.text}</p>
            </Step>
          ))}
        </div>
      </Stage>
    </section>
  )
}
