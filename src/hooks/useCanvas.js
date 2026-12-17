import { useEffect, useRef } from 'react'

const MAX_DPR = 2

export const useCanvas = (canvasRef, render, { progress, loop = false } = {}) => {
  const renderRef = useRef(render)
  renderRef.current = render

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    let frame = 0
    let visible = false

    const paint = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      renderRef.current(ctx, w, h, progress ? progress.get() : 0, performance.now())
    }

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      paint()
    }

    const tick = () => {
      frame = requestAnimationFrame(tick)
      if (visible) paint()
    }

    const sizeWatch = new ResizeObserver(size)
    sizeWatch.observe(canvas)
    const viewWatch = new IntersectionObserver(entries => { visible = entries[0].isIntersecting })
    viewWatch.observe(canvas)
    const unsub = progress && !loop ? progress.on('change', paint) : null
    if (loop) frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      sizeWatch.disconnect()
      viewWatch.disconnect()
      if (unsub) unsub()
    }
  }, [canvasRef, progress, loop])
}
