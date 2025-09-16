"use client"

import { useEffect, useRef } from "react"

export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const pointsRef = useRef<Array<{ x: number; y: number; life: number }>>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener("resize", resize)

    const onMove = (e: MouseEvent) => {
      pointsRef.current.push({ x: e.clientX, y: e.clientY, life: 1 })
    }
    window.addEventListener("mousemove", onMove)

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let i = pointsRef.current.length - 1; i >= 0; i--) {
        const p = pointsRef.current[i]
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 40)
        grd.addColorStop(0, "rgba(34,211,238,0.45)")
        grd.addColorStop(0.6, "rgba(217,70,239,0.25)")
        grd.addColorStop(1, "rgba(0,0,0,0)")
        ctx.fillStyle = grd
        ctx.beginPath()
        ctx.arc(p.x, p.y, 40, 0, Math.PI * 2)
        ctx.fill()
        p.life -= 0.02
        if (p.life <= 0) pointsRef.current.splice(i, 1)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    tick()

    return () => {
      window.removeEventListener("resize", resize)
      window.removeEventListener("mousemove", onMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 -z-5" />
}


