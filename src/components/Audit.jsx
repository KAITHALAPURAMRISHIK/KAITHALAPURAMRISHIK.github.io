import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Kicker, SlideWords, EASE_OUT } from './Motion'
import { audit } from '../data'

const CARD_TOP_VH = 12
const CARD_STEP_PX = 26
const SHRINK = 0.05
const CARD_THEMES = [
  { bg: '#121110', fg: '#f2efe6', accent: '#ff5a36' },
  { bg: '#3b82f6', fg: '#ffffff', accent: '#0b1220' },
  { bg: '#ff5a36', fg: '#121110', accent: '#ffffff' },
  { bg: '#173328', fg: '#e8f2ec', accent: '#4ade80' },
  { bg: '#0b1220', fg: '#e6edf7', accent: '#ff8a5c' }
]

const Card = ({ card, i, total, progress }) => {
  const theme = CARD_THEMES[i % CARD_THEMES.length]
  const scale = useTransform(progress, [i / total, 1], [1, 1 - (total - i) * SHRINK])
  const rotate = useTransform(progress, [i / total, 1], [0, (i % 2 ? 1 : -1) * (total - i) * 0.6])
  return (
    <motion.article className="scard" style={{ top: `calc(${CARD_TOP_VH}vh + ${i * CARD_STEP_PX}px)`, background: theme.bg, color: theme.fg, scale, rotate }}>
      <motion.div className="num" style={{ color: theme.accent }} initial={{ y: 120, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 1, ease: EASE_OUT }}>
        {card.big}
      </motion.div>
      <motion.div initial={{ x: 60, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.15 }}>
        <h3>{card.title}</h3>
        <p>{card.body}</p>
      </motion.div>
    </motion.article>
  )
}

export const Audit = () => {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <section className="audit pad" id="curriculum">
      <div className="audithead">
        <Kicker>Chapter three · The audit</Kicker>
        <SlideWords className="huge" text="Then I read a whole curriculum." />
        <motion.p initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 }}>{audit.intro}</motion.p>
      </div>
      <div className="stackwrap" ref={ref}>
        {audit.cards.map((c, i) => <Card key={c.title} card={c} i={i} total={audit.cards.length} progress={scrollYProgress} />)}
      </div>
    </section>
  )
}
