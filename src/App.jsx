import { useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { useSmoothScroll, useMediaQuery } from './hooks/useSmoothScroll'
import { Loader, Backdrop, ScrollProgress, TopBar, Rail, Cursor } from './components/Chrome'
import { Hero } from './components/Hero'
import { Origin } from './components/Origin'
import { Room } from './components/Room'
import { Audit } from './components/Audit'
import { Patterns } from './components/Patterns'
import { Builds } from './components/Builds'
import { Field } from './components/Field'
import { OffClock, Toolkit, Contact } from './components/Finale'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'

export const App = () => {
  const [ready, setReady] = useState(false)
  const fine = useMediaQuery(FINE_POINTER)
  useSmoothScroll(true)
  return (
    <MotionConfig reducedMotion="never">
      {!ready && <Loader onDone={() => setReady(true)} />}
      <Backdrop />
      <ScrollProgress />
      <TopBar ready={ready} />
      <Rail />
      {fine && <Cursor />}
      <main>
        <Hero ready={ready} />
        <Origin />
        <Room />
        <Audit />
        <Patterns />
        <Builds />
        <Field />
        <OffClock />
        <Toolkit />
        <Contact />
      </main>
    </MotionConfig>
  )
}
