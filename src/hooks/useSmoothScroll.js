import { useEffect, useState } from 'react'
import Lenis from 'lenis'

const LERP = 0.07
const WHEEL_MULTIPLIER = 0.9
const ANCHOR_OFFSET = -72
const TOP_ID = '#top'

let activeLenis = null

export const scrollToTop = () => {
  if (activeLenis) activeLenis.scrollTo(0)
  else window.scrollTo(0, 0)
}

export const useSmoothScroll = enabled => {
  useEffect(() => {
    const lenis = enabled ? new Lenis({ lerp: LERP, smoothWheel: true, wheelMultiplier: WHEEL_MULTIPLIER }) : null
    activeLenis = lenis
    let frame = 0
    const raf = time => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    if (lenis) frame = requestAnimationFrame(raf)

    const onClick = e => {
      const link = e.target.closest('a[href^="#"]')
      if (!link) return
      const id = link.getAttribute('href')
      if (id === TOP_ID) {
        e.preventDefault()
        scrollToTop()
        return
      }
      const target = document.querySelector(id)
      if (!target) return
      e.preventDefault()
      if (lenis) lenis.scrollTo(target, { offset: ANCHOR_OFFSET })
      else target.scrollIntoView()
    }
    document.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('click', onClick)
      if (lenis) lenis.destroy()
      activeLenis = null
    }
  }, [enabled])
}

export const useMediaQuery = query => {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}
