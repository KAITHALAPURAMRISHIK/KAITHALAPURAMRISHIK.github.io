import { useEffect, useRef } from 'react'
import { terrain, drawContours } from '../lib/terrain'

const CELL = 9
const TERRAIN_SCALE = 0.0042
const DRIFT_SPEED = 0.00005
const FRAME_GAP = 40
const MAX_DPR = 2
const LEVELS = {
  levelCount: 14,
  minLevel: 0.18,
  levelSpan: 0.64,
  indexEvery: 4,
  thinWidth: 0.9,
  thickWidth: 1.6
}

export const useContourMap = (canvasRef, probeRef, animate) => {
  const clockRef = useRef(0)
  const sizeRef = useRef({ w: 1, h: 1 })

  useEffect(() => {
    const canvas = canvasRef.current
    const probe = probeRef.current
    const ctx = canvas.getContext('2d')
    let cols = 0
    let rows = 0
    let field = new Float32Array(0)
    let last = 0
    let visible = true
    let frame = 0

    const colors = () => ({
      thin: getComputedStyle(probe.children[0]).color,
      thick: getComputedStyle(probe.children[1]).color
    })

    const draw = () => {
      const { w, h } = sizeRef.current
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          field[j * cols + i] = terrain(i * CELL * TERRAIN_SCALE, j * CELL * TERRAIN_SCALE, clockRef.current)
        }
      }
      ctx.clearRect(0, 0, w, h)
      drawContours(ctx, field, cols, rows, CELL, LEVELS, colors())
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      sizeRef.current = { w, h }
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(w / CELL) + 1
      rows = Math.ceil(h / CELL) + 1
      field = new Float32Array(cols * rows)
      draw()
    }

    const loop = now => {
      frame = requestAnimationFrame(loop)
      if (!visible || now - last < FRAME_GAP) return
      clockRef.current += Math.min(now - last, FRAME_GAP * 3) * DRIFT_SPEED
      last = now
      draw()
    }

    const sizeWatch = new ResizeObserver(resize)
    sizeWatch.observe(canvas)
    const viewWatch = new IntersectionObserver(entries => { visible = entries[0].isIntersecting })
    viewWatch.observe(canvas)
    const themeWatch = new MutationObserver(draw)
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')
    scheme.addEventListener('change', draw)
    if (animate) frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      sizeWatch.disconnect()
      viewWatch.disconnect()
      themeWatch.disconnect()
      scheme.removeEventListener('change', draw)
    }
  }, [canvasRef, probeRef, animate])

  return (x, y) => terrain(x * TERRAIN_SCALE, y * TERRAIN_SCALE, clockRef.current)
}
