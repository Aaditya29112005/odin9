"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BrainIcon, ZapIcon, ActivityIcon, TargetIcon } from "@/components/icons/space-icons"

interface NeuralNode {
  id: string
  x: number
  y: number
  activation: number
  layer: number
  type: "input" | "hidden" | "output"
  label?: string
}

interface NeuralConnection {
  from: string
  to: string
  weight: number
  active: boolean
}

export function AINetworkVisualization() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentDecision, setCurrentDecision] = useState("")
  const [networkMetrics, setNetworkMetrics] = useState({
    accuracy: 98.7,
    confidence: 94.2,
    processingSpeed: 1247,
    learningRate: 0.001,
  })

  const nodes: NeuralNode[] = [
    // Input layer - sensor data
    { id: "i1", x: 50, y: 80, activation: 0.8, layer: 0, type: "input", label: "Position" },
    { id: "i2", x: 50, y: 140, activation: 0.6, layer: 0, type: "input", label: "Velocity" },
    { id: "i3", x: 50, y: 200, activation: 0.9, layer: 0, type: "input", label: "Fuel" },
    { id: "i4", x: 50, y: 260, activation: 0.4, layer: 0, type: "input", label: "Weather" },
    { id: "i5", x: 50, y: 320, activation: 0.7, layer: 0, type: "input", label: "Hazards" },

    // Hidden layers - processing
    { id: "h1", x: 150, y: 100, activation: 0.75, layer: 1, type: "hidden" },
    { id: "h2", x: 150, y: 160, activation: 0.82, layer: 1, type: "hidden" },
    { id: "h3", x: 150, y: 220, activation: 0.65, layer: 1, type: "hidden" },
    { id: "h4", x: 150, y: 280, activation: 0.91, layer: 1, type: "hidden" },

    { id: "h5", x: 250, y: 120, activation: 0.88, layer: 2, type: "hidden" },
    { id: "h6", x: 250, y: 180, activation: 0.73, layer: 2, type: "hidden" },
    { id: "h7", x: 250, y: 240, activation: 0.69, layer: 2, type: "hidden" },

    // Output layer - decisions
    { id: "o1", x: 350, y: 120, activation: 0.92, layer: 3, type: "output", label: "Trajectory" },
    { id: "o2", x: 350, y: 180, activation: 0.15, layer: 3, type: "output", label: "Maneuver" },
    { id: "o3", x: 350, y: 240, activation: 0.78, layer: 3, type: "output", label: "Alert" },
  ]

  const connections: NeuralConnection[] = [
    // Input to first hidden layer
    { from: "i1", to: "h1", weight: 0.8, active: true },
    { from: "i1", to: "h2", weight: 0.6, active: true },
    { from: "i2", to: "h2", weight: 0.9, active: true },
    { from: "i2", to: "h3", weight: 0.7, active: true },
    { from: "i3", to: "h3", weight: 0.85, active: true },
    { from: "i3", to: "h4", weight: 0.4, active: false },
    { from: "i4", to: "h1", weight: 0.3, active: false },
    { from: "i4", to: "h4", weight: 0.95, active: true },
    { from: "i5", to: "h2", weight: 0.7, active: true },
    { from: "i5", to: "h4", weight: 0.8, active: true },

    // First to second hidden layer
    { from: "h1", to: "h5", weight: 0.9, active: true },
    { from: "h1", to: "h6", weight: 0.6, active: true },
    { from: "h2", to: "h5", weight: 0.8, active: true },
    { from: "h2", to: "h7", weight: 0.7, active: true },
    { from: "h3", to: "h6", weight: 0.85, active: true },
    { from: "h3", to: "h7", weight: 0.9, active: true },
    { from: "h4", to: "h6", weight: 0.4, active: false },
    { from: "h4", to: "h7", weight: 0.95, active: true },

    // Second hidden to output
    { from: "h5", to: "o1", weight: 0.92, active: true },
    { from: "h5", to: "o2", weight: 0.2, active: false },
    { from: "h6", to: "o1", weight: 0.7, active: true },
    { from: "h6", to: "o3", weight: 0.8, active: true },
    { from: "h7", to: "o2", weight: 0.1, active: false },
    { from: "h7", to: "o3", weight: 0.9, active: true },
  ]

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw connections
      connections.forEach((conn) => {
        const fromNode = nodes.find((n) => n.id === conn.from)
        const toNode = nodes.find((n) => n.id === conn.to)

        if (fromNode && toNode) {
          ctx.beginPath()
          ctx.moveTo(fromNode.x, fromNode.y)
          ctx.lineTo(toNode.x, toNode.y)

          if (conn.active) {
            const intensity = Math.abs(conn.weight)
            ctx.strokeStyle = `rgba(59, 130, 246, ${intensity * 0.8})`
            ctx.lineWidth = intensity * 3
          } else {
            ctx.strokeStyle = "rgba(100, 116, 139, 0.3)"
            ctx.lineWidth = 1
          }

          ctx.stroke()

          // Animate data flow
          if (conn.active && isProcessing) {
            const progress = (Date.now() % 2000) / 2000
            const x = fromNode.x + (toNode.x - fromNode.x) * progress
            const y = fromNode.y + (toNode.y - fromNode.y) * progress

            ctx.beginPath()
            ctx.arc(x, y, 3, 0, 2 * Math.PI)
            ctx.fillStyle = "#3b82f6"
            ctx.fill()
          }
        }
      })

      // Draw nodes
      nodes.forEach((node) => {
        ctx.beginPath()
        ctx.arc(node.x, node.y, 12, 0, 2 * Math.PI)

        // Node color based on activation
        const activation = node.activation
        if (node.type === "input") {
          ctx.fillStyle = `rgba(34, 197, 94, ${0.3 + activation * 0.7})`
        } else if (node.type === "output") {
          ctx.fillStyle = `rgba(239, 68, 68, ${0.3 + activation * 0.7})`
        } else {
          ctx.fillStyle = `rgba(59, 130, 246, ${0.3 + activation * 0.7})`
        }

        ctx.fill()
        ctx.strokeStyle = "#1e293b"
        ctx.lineWidth = 2
        ctx.stroke()

        // Pulsing effect for high activation
        if (activation > 0.8) {
          const pulse = Math.sin(Date.now() * 0.01) * 0.3 + 0.7
          ctx.beginPath()
          ctx.arc(node.x, node.y, 16, 0, 2 * Math.PI)
          ctx.strokeStyle = `rgba(59, 130, 246, ${pulse * 0.5})`
          ctx.lineWidth = 3
          ctx.stroke()
        }
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, []) // Removed isProcessing from dependencies to prevent restart

  const simulateDecision = () => {
    setIsProcessing(true)
    const decisions = [
      "Optimizing trajectory for fuel efficiency",
      "Calculating debris avoidance maneuver",
      "Adjusting for solar wind conditions",
      "Planning orbital insertion sequence",
      "Evaluating emergency abort scenarios",
    ]

    setCurrentDecision(decisions[Math.floor(Math.random() * decisions.length)])

    setTimeout(() => {
      setIsProcessing(false)
      setNetworkMetrics((prev) => ({
        ...prev,
        accuracy: 98.5 + Math.random() * 1,
        confidence: 92 + Math.random() * 6,
        processingSpeed: 1200 + Math.random() * 100,
      }))
    }, 3000)
  }

  return (
    <Card className="glass-border h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <BrainIcon className="h-5 w-5 text-blue-400" />
            Neural Network Architecture
          </CardTitle>
          <Badge variant="outline" className="bg-blue-500/80 text-white border-blue-400">
            Deep Learning
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Network Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <TargetIcon className="h-4 w-4 text-green-400" />
              <span className="text-sm text-slate-300">Accuracy</span>
            </div>
            <div className="text-xl font-mono text-green-400">{networkMetrics.accuracy.toFixed(1)}%</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ZapIcon className="h-4 w-4 text-yellow-400" />
              <span className="text-sm text-slate-300">Confidence</span>
            </div>
            <div className="text-xl font-mono text-yellow-400">{networkMetrics.confidence.toFixed(1)}%</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ActivityIcon className="h-4 w-4 text-blue-400" />
              <span className="text-sm text-slate-300">Speed</span>
            </div>
            <div className="text-xl font-mono text-blue-400">{networkMetrics.processingSpeed.toFixed(0)} ops/s</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BrainIcon className="h-4 w-4 text-purple-400" />
              <span className="text-sm text-slate-300">Learning Rate</span>
            </div>
            <div className="text-xl font-mono text-purple-400">{networkMetrics.learningRate}</div>
          </div>
        </div>

        {/* Neural Network Visualization */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={400}
            height={400}
            className="w-full h-64 bg-slate-900/50 rounded-lg border border-slate-700"
          />

          {/* Layer Labels */}
          <div className="absolute top-2 left-2 text-xs text-slate-400">Input Layer</div>
          <div className="absolute top-2 left-1/3 text-xs text-slate-400">Hidden Layers</div>
          <div className="absolute top-2 right-2 text-xs text-slate-400">Output Layer</div>
        </div>

        {/* Current Decision */}
        {currentDecision && (
          <div className="p-3 bg-blue-500/20 border border-blue-400/30 rounded-lg">
            <div className="text-sm text-blue-300 mb-1">Current Processing:</div>
            <div className="text-slate-100 font-medium">{currentDecision}</div>
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-2">
          <Button
            onClick={simulateDecision}
            disabled={isProcessing}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isProcessing ? "Processing..." : "Simulate Decision"}
          </Button>
        </div>

        {/* Network Architecture Info */}
        <div className="text-xs text-slate-400 space-y-1">
          <div>Architecture: 5-4-3-3 (Input-Hidden-Hidden-Output)</div>
          <div>Activation: ReLU + Softmax</div>
          <div>Optimizer: Adam with adaptive learning</div>
        </div>
      </CardContent>
    </Card>
  )
}
