"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Pause, RotateCcw, Zap, AlertTriangle } from "lucide-react"

export function TrajectoryVisualization() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [currentPhase, setCurrentPhase] = useState("Trans-Lunar Injection")
  const [deltaV, setDeltaV] = useState(3.2)
  const [hazardDetected, setHazardDetected] = useState(false)
  const animationRef = useRef<number>()
  const cleanupRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let time = 0
    cleanupRef.current = false

    const animate = () => {
      if (!isPlaying || cleanupRef.current) return

      // Clear canvas
      ctx.fillStyle = "#0f172a"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw space grid
      ctx.strokeStyle = "rgba(8, 145, 178, 0.1)"
      ctx.lineWidth = 1
      for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath()
        ctx.moveTo(i, 0)
        ctx.lineTo(i, canvas.height)
        ctx.stroke()
      }
      for (let i = 0; i < canvas.height; i += 20) {
        ctx.beginPath()
        ctx.moveTo(0, i)
        ctx.lineTo(canvas.width, i)
        ctx.stroke()
      }

      // Earth is now a CSS globe element layered above the canvas.
      const earthX = 100
      const earthY = canvas.height / 2
      // Moon position still used for path math (rendered as CSS globe overlay)
      const moonX = canvas.width - 120
      const moonY = canvas.height / 2 - 50

      // Moon now a CSS globe overlay

      // Draw trajectory path
      const pathPoints = []
      for (let i = 0; i <= 100; i++) {
        const t = i / 100
        const x = earthX + (moonX - earthX) * t + Math.sin(t * Math.PI * 2) * 50 * (1 - t)
        const y = earthY + (moonY - earthY) * t + Math.cos(t * Math.PI * 3) * 30 * (1 - t)
        pathPoints.push({ x, y })
      }

      // Draw planned trajectory (dotted line)
      ctx.strokeStyle = "rgba(8, 145, 178, 0.5)"
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(pathPoints[0].x, pathPoints[0].y)
      for (let i = 1; i < pathPoints.length; i++) {
        ctx.lineTo(pathPoints[i].x, pathPoints[i].y)
      }
      ctx.stroke()
      ctx.setLineDash([])

      // Draw current trajectory (solid line)
      const currentProgress = (time * 0.01) % 1
      const currentIndex = Math.floor(currentProgress * pathPoints.length)

      ctx.strokeStyle = "#0891b2"
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(pathPoints[0].x, pathPoints[0].y)
      for (let i = 1; i <= currentIndex && i < pathPoints.length; i++) {
        ctx.lineTo(pathPoints[i].x, pathPoints[i].y)
      }
      ctx.stroke()

      // Draw spacecraft
      if (currentIndex < pathPoints.length) {
        const spacecraft = pathPoints[currentIndex]

        // Spacecraft glow
        const spacecraftGradient = ctx.createRadialGradient(
          spacecraft.x,
          spacecraft.y,
          0,
          spacecraft.x,
          spacecraft.y,
          15,
        )
        spacecraftGradient.addColorStop(0, "rgba(139, 92, 246, 0.8)")
        spacecraftGradient.addColorStop(1, "rgba(139, 92, 246, 0)")
        ctx.fillStyle = spacecraftGradient
        ctx.fillRect(spacecraft.x - 15, spacecraft.y - 15, 30, 30)

        // Spacecraft body
        ctx.fillStyle = "#8b5cf6"
        ctx.beginPath()
        ctx.arc(spacecraft.x, spacecraft.y, 6, 0, Math.PI * 2)
        ctx.fill()

        // Spacecraft solar panels
        ctx.fillStyle = "#3b82f6"
        ctx.fillRect(spacecraft.x - 12, spacecraft.y - 2, 8, 4)
        ctx.fillRect(spacecraft.x + 4, spacecraft.y - 2, 8, 4)

        // Engine thrust (if in burn phase)
        if (currentProgress > 0.3 && currentProgress < 0.4) {
          ctx.fillStyle = "#f59e0b"
          ctx.beginPath()
          ctx.arc(spacecraft.x - 10, spacecraft.y, 3, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Draw hazard zone if detected
      if (hazardDetected) {
        const hazardX = canvas.width / 2
        const hazardY = canvas.height / 2 + 100

        ctx.strokeStyle = "#be123c"
        ctx.lineWidth = 2
        ctx.setLineDash([3, 3])
        ctx.beginPath()
        ctx.arc(hazardX, hazardY, 40 + Math.sin(time * 0.1) * 5, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])

        // Hazard warning text
        ctx.fillStyle = "#be123c"
        ctx.font = "12px monospace"
        ctx.fillText("DEBRIS FIELD", hazardX - 35, hazardY - 50)
      }

      time += 1
      if (!cleanupRef.current) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }

    if (isPlaying) {
      animate()
    }

    return () => {
      cleanupRef.current = true
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isPlaying]) // Only depend on isPlaying

  useEffect(() => {
    let isActive = true

    const hazardTimer = setInterval(() => {
      if (!isActive) return

      setHazardDetected(Math.random() > 0.8)
      setDeltaV(3.2 + (Math.random() - 0.5) * 0.5)
    }, 8000) // Increased interval to reduce update frequency

    return () => {
      isActive = false
      clearInterval(hazardTimer)
    }
  }, [])

  return (
    <Card className="glass-border h-full reveal">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary trajectory-glow" />
            Trajectory Visualization
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={hazardDetected ? "destructive" : "outline"} className="text-xs">
              {hazardDetected ? (
                <>
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  HAZARD DETECTED
                </>
              ) : (
                "CLEAR PATH"
              )}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              ΔV: {deltaV.toFixed(1)} km/s
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Canvas for trajectory visualization */}
        <div className="relative conic-border">
          <div className="conic-bg" />
          {/* Real Earth globe */}
          <div className="absolute left-6 top-1/2 -translate-y-1/2 real-earth" />
          {/* Real Moon globe */}
          <div className="absolute right-10 top-1/2 -translate-y-[60%] real-moon" />
          <canvas
            ref={canvasRef}
            width={600}
            height={400}
            className="w-full h-auto border border-primary/20 rounded-lg bg-slate-950"
          />

          {/* Overlay controls */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            <Button size="sm" variant={isPlaying ? "secondary" : "default"} onClick={() => setIsPlaying(!isPlaying)}>
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button size="sm" variant="outline" onClick={() => window.location.reload()}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>

          {/* Mission phase indicator */}
          <div className="absolute top-4 left-4">
            <Badge variant="outline" className="border-primary text-primary">
              {currentPhase}
            </Badge>
          </div>
        </div>

        {/* Trajectory details */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Current Phase</p>
            <p className="font-semibold text-primary">{currentPhase}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Delta-V Required</p>
            <p className="font-semibold">{deltaV.toFixed(1)} km/s</p>
          </div>
          <div>
            <p className="text-muted-foreground">Time to LOI</p>
            <p className="font-semibold">14:23:45</p>
          </div>
          <div>
            <p className="text-muted-foreground">Fuel Remaining</p>
            <p className="font-semibold text-green-500">87.3%</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
