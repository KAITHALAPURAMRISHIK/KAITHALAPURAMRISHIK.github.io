import { useMemo, useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { useScene, Step, Stage } from './Motion'
import { useCanvas } from '../hooks/useCanvas'
import { seg, lerp, easeInOut, easeOut, seeded } from '../lib/scroll'
import { field } from '../data'

const SCENE_HEIGHT = '560vh'
const GRID = 16
const SEED = 5
const PIVOT_SHARE = 0.62
const CELLS_ACROSS = 5.5
const ZOOM_FROM = 2.4
const ZOOM = [0, 0.75]
const GROW = [0.06, 0.6]
const LAND = [0.76, 0.95]
const SWEEP_SPEED = 0.0012
const STEP_RANGES = [[0, 0.27], [0.27, 0.5], [0.5, 0.74], [0.74, 1.01]]
const SOILS = ['#3a2d20', '#43331f', '#33281c', '#4a3824']
const GREEN = '74,222,128'
const TEAL = '45,212,191'

const build = () => {
  const rand = seeded(SEED)
  return Array.from({ length: GRID * GRID }, (_, i) => ({
    gx: i % GRID, gy: Math.floor(i / GRID), soil: SOILS[Math.floor(rand() * SOILS.length)],
    pivot: rand() < PIVOT_SHARE, order: rand(), phase: rand() * Math.PI * 2, shade: 0.55 + rand() * 0.45
  }))
}

export const Field = () => {
  const [ref, progress] = useScene()
  const canvasRef = useRef(null)
  const cells = useMemo(build, [])
  const legendA = useTransform(progress, [0.1, 0.16], [0, 1])
  const legendB = useTransform(progress, [0.76, 0.82], [0, 1])
  const metaY = useTransform(progress, [0, 0.06], [-40, 0])

  useCanvas(canvasRef, (ctx, w, h, p, t) => {
    const cell = Math.max(w, h) / CELLS_ACROSS
    const zoom = lerp(ZOOM_FROM, 1, easeInOut(seg(p, ...ZOOM)))
    const total = cell * GRID
    ctx.translate(w / 2, h / 2)
    ctx.scale(zoom, zoom)
    ctx.translate(-total / 2, -total / 2)
    const grow = seg(p, ...GROW)
    const land = easeOut(seg(p, ...LAND))
    cells.forEach(c => {
      const x = c.gx * cell
      const y = c.gy * cell
      ctx.fillStyle = c.soil
      ctx.fillRect(x, y, cell, cell)
      ctx.strokeStyle = 'rgba(0,0,0,.35)'
      ctx.lineWidth = 2
      ctx.strokeRect(x, y, cell, cell)
      const cx = x + cell / 2
      const cy = y + cell / 2
      if (c.pivot) {
        const g = easeOut(seg(grow, c.order * 0.7, c.order * 0.7 + 0.3))
        if (g <= 0) return
        const r = cell * 0.46 * g
        ctx.fillStyle = `rgba(${GREEN},${0.55 * c.shade})`
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill()
        ctx.strokeStyle = `rgba(${GREEN},.9)`
        ctx.lineWidth = 1.5
        ctx.stroke()
        const a = t * SWEEP_SPEED + c.phase
        ctx.strokeStyle = 'rgba(255,255,255,.75)'
        ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke()
        ctx.fillStyle = '#fff'
        ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill()
      } else if (land > 0) {
        const a = seg(land, c.order * 0.6, c.order * 0.6 + 0.4)
        ctx.fillStyle = `rgba(${TEAL},${0.32 * a})`
        ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8)
        ctx.strokeStyle = `rgba(${TEAL},${0.6 * a})`
        ctx.lineWidth = 1
        ctx.save()
        ctx.beginPath(); ctx.rect(x + 4, y + 4, cell - 8, cell - 8); ctx.clip()
        for (let k = -cell; k < cell; k += 14) {
          ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + k + cell, y + cell); ctx.stroke()
        }
        ctx.restore()
      }
    })
  }, { progress, loop: true })

  return (
    <section className="scene field" id="field" ref={ref} style={{ height: SCENE_HEIGHT }}>
      <Stage scene={ref}>
        <canvas ref={canvasRef} aria-hidden="true" />
        <motion.div className="fmeta" style={{ y: metaY }}>
          <div className="kicker">Chapter six · The field</div>
          <h3 style={{ marginTop: 10 }}>{field.role}</h3>
          <div>{field.org} · {field.when}</div>
          <motion.div style={{ opacity: legendA, display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><i style={{ width: 12, height: 12, borderRadius: '50%', background: `rgb(${GREEN})` }} />Irrigated fields</span>
            <motion.span style={{ opacity: legendB, display: 'flex', gap: 8, alignItems: 'center' }}><i style={{ width: 12, height: 12, background: `rgb(${TEAL})` }} />Intact land</motion.span>
            <span style={{ opacity: 0.7 }}>Illustration</span>
          </motion.div>
        </motion.div>
        <div className="ftext">
          {field.steps.map((s, i) => (
            <Step key={s.title} progress={progress} range={STEP_RANGES[i]}>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </Step>
          ))}
        </div>
      </Stage>
    </section>
  )
}
