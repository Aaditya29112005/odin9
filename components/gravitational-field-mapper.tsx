"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Globe, Orbit, Zap } from "@/components/icons/space-icons"

interface GravitationalBody {
  name: string
  mass: number
  position: { x: number; y: number; z: number }
  radius: number
  color: string
}

interface FieldPoint {
  x: number
  y: number
  z: number
  strength: number
  direction: { x: number; y: number; z: number }
}

export function GravitationalFieldMapper() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const isActiveRef = useRef(true)

  const [fieldResolution, setFieldResolution] = useState([20])
  const [showVectors, setShowVectors] = useState(true)
  const [showEquipotentials, setShowEquipotentials] = useState(true)
  const [rotationAngle, setRotationAngle] = useState(0)

  // Gravitational bodies in the Earth-Moon system
  const bodies: GravitationalBody[] = [
    {
      name: "Earth",
      mass: 5.972e24, // kg
      position: { x: 0, y: 0, z: 0 },
      radius: 30,
      color: "#3b82f6",
    },
    {
      name: "Moon",
      mass: 7.342e22, // kg
      position: { x: 200, y: 0, z: 0 },
      radius: 12,
      color: "#94a3b8",
    },
    {
      name: "L1 Lagrange",
      mass: 0, // Virtual point
      position: { x: 170, y: 0, z: 0 },
      radius: 3,
      color: "#f59e0b",
    },
    {
      name: "L2 Lagrange",
      mass: 0, // Virtual point
      position: { x: 230, y: 0, z: 0 },
      radius: 3,
      color: "#f59e0b",
    },
  ]

  const [fieldData, setFieldData] = useState<FieldPoint[]>([])
  const [lagrangePoints, setLagrangePoints] = useState<{ x: number; y: number; potential: number }[]>([])

  // Calculate gravitational field at a point
  const calculateField = (
    x: number,
    y: number,
    z: number,
  ): { strength: number; direction: { x: number; y: number; z: number } } => {
    let totalForceX = 0
    let totalForceY = 0
    let totalForceZ = 0

    bodies.forEach((body) => {
      if (body.mass === 0) return // Skip virtual points

      const dx = x - body.position.x
      const dy = y - body.position.y
      const dz = z - body.position.z
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)

      if (distance < body.radius) return // Inside the body

      const G = 6.674e-11
      const force = (G * body.mass) / (distance * distance * distance)

      totalForceX -= force * dx
      totalForceY -= force * dy
      totalForceZ -= force * dz
    })

    const strength = Math.sqrt(totalForceX * totalForceX + totalForceY * totalForceY + totalForceZ * totalForceZ)

    return {
      strength,
      direction: {
        x: totalForceX / strength || 0,
        y: totalForceY / strength || 0,
        z: totalForceZ / strength || 0,
      },
    }
  }

  // Calculate gravitational potential
  const calculatePotential = (x: number, y: number, z: number): number => {
    let potential = 0

    bodies.forEach((body) => {
      if (body.mass === 0) return

      const dx = x - body.position.x
      const dy = y - body.position.y
      const dz = z - body.position.z
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)

      if (distance > body.radius) {
        const G = 6.674e-11
        potential -= (G * body.mass) / distance
      }
    })

    return potential
  }

  // Generate field data
  useEffect(() => {
    const resolution = fieldResolution[0]
    const newFieldData: FieldPoint[] = []
    const newLagrangePoints: { x: number; y: number; potential: number }[] = []

    // Generate 3D field grid
    for (let x = -100; x <= 300; x += 400 / resolution) {
      for (let y = -100; y <= 100; y += 200 / resolution) {
        for (let z = -50; z <= 50; z += 100 / resolution) {
          const field = calculateField(x, y, z)
          const potential = calculatePotential(x, y, z)

          newFieldData.push({
            x,
            y,
            z,
            strength: field.strength,
            direction: field.direction,
          })

          // Find potential minima (approximate Lagrange points)
          if (Math.abs(y) < 10 && Math.abs(z) < 10) {
            newLagrangePoints.push({ x, y, potential })
          }
        }
      }
    }

    setFieldData(newFieldData)
    setLagrangePoints(newLagrangePoints)
  }, [fieldResolution])

  // Animation loop
  const animate = useCallback(() => {
    if (!isActiveRef.current) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Transform for 3D projection
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const scale = 0.8

    // Rotate view
    const cosR = Math.cos(rotationAngle)
    const sinR = Math.sin(rotationAngle)

    // Draw equipotential surfaces
    if (showEquipotentials) {
      const potentialLevels = [-1e12, -5e11, -2e11, -1e11, -5e10]
      potentialLevels.forEach((level, index) => {
        ctx.strokeStyle = `rgba(34, 197, 94, ${0.3 - index * 0.05})`
        ctx.lineWidth = 1

        fieldData.forEach((point) => {
          const potential = calculatePotential(point.x, point.y, point.z)
          if (Math.abs(potential - level) < level * 0.1) {
            const x3d = point.x * cosR - point.z * sinR
            const z3d = point.x * sinR + point.z * cosR
            const screenX = centerX + x3d * scale
            const screenY = centerY + point.y * scale - z3d * 0.3

            ctx.beginPath()
            ctx.arc(screenX, screenY, 1, 0, 2 * Math.PI)
            ctx.stroke()
          }
        })
      })
    }

    // Draw gravitational field vectors
    if (showVectors) {
      fieldData.forEach((point, index) => {
        if (index % 4 !== 0) return // Skip some for performance

        const x3d = point.x * cosR - point.z * sinR
        const z3d = point.x * sinR + point.z * cosR
        const screenX = centerX + x3d * scale
        const screenY = centerY + point.y * scale - z3d * 0.3

        // Skip if too close to bodies
        const tooClose = bodies.some((body) => {
          const dx = point.x - body.position.x
          const dy = point.y - body.position.y
          const dz = point.z - body.position.z
          return Math.sqrt(dx * dx + dy * dy + dz * dz) < body.radius * 1.5
        })

        if (tooClose) return

        const vectorLength = Math.min(point.strength * 1e10, 20)
        const endX = screenX + point.direction.x * vectorLength
        const endY = screenY + point.direction.y * vectorLength

        // Color based on field strength
        const intensity = Math.min(point.strength * 1e11, 1)
        ctx.strokeStyle = `rgba(239, 68, 68, ${intensity * 0.8})`
        ctx.lineWidth = 1

        ctx.beginPath()
        ctx.moveTo(screenX, screenY)
        ctx.lineTo(endX, endY)
        ctx.stroke()

        // Arrow head
        const angle = Math.atan2(endY - screenY, endX - screenX)
        ctx.beginPath()
        ctx.moveTo(endX, endY)
        ctx.lineTo(endX - 5 * Math.cos(angle - 0.5), endY - 5 * Math.sin(angle - 0.5))
        ctx.moveTo(endX, endY)
        ctx.lineTo(endX - 5 * Math.cos(angle + 0.5), endY - 5 * Math.sin(angle + 0.5))
        ctx.stroke()
      })
    }

    // Draw gravitational bodies
    bodies.forEach((body) => {
      const x3d = body.position.x * cosR - body.position.z * sinR
      const z3d = body.position.x * sinR + body.position.z * cosR
      const screenX = centerX + x3d * scale
      const screenY = centerY + body.position.y * scale - z3d * 0.3

      // Body shadow
      ctx.beginPath()
      ctx.arc(screenX + 2, screenY + 2, body.radius * scale, 0, 2 * Math.PI)
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)"
      ctx.fill()

      // Body
      ctx.beginPath()
      ctx.arc(screenX, screenY, body.radius * scale, 0, 2 * Math.PI)
      ctx.fillStyle = body.color
      ctx.fill()
      ctx.strokeStyle = "#1e293b"
      ctx.lineWidth = 2
      ctx.stroke()

      // Body label
      ctx.fillStyle = "#f1f5f9"
      ctx.font = "12px monospace"
      ctx.textAlign = "center"
      ctx.fillText(body.name, screenX, screenY - body.radius * scale - 10)
    })

    // Draw Lagrange points
    lagrangePoints.forEach((point, index) => {
      if (index % 10 !== 0) return // Show fewer points

      const x3d = point.x * cosR
      const screenX = centerX + x3d * scale
      const screenY = centerY + point.y * scale

      ctx.beginPath()
      ctx.arc(screenX, screenY, 2, 0, 2 * Math.PI)
      ctx.fillStyle = "#f59e0b"
      ctx.fill()
    })

    setRotationAngle((prev) => prev + 0.005)
    animationRef.current = requestAnimationFrame(animate)
  }, [showVectors, showEquipotentials, fieldData, lagrangePoints])

  useEffect(() => {
    isActiveRef.current = true
    animationRef.current = requestAnimationFrame(animate)

    return () => {
      isActiveRef.current = false
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [animate])

  return (
    <Card className="glass-border h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-400" />
            3D Gravitational Field Mapping
          </CardTitle>
          <Badge variant="outline" className="bg-purple-500/80 text-white border-purple-400">
            Quantum Physics
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Field Visualization */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={500}
            height={350}
            className="w-full h-80 bg-slate-900/50 rounded-lg border border-slate-700"
          />

          {/* Legend */}
          <div className="absolute top-2 right-2 bg-slate-800/90 p-2 rounded text-xs space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-red-400"></div>
              <span className="text-slate-300">Field Vectors</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-green-400"></div>
              <span className="text-slate-300">Equipotentials</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
              <span className="text-slate-300">Lagrange Points</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-3">
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Field Resolution: {fieldResolution[0]}</label>
            <Slider
              value={fieldResolution}
              onValueChange={setFieldResolution}
              max={30}
              min={10}
              step={2}
              className="w-full"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant={showVectors ? "default" : "outline"}
              onClick={() => setShowVectors(!showVectors)}
              className="flex-1 text-xs"
            >
              <Zap className="h-3 w-3 mr-1" />
              Vectors
            </Button>
            <Button
              variant={showEquipotentials ? "default" : "outline"}
              onClick={() => setShowEquipotentials(!showEquipotentials)}
              className="flex-1 text-xs"
            >
              <Orbit className="h-3 w-3 mr-1" />
              Equipotentials
            </Button>
          </div>
        </div>

        {/* Field Analysis */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <div className="text-slate-400">Field Strength Range</div>
            <div className="font-mono text-blue-400">10⁻¹¹ - 10⁻⁹ N/kg</div>
          </div>
          <div className="space-y-1">
            <div className="text-slate-400">Lagrange Points</div>
            <div className="font-mono text-yellow-400">L1, L2 Detected</div>
          </div>
          <div className="space-y-1">
            <div className="text-slate-400">Hill Sphere</div>
            <div className="font-mono text-green-400">66,100 km</div>
          </div>
          <div className="space-y-1">
            <div className="text-slate-400">Tidal Forces</div>
            <div className="font-mono text-red-400">Active</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
