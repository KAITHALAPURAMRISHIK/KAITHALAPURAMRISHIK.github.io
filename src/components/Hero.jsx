import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useTransform } from 'framer-motion'
import { useContourMap } from '../hooks/useContourMap'
import { useScene, Stage, EASE_OUT } from './Motion'
import { seeded } from '../lib/scroll'
import { profile, heroRoles } from '../data'

const SCENE_HEIGHT = '220vh'
const LAT_TOP = 42.752
const LAT_SPAN = 0.03
const LON_LEFT = -84.515
const LON_SPAN = 0.06
const ELEV_BASE = 238
const ELEV_RANGE = 46
const COORD_DIGITS = 4
const MAX_PINS = 6
const ROLE_INTERVAL = 2200
const LETTER_STAGGER = 0.04
const SCATTER_X = 900
const SCATTER_Y = 700
const SCATTER_ROT = 140
const LETTER_SEED = 42

const fmt = (x, y, w, h) => {
  const lat = LAT_TOP - (y / h) * LAT_SPAN
  const lon = LON_LEFT + (x / w) * LON_SPAN
  return `${lat.toFixed(COORD_DIGITS)}° N, ${Math.abs(lon).toFixed(COORD_DIGITS)}° W`
}

const RoleRoller = ({ ready }) => {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!ready) return
    const id = setInterval(() => setI(v => (v + 1) % heroRoles.length), ROLE_INTERVAL)
    return () => clearInterval(id)
  }, [ready])
  return (
    <span className="roller">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={heroRoles[i]} initial={{ y: '100%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }}>
          {heroRoles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

const Letter = ({ ch, progress, scatter, index, ready }) => {
  const x = useTransform(progress, [0.05, 0.75], [0, scatter.x])
  const y = useTransform(progress, [0.05, 0.75], [0, scatter.y])
  const rotate = useTransform(progress, [0.05, 0.75], [0, scatter.r])
  const opacity = useTransform(progress, [0.45, 0.8], [1, 0])
  return (
    <motion.span className="ch" style={{ x, y, rotate, opacity }}>
      <motion.span
        style={{ display: 'inline-block' }}
        initial={{ y: '120%', rotateX: -80, opacity: 0 }}
        animate={ready ? { y: '0%', rotateX: 0, opacity: 1 } : undefined}
        transition={{ duration: 1, ease: EASE_OUT, delay: index * LETTER_STAGGER }}
      >
        {ch}
      </motion.span>
    </motion.span>
  )
}

export const Hero = ({ ready }) => {
  const [sceneRef, progress] = useScene()
  const canvasRef = useRef(null)
  const probeRef = useRef(null)
  const elevation = useContourMap(canvasRef, probeRef, true)
  const [readout, setReadout] = useState({ coords: profile.coords, elev: ELEV_BASE + ELEV_RANGE / 2 })
  const [pins, setPins] = useState([])
  const pinId = useRef(0)

  const rows = [profile.firstName, profile.lastName]
  const scatter = useMemo(() => {
    const rand = seeded(LETTER_SEED)
    return rows.join('').split('').map(() => ({ x: (rand() - 0.5) * SCATTER_X * 2, y: -rand() * SCATTER_Y, r: (rand() - 0.5) * SCATTER_ROT * 2 }))
  }, [])

  const mapScale = useTransform(progress, [0, 1], [1, 2.2])
  const mapRotate = useTransform(progress, [0, 1], [0, 12])
  const textOpacity = useTransform(progress, [0.2, 0.5], [1, 0])
  const fadeOpacity = useTransform(progress, [0.3, 0.8], [1, 0])
  const textY = useTransform(progress, [0, 0.5], [0, -80])

  const point = e => {
    const r = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }
  }
  const onMove = e => {
    const { x, y, w, h } = point(e)
    setReadout({ coords: fmt(x, y, w, h), elev: Math.round(ELEV_BASE + elevation(x, y) * ELEV_RANGE) })
  }
  const onDrop = e => {
    const { x, y } = point(e)
    pinId.current += 1
    const pin = { id: pinId.current, x, y, elev: Math.round(ELEV_BASE + elevation(x, y) * ELEV_RANGE) }
    setPins(p => [...p, pin].slice(-MAX_PINS))
  }

  let n = 0
  return (
    <section className="scene hero" id="prologue" ref={sceneRef} style={{ height: SCENE_HEIGHT }}>
      <Stage scene={sceneRef} onPointerMove={onMove}>
        <motion.div className="mapwrap" style={{ scale: mapScale, rotate: mapRotate }}>
          <canvas ref={canvasRef} onClick={onDrop} data-cursor="Drop pin" aria-label="Animated topographic contour map. Click to drop a pin." />
        </motion.div>
        <motion.div className="fade" style={{ opacity: fadeOpacity }} />
        <span ref={probeRef} style={{ position: 'absolute', visibility: 'hidden' }}>
          <i style={{ color: 'rgba(146,100,52,.32)' }} />
          <i style={{ color: 'rgba(146,100,52,.7)' }} />
        </span>

        <div className="htext pad">
          <motion.div style={{ opacity: textOpacity }}>
            <motion.div className="place" initial={{ opacity: 0, x: -30 }} animate={ready ? { opacity: 1, x: 0 } : undefined} transition={{ duration: 0.8, ease: EASE_OUT }}>
              <span className="beacon"><motion.i animate={{ scale: [1, 2.6], opacity: [0.8, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }} /></span>
              {profile.place} · {profile.coords}
            </motion.div>
          </motion.div>
          <h1 aria-label={profile.name}>
            {rows.map(r => (
              <span className="row" key={r} aria-hidden="true" style={{ perspective: 600 }}>
                {r.split('').map((ch, i) => {
                  const k = n++
                  return <Letter key={i} ch={ch} index={k} progress={progress} scatter={scatter[k]} ready={ready} />
                })}
              </span>
            ))}
          </h1>
          <motion.div style={{ opacity: textOpacity, y: textY }}>
            <motion.p className="tagline" initial={{ opacity: 0, y: 30 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.7 }}>
              CS Engineering student at Michigan State. I build <RoleRoller ready={ready} />
            </motion.p>
          </motion.div>
        </div>

        <AnimatePresence>
          {pins.map(p => (
            <motion.div key={`r${p.id}`} className="ripple" style={{ left: p.x, top: p.y }} initial={{ scale: 0.5, opacity: 1 }} animate={{ scale: 6, opacity: 0 }} transition={{ duration: 1.1, ease: 'easeOut' }} />
          ))}
          {pins.map(p => (
            <motion.div key={p.id} className="pin" style={{ left: p.x, top: p.y }} initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 16 }}>
              <span>Pin {p.id} · {p.elev} m</span>
            </motion.div>
          ))}
        </AnimatePresence>

        <motion.div className="hud" style={{ opacity: textOpacity }}>
          <strong>{readout.coords}</strong> · elev {readout.elev} m<br />Click anywhere on the map to drop a pin.
        </motion.div>
        <motion.div className="cue" style={{ opacity: textOpacity }} aria-hidden="true">
          Scroll to start the story
          <div><motion.b animate={{ y: ['-100%', '250%'] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }} /></div>
        </motion.div>
      </Stage>
    </section>
  )
}
