"use client"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calculator, Rocket } from "lucide-react"

interface OrbitalElements {
  semiMajorAxis: number // km
  eccentricity: number
  inclination: number // degrees
  longitudeOfAscendingNode: number // degrees
  argumentOfPeriapsis: number // degrees
  trueAnomaly: number // degrees
}

interface ManeuverPlan {
  id: string
  type: "hohmann" | "bielliptic" | "plane_change" | "rendezvous" | "escape"
  deltaV: number // m/s
  duration: number // seconds
  fuelRequired: number // kg
  burnTime: number // seconds
  efficiency: number
  description: string
}

interface CelestialBody {
  name: string
  mass: number // kg
  radius: number // km
  mu: number // gravitational parameter km³/s²
  color: string
}

export function OrbitalMechanicsCalculator() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [currentOrbit, setCurrentOrbit] = useState<OrbitalElements>({
    semiMajorAxis: 6678, // LEO
    eccentricity: 0.001,
    inclination: 28.5,
    longitudeOfAscendingNode: 0,
    argumentOfPeriapsis: 0,
    trueAnomaly: 0,
  })

  const [targetOrbit, setTargetOrbit] = useState<OrbitalElements>({
    semiMajorAxis: 42164, // GEO
    eccentricity: 0.0,
    inclination: 0,
    longitudeOfAscendingNode: 0,
    argumentOfPeriapsis: 0,
    trueAnomaly: 0,
  })

  const [maneuverPlans, setManeuverPlans] = useState<ManeuverPlan[]>([])
  const [selectedBody, setSelectedBody] = useState<string>("earth")
  const [animationTime, setAnimationTime] = useState(0)

  const celestialBodies: CelestialBody[] = [
    {
      name: "Earth",
      mass: 5.972e24,
      radius: 6371,
      mu: 398600.4418,
      color: "#3b82f6",
    },
    {
      name: "Moon",
      mass: 7.342e22,
      radius: 1737,
      mu: 4902.7779,
      color: "#94a3b8",
    },
    {
      name: "Mars",
      mass: 6.39e23,
      radius: 3390,
      mu: 42828.37,
      color: "#ef4444",
    },
  ]

  const currentBody = celestialBodies.find((b) => b.name.toLowerCase() === selectedBody) || celestialBodies[0]

  // Calculate orbital parameters
  const calculateOrbitalPeriod = (a: number, mu: number): number => {
    return 2 * Math.PI * Math.sqrt((a * a * a) / mu)
  }

  const calculateOrbitalVelocity = (r: number, a: number, mu: number): number => {
    return Math.sqrt(mu * (2 / r - 1 / a))
  }

  const calculateApogeePerigee = (a: number, e: number): { apogee: number; perigee: number } => {
    return {
      apogee: a * (1 + e),
      perigee: a * (1 - e),
    }
  }

  // Calculate maneuver requirements
  const calculateHohmannTransfer = (r1: number, r2: number, mu: number): ManeuverPlan => {
    const a_transfer = (r1 + r2) / 2
    const v1 = Math.sqrt(mu / r1)
    const v2 = Math.sqrt(mu / r2)
    const v_transfer_1 = Math.sqrt(mu * (2 / r1 - 1 / a_transfer))
    const v_transfer_2 = Math.sqrt(mu * (2 / r2 - 1 / a_transfer))

    const deltaV1 = Math.abs(v_transfer_1 - v1)
    const deltaV2 = Math.abs(v2 - v_transfer_2)
    const totalDeltaV = deltaV1 + deltaV2

    const transferTime = Math.PI * Math.sqrt((a_transfer * a_transfer * a_transfer) / mu)

    return {
      id: "hohmann",
      type: "hohmann",
      deltaV: totalDeltaV,
      duration: transferTime,
      fuelRequired: totalDeltaV * 0.3, // Simplified fuel calculation
      burnTime: totalDeltaV / 10, // Simplified burn time
      efficiency: 0.95,
      description: `Hohmann transfer from ${r1.toFixed(0)}km to ${r2.toFixed(0)}km orbit`,
    }
  }

  const calculateBiellipticTransfer = (r1: number, r2: number, rb: number, mu: number): ManeuverPlan => {
    const a1 = (r1 + rb) / 2
    const a2 = (rb + r2) / 2

    const v1 = Math.sqrt(mu / r1)
    const v2 = Math.sqrt(mu / r2)
    const vb = Math.sqrt(mu / rb)

    const v_transfer1_1 = Math.sqrt(mu * (2 / r1 - 1 / a1))
    const v_transfer1_b = Math.sqrt(mu * (2 / rb - 1 / a1))
    const v_transfer2_b = Math.sqrt(mu * (2 / rb - 1 / a2))
    const v_transfer2_2 = Math.sqrt(mu * (2 / r2 - 1 / a2))

    const deltaV1 = Math.abs(v_transfer1_1 - v1)
    const deltaV2 = Math.abs(v_transfer2_b - v_transfer1_b)
    const deltaV3 = Math.abs(v2 - v_transfer2_2)
    const totalDeltaV = deltaV1 + deltaV2 + deltaV3

    const time1 = Math.PI * Math.sqrt((a1 * a1 * a1) / mu)
    const time2 = Math.PI * Math.sqrt((a2 * a2 * a2) / mu)
    const totalTime = time1 + time2

    return {
      id: "bielliptic",
      type: "bielliptic",
      deltaV: totalDeltaV,
      duration: totalTime,
      fuelRequired: totalDeltaV * 0.3,
      burnTime: totalDeltaV / 10,
      efficiency: 0.88,
      description: `Bi-elliptic transfer via ${rb.toFixed(0)}km intermediate orbit`,
    }
  }

  const calculatePlaneChange = (v: number, deltaI: number): ManeuverPlan => {
    const deltaV = 2 * v * Math.sin((Math.abs(deltaI) * Math.PI) / 360)

    return {
      id: "plane_change",
      type: "plane_change",
      deltaV: deltaV,
      duration: 60,
      fuelRequired: deltaV * 0.3,
      burnTime: deltaV / 15,
      efficiency: 0.75,
      description: `Plane change maneuver: ${Math.abs(deltaI).toFixed(1)}° inclination change`,
    }
  }

  // Update maneuver plans when orbits change
  useEffect(() => {
    const plans: ManeuverPlan[] = []

    // Hohmann transfer
    if (Math.abs(currentOrbit.semiMajorAxis - targetOrbit.semiMajorAxis) > 100) {
      plans.push(calculateHohmannTransfer(currentOrbit.semiMajorAxis, targetOrbit.semiMajorAxis, currentBody.mu))

      // Bi-elliptic transfer (if beneficial)
      const rb = Math.max(currentOrbit.semiMajorAxis, targetOrbit.semiMajorAxis) * 2
      const bielliptic = calculateBiellipticTransfer(
        currentOrbit.semiMajorAxis,
        targetOrbit.semiMajorAxis,
        rb,
        currentBody.mu,
      )

      if (bielliptic.deltaV < plans[0].deltaV * 0.95) {
        plans.push(bielliptic)
      }
    }

    // Plane change
    if (Math.abs(currentOrbit.inclination - targetOrbit.inclination) > 0.1) {
      const avgRadius = (currentOrbit.semiMajorAxis + targetOrbit.semiMajorAxis) / 2
      const avgVelocity = calculateOrbitalVelocity(avgRadius, avgRadius, currentBody.mu)
      plans.push(calculatePlaneChange(avgVelocity, targetOrbit.inclination - currentOrbit.inclination))
    }

    setManeuverPlans(plans)
  }, [currentOrbit, targetOrbit, currentBody])

  // Animation loop for orbital visualization
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationFrame: number

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      const scale = 0.01

      // Draw central body
      ctx.beginPath()
      ctx.arc(centerX, centerY, currentBody.radius * scale, 0, 2 * Math.PI)
      ctx.fillStyle = currentBody.color
      ctx.fill()
      ctx.strokeStyle = "#1e293b"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw current orbit
      const currentA = currentOrbit.semiMajorAxis * scale
      const currentB = currentA * Math.sqrt(1 - currentOrbit.eccentricity * currentOrbit.eccentricity)

      ctx.beginPath()
      ctx.ellipse(centerX, centerY, currentA, currentB, 0, 0, 2 * Math.PI)
      ctx.strokeStyle = "#22c55e"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw target orbit
      const targetA = targetOrbit.semiMajorAxis * scale
      const targetB = targetA * Math.sqrt(1 - targetOrbit.eccentricity * targetOrbit.eccentricity)

      ctx.beginPath()
      ctx.ellipse(centerX, centerY, targetA, targetB, 0, 0, 2 * Math.PI)
      ctx.strokeStyle = "#ef4444"
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.stroke()
      ctx.setLineDash([])

      // Draw spacecraft position
      const time = animationTime * 0.001
      const currentAngle = time * 0.5
      const spacecraftX = centerX + currentA * Math.cos(currentAngle)
      const spacecraftY = centerY + currentB * Math.sin(currentAngle)

      ctx.beginPath()
      ctx.arc(spacecraftX, spacecraftY, 4, 0, 2 * Math.PI)
      ctx.fillStyle = "#fbbf24"
      ctx.fill()
      ctx.strokeStyle = "#f59e0b"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw velocity vector
      const velocityScale = 0.1
      const velocityX = -Math.sin(currentAngle) * 30
      const velocityY = Math.cos(currentAngle) * 30

      ctx.beginPath()
      ctx.moveTo(spacecraftX, spacecraftY)
      ctx.lineTo(spacecraftX + velocityX, spacecraftY + velocityY)
      ctx.strokeStyle = "#06b6d4"
      ctx.lineWidth = 3
      ctx.stroke()

      // Arrow head for velocity vector
      const arrowAngle = Math.atan2(velocityY, velocityX)
      ctx.beginPath()
      ctx.moveTo(spacecraftX + velocityX, spacecraftY + velocityY)
      ctx.lineTo(
        spacecraftX + velocityX - 8 * Math.cos(arrowAngle - 0.5),
        spacecraftY + velocityY - 8 * Math.sin(arrowAngle - 0.5),
      )
      ctx.moveTo(spacecraftX + velocityX, spacecraftY + velocityY)
      ctx.lineTo(
        spacecraftX + velocityX - 8 * Math.cos(arrowAngle + 0.5),
        spacecraftY + velocityY - 8 * Math.sin(arrowAngle + 0.5),
      )
      ctx.stroke()

      setAnimationTime((prev) => prev + 16)
      animationFrame = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
      }
    }
  }, [currentOrbit, targetOrbit, currentBody, animationTime])

  const currentPeriod = calculateOrbitalPeriod(currentOrbit.semiMajorAxis, currentBody.mu)
  const targetPeriod = calculateOrbitalPeriod(targetOrbit.semiMajorAxis, currentBody.mu)
  const currentApogeePerigee = calculateApogeePerigee(currentOrbit.semiMajorAxis, currentOrbit.eccentricity)
  const targetApogeePerigee = calculateApogeePerigee(targetOrbit.semiMajorAxis, targetOrbit.eccentricity)

  return (
    <Card className="glass-border h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Calculator className="h-5 w-5 text-blue-400" />
            Advanced Orbital Mechanics
          </CardTitle>
          <Badge variant="outline" className="bg-green-500/80 text-white border-green-400">
            {selectedBody.charAt(0).toUpperCase() + selectedBody.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="visualization" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="visualization">Visualization</TabsTrigger>
            <TabsTrigger value="parameters">Parameters</TabsTrigger>
            <TabsTrigger value="maneuvers">Maneuvers</TabsTrigger>
          </TabsList>

          <TabsContent value="visualization" className="space-y-4">
            {/* Orbital Visualization */}
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={400}
                height={300}
                className="w-full h-72 bg-slate-900/50 rounded-lg border border-slate-700"
              />

              {/* Legend */}
              <div className="absolute top-2 right-2 bg-slate-800/90 p-2 rounded text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 bg-green-400"></div>
                  <span className="text-slate-300">Current Orbit</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 bg-red-400 border-dashed"></div>
                  <span className="text-slate-300">Target Orbit</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 bg-cyan-400"></div>
                  <span className="text-slate-300">Velocity Vector</span>
                </div>
              </div>
            </div>

            {/* Orbital Parameters Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-green-400">Current Orbit</h3>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Period:</span>
                    <span className="text-slate-200">{(currentPeriod / 3600).toFixed(2)} hrs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Apogee:</span>
                    <span className="text-slate-200">
                      {(currentApogeePerigee.apogee - currentBody.radius).toFixed(0)} km
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Perigee:</span>
                    <span className="text-slate-200">
                      {(currentApogeePerigee.perigee - currentBody.radius).toFixed(0)} km
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Inclination:</span>
                    <span className="text-slate-200">{currentOrbit.inclination.toFixed(1)}°</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-red-400">Target Orbit</h3>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Period:</span>
                    <span className="text-slate-200">{(targetPeriod / 3600).toFixed(2)} hrs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Apogee:</span>
                    <span className="text-slate-200">
                      {(targetApogeePerigee.apogee - currentBody.radius).toFixed(0)} km
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Perigee:</span>
                    <span className="text-slate-200">
                      {(targetApogeePerigee.perigee - currentBody.radius).toFixed(0)} km
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Inclination:</span>
                    <span className="text-slate-200">{targetOrbit.inclination.toFixed(1)}°</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="parameters" className="space-y-4">
            {/* Celestial Body Selection */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200">Celestial Body</h3>
              <div className="flex gap-2">
                {celestialBodies.map((body) => (
                  <Button
                    key={body.name}
                    variant={selectedBody === body.name.toLowerCase() ? "default" : "outline"}
                    onClick={() => setSelectedBody(body.name.toLowerCase())}
                    className="text-xs"
                  >
                    {body.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Current Orbit Parameters */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-green-400">Current Orbit Parameters</h3>

              <div className="space-y-2">
                <label className="text-xs text-slate-300">
                  Semi-major Axis: {currentOrbit.semiMajorAxis.toFixed(0)} km
                </label>
                <Slider
                  value={[currentOrbit.semiMajorAxis]}
                  onValueChange={([value]) => setCurrentOrbit((prev) => ({ ...prev, semiMajorAxis: value }))}
                  max={100000}
                  min={currentBody.radius + 200}
                  step={100}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-300">Eccentricity: {currentOrbit.eccentricity.toFixed(3)}</label>
                <Slider
                  value={[currentOrbit.eccentricity]}
                  onValueChange={([value]) => setCurrentOrbit((prev) => ({ ...prev, eccentricity: value }))}
                  max={0.9}
                  min={0}
                  step={0.001}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-300">Inclination: {currentOrbit.inclination.toFixed(1)}°</label>
                <Slider
                  value={[currentOrbit.inclination]}
                  onValueChange={([value]) => setCurrentOrbit((prev) => ({ ...prev, inclination: value }))}
                  max={180}
                  min={0}
                  step={0.1}
                  className="w-full"
                />
              </div>
            </div>

            {/* Target Orbit Parameters */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-red-400">Target Orbit Parameters</h3>

              <div className="space-y-2">
                <label className="text-xs text-slate-300">
                  Semi-major Axis: {targetOrbit.semiMajorAxis.toFixed(0)} km
                </label>
                <Slider
                  value={[targetOrbit.semiMajorAxis]}
                  onValueChange={([value]) => setTargetOrbit((prev) => ({ ...prev, semiMajorAxis: value }))}
                  max={100000}
                  min={currentBody.radius + 200}
                  step={100}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-300">Eccentricity: {targetOrbit.eccentricity.toFixed(3)}</label>
                <Slider
                  value={[targetOrbit.eccentricity]}
                  onValueChange={([value]) => setTargetOrbit((prev) => ({ ...prev, eccentricity: value }))}
                  max={0.9}
                  min={0}
                  step={0.001}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-300">Inclination: {targetOrbit.inclination.toFixed(1)}°</label>
                <Slider
                  value={[targetOrbit.inclination]}
                  onValueChange={([value]) => setTargetOrbit((prev) => ({ ...prev, inclination: value }))}
                  max={180}
                  min={0}
                  step={0.1}
                  className="w-full"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="maneuvers" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Rocket className="h-4 w-4" />
                Calculated Maneuvers
              </h3>

              {maneuverPlans.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-sm">No maneuvers required - orbits are similar</div>
              ) : (
                <div className="space-y-2">
                  {maneuverPlans.map((plan) => (
                    <div key={plan.id} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-200">{plan.description}</span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            plan.type === "hohmann"
                              ? "bg-green-500/20 text-green-300 border-green-400/30"
                              : plan.type === "bielliptic"
                                ? "bg-blue-500/20 text-blue-300 border-blue-400/30"
                                : plan.type === "plane_change"
                                  ? "bg-purple-500/20 text-purple-300 border-purple-400/30"
                                  : "bg-yellow-500/20 text-yellow-300 border-yellow-400/30"
                          }`}
                        >
                          {plan.type.replace("_", " ").toUpperCase()}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <div className="text-slate-400">Total ΔV</div>
                          <div className="font-mono text-red-400">{plan.deltaV.toFixed(1)} m/s</div>
                        </div>
                        <div>
                          <div className="text-slate-400">Duration</div>
                          <div className="font-mono text-blue-400">
                            {plan.duration > 3600
                              ? `${(plan.duration / 3600).toFixed(1)} hrs`
                              : `${(plan.duration / 60).toFixed(1)} min`}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400">Fuel Required</div>
                          <div className="font-mono text-yellow-400">{plan.fuelRequired.toFixed(1)} kg</div>
                        </div>
                        <div>
                          <div className="text-slate-400">Efficiency</div>
                          <div className="font-mono text-green-400">{(plan.efficiency * 100).toFixed(1)}%</div>
                        </div>
                      </div>

                      <div className="mt-2">
                        <div className="text-xs text-slate-400 mb-1">Burn Time: {plan.burnTime.toFixed(1)}s</div>
                        <div className="w-full bg-slate-700 rounded-full h-1">
                          <div
                            className="bg-blue-400 h-1 rounded-full"
                            style={{ width: `${Math.min(100, plan.efficiency * 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Total Mission Summary */}
            {maneuverPlans.length > 0 && (
              <div className="p-3 bg-blue-500/10 border border-blue-400/30 rounded-lg">
                <h4 className="text-sm font-semibold text-blue-300 mb-2">Mission Summary</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="text-slate-400">Total ΔV Budget</div>
                    <div className="font-mono text-red-400">
                      {maneuverPlans.reduce((sum, plan) => sum + plan.deltaV, 0).toFixed(1)} m/s
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Total Fuel</div>
                    <div className="font-mono text-yellow-400">
                      {maneuverPlans.reduce((sum, plan) => sum + plan.fuelRequired, 0).toFixed(1)} kg
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Mission Duration</div>
                    <div className="font-mono text-blue-400">
                      {(maneuverPlans.reduce((sum, plan) => sum + plan.duration, 0) / 3600).toFixed(1)} hrs
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Overall Efficiency</div>
                    <div className="font-mono text-green-400">
                      {(
                        (maneuverPlans.reduce((sum, plan) => sum + plan.efficiency, 0) / maneuverPlans.length) *
                        100
                      ).toFixed(1)}
                      %
                    </div>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
