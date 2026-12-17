import { useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent, useInView } from 'framer-motion'
import { useScene, Stage, Kicker, SlideWords, Magnetic, EASE_OUT } from './Motion'
import { scrollToTop } from '../hooks/useSmoothScroll'
import { seg, seeded } from '../lib/scroll'
import { offclock, skills, profile } from '../data'

const OFF_HEIGHT = '300vh'
const CHIP_SEED = 9
const CHIP_COLS_WIDE = 6
const CHIP_COLS_NARROW = 3
const NARROW = 600
const COPY_RESET = 1800
const NEXT_CHAPTER = 'Chapter ten'
const NEXT_TITLE = 'More chapters coming soon'
const NEXT_BODY = 'New projects, new maps, new problems. Check back soon.'
const DOT_COUNT = 3
const DOT_STAGGER = 0.2
const TRAIL_PATH = 'M0 30 C 120 0, 220 60, 340 30 S 560 0, 700 30'

const ToBeContinued = () => (
  <motion.div className="tbc" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
    <svg className="trail" viewBox="0 0 700 60" preserveAspectRatio="none" aria-hidden="true">
      <motion.path d={TRAIL_PATH} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 8" variants={{ hide: { pathLength: 0 }, show: { pathLength: 1 } }} transition={{ duration: 1.6, ease: 'easeInOut' }} />
    </svg>
    <motion.div className="tbc-pin" variants={{ hide: { scale: 0 }, show: { scale: 1 } }} transition={{ type: 'spring', stiffness: 300, damping: 12, delay: 1.4 }}>
      <motion.i animate={{ scale: [1, 2.4], opacity: [0.7, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }} />
    </motion.div>
    <motion.div variants={{ hide: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.3 }}>
      <div className="kicker" style={{ color: '#fff' }}>{NEXT_CHAPTER} · Loading</div>
      <h3>
        {NEXT_TITLE}
        <span className="dots" aria-hidden="true">
          {Array.from({ length: DOT_COUNT }, (_, i) => (
            <motion.b key={i} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * DOT_STAGGER }}>.</motion.b>
          ))}
        </span>
      </h3>
      <p>{NEXT_BODY}</p>
    </motion.div>
  </motion.div>
)


export const OffClock = () => {
  const [ref, progress] = useScene()
  const [n, setN] = useState(0)
  useMotionValueEvent(progress, 'change', p => setN(Math.round(seg(p, 0.05, 0.5) * offclock.stat)))
  const scale = useTransform(progress, [0, 0.5, 1], [0.35, 1, 0.8])
  const rotate = useTransform(progress, [0, 0.5, 1], [-12, 0, 4])
  const statY = useTransform(progress, [0.5, 0.7], ['0vh', '-16vh'])
  const infoOpacity = useTransform(progress, [0.5, 0.6], [0, 1])
  const infoY = useTransform(progress, [0.5, 0.62], [80, 0])
  return (
    <section className="scene offclock" id="offclock" ref={ref} style={{ height: OFF_HEIGHT }}>
      <Stage scene={ref}>
        <div className="pad" style={{ position: 'absolute', top: '9vh', left: 0 }}>
          <div className="kicker" style={{ color: '#121110' }}>Chapter seven · Off the clock</div>
        </div>
        <motion.div className="ostat" style={{ scale, rotate, y: statY }}>{n}{offclock.suffix}</motion.div>
        <motion.div className="oinfo" style={{ opacity: infoOpacity, y: infoY }}>
          <div>
            <h3>{offclock.statText}.</h3>
            <h3 style={{ marginTop: 14, fontSize: 'clamp(22px,2.2vw,30px)' }}>{offclock.role}</h3>
            <div className="when">{offclock.when}</div>
          </div>
          <ul>{offclock.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </motion.div>
      </Stage>
    </section>
  )
}

export const Toolkit = () => {
  const pit = useRef(null)
  const dropped = useInView(pit, { once: true, amount: 0.3 })
  const chips = useMemo(() => {
    const rand = seeded(CHIP_SEED)
    const all = skills.flatMap(g => g.items.map(item => ({ item, color: g.color })))
    const cols = window.innerWidth < NARROW ? CHIP_COLS_NARROW : CHIP_COLS_WIDE
    const rows = Math.ceil(all.length / cols)
    return all.map((c, i) => ({
      ...c,
      left: ((i % cols) / cols) * 80 + rand() * 6 + 2,
      top: (Math.floor(i / cols) / rows) * 88 + rand() * 3 + 2,
      rotate: (rand() - 0.5) * 24,
      delay: rand() * 0.6
    }))
  }, [])
  return (
    <section className="toolkit pad" id="toolkit">
      <Kicker>Chapter eight · Toolkit</Kicker>
      <SlideWords className="huge" text="What I carry." />
      <motion.p className="lead" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 }}>Grab them. Throw them around. They bounce.</motion.p>
      <div className="legend">{skills.map(g => <span key={g.group}><i style={{ background: g.color }} />{g.group}</span>)}</div>
      <div className="pit" ref={pit}>
        {chips.map(c => (
          <motion.div
            key={c.item}
            className="chip"
            data-cursor="Drag"
            style={{ left: `${c.left}%`, top: `${c.top}%`, background: c.color }}
            drag
            dragConstraints={pit}
            dragElastic={0.35}
            dragTransition={{ bounceStiffness: 500, bounceDamping: 12, power: 0.4 }}
            whileDrag={{ scale: 1.2, rotate: 0, zIndex: 5 }}
            whileHover={{ scale: 1.08 }}
            initial={{ y: -700, rotate: 0, opacity: 0 }}
            animate={dropped ? { y: 0, rotate: c.rotate, opacity: 1 } : undefined}
            transition={{ type: 'spring', stiffness: 120, damping: 11, delay: c.delay }}
          >
            {c.item}
          </motion.div>
        ))}
      </div>
    </section>
  )
}

const Row = ({ children, progress, from }) => {
  const x = useTransform(progress, [0, 1], [from, '0%'])
  return <span className="row"><motion.span style={{ x }}>{children}</motion.span></span>
}

export const Contact = () => {
  const ref = useRef(null)
  const [copied, setCopied] = useState('')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied('Copied')
    } catch {
      setCopied('Select the address to copy')
    }
    setTimeout(() => setCopied(''), COPY_RESET)
  }
  return (
    <section className="contact pad" id="contact" ref={ref}>
      <div className="kicker" style={{ color: '#fff' }}>Chapter nine · What's next</div>
      <h2 style={{ marginTop: 20 }}>
        <Row progress={scrollYProgress} from="-60%">Let's build</Row>
        <Row progress={scrollYProgress} from="60%">something.</Row>
      </h2>
      <motion.p initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE_OUT }}>
        The story is still being written. I'm looking for software engineering internships and new grad roles. If you have a map, a dataset or a front end that needs work, send me a note.
      </motion.p>
      <motion.div className="mail" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.15 }}>
        <code>{profile.email}</code>
        <Magnetic as="button" type="button" className="wbtn" onClick={copy} data-cursor="Copy">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={copied || 'idle'} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.2 }}>
              {copied || 'Copy email'}
            </motion.span>
          </AnimatePresence>
        </Magnetic>
      </motion.div>
      <motion.div className="out" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.3 }}>
        <Magnetic className="wbtn ghost" href={`mailto:${profile.email}`}>Email me</Magnetic>
        <Magnetic className="wbtn ghost" href={profile.linkedin}>LinkedIn</Magnetic>
        <Magnetic className="wbtn ghost" href={profile.github}>GitHub</Magnetic>
      </motion.div>
      <ToBeContinued />
      <footer>
        <span>© {profile.year} {profile.name}</span>
        <span>{profile.place} · {profile.coords}</span>
        <motion.button type="button" onClick={scrollToTop} whileHover={{ y: -3 }} whileTap={{ scale: 0.94 }}>Read it again ↑</motion.button>
      </footer>
    </section>
  )
}
