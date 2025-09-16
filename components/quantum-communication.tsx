"use client"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Zap, Radio, Lock, Atom, Wifi, Shield } from "lucide-react"

interface QuantumChannel {
  id: string
  name: string
  status: "active" | "establishing" | "error" | "standby"
  entanglementFidelity: number
  keyRate: number // bits per second
  distance: number // km
  errorRate: number
  lastSync: Date
}

interface QuantumKey {
  id: string
  length: number
  entropy: number
  generated: Date
  used: boolean
  channel: string
}

interface QuantumProtocol {
  name: string
  type: "BB84" | "E91" | "SARG04" | "COW"
  efficiency: number
  securityLevel: number
  description: string
}

export function QuantumCommunication() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [channels, setChannels] = useState<QuantumChannel[]>([
    {
      id: "earth-moon",
      name: "Earth-Moon Link",
      status: "active",
      entanglementFidelity: 0.987,
      keyRate: 1247,
      distance: 384400,
      errorRate: 0.013,
      lastSync: new Date(),
    },
    {
      id: "ground-station",
      name: "Ground Station Alpha",
      status: "active",
      entanglementFidelity: 0.994,
      keyRate: 2156,
      distance: 2847,
      errorRate: 0.006,
      lastSync: new Date(),
    },
    {
      id: "backup-relay",
      name: "Backup Relay Sat",
      status: "standby",
      entanglementFidelity: 0.891,
      keyRate: 0,
      distance: 35786,
      errorRate: 0.109,
      lastSync: new Date(Date.now() - 300000),
    },
  ])

  const [quantumKeys, setQuantumKeys] = useState<QuantumKey[]>([
    {
      id: "key-001",
      length: 2048,
      entropy: 0.999,
      generated: new Date(),
      used: false,
      channel: "earth-moon",
    },
    {
      id: "key-002",
      length: 4096,
      entropy: 0.998,
      generated: new Date(Date.now() - 60000),
      used: false,
      channel: "ground-station",
    },
    {
      id: "key-003",
      length: 1024,
      entropy: 0.997,
      generated: new Date(Date.now() - 120000),
      used: true,
      channel: "earth-moon",
    },
  ])

  const [protocols] = useState<QuantumProtocol[]>([
    {
      name: "BB84",
      type: "BB84",
      efficiency: 0.85,
      securityLevel: 0.99,
      description: "Bennett-Brassard 1984 protocol with polarization encoding",
    },
    {
      name: "E91",
      type: "E91",
      efficiency: 0.78,
      securityLevel: 0.995,
      description: "Ekert 1991 protocol using entangled photon pairs",
    },
    {
      name: "SARG04",
      type: "SARG04",
      efficiency: 0.82,
      securityLevel: 0.992,
      description: "Scarani-Acin-Ribordy-Gisin 2004 four-state protocol",
    },
  ])

  const [selectedProtocol, setSelectedProtocol] = useState("BB84")
  const [isGeneratingKey, setIsGeneratingKey] = useState(false)
  const [quantumState, setQuantumState] = useState({
    coherenceTime: 1.2, // microseconds
    decoherenceRate: 0.15,
    bellStateViolation: 2.82, // CHSH inequality
    quantumVolume: 64,
  })

  // Animate quantum entanglement visualization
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
      const time = Date.now() * 0.001

      // Draw quantum field background
      for (let i = 0; i < 50; i++) {
        const x = Math.random() * canvas.width
        const y = Math.random() * canvas.height
        const alpha = Math.sin(time + i) * 0.3 + 0.1

        ctx.beginPath()
        ctx.arc(x, y, 1, 0, 2 * Math.PI)
        ctx.fillStyle = `rgba(147, 51, 234, ${alpha})`
        ctx.fill()
      }

      // Draw entangled particles
      const particle1X = centerX - 80 + Math.sin(time * 2) * 10
      const particle1Y = centerY + Math.cos(time * 1.5) * 5
      const particle2X = centerX + 80 + Math.sin(time * 2 + Math.PI) * 10
      const particle2Y = centerY + Math.cos(time * 1.5 + Math.PI) * 5

      // Quantum correlation line
      ctx.beginPath()
      ctx.moveTo(particle1X, particle1Y)
      ctx.lineTo(particle2X, particle2Y)
      ctx.strokeStyle = `rgba(147, 51, 234, ${0.5 + Math.sin(time * 4) * 0.3})`
      ctx.lineWidth = 2
      ctx.stroke()

      // Particle 1 (Earth)
      ctx.beginPath()
      ctx.arc(particle1X, particle1Y, 8, 0, 2 * Math.PI)
      ctx.fillStyle = "#3b82f6"
      ctx.fill()
      ctx.strokeStyle = "#1e40af"
      ctx.lineWidth = 2
      ctx.stroke()

      // Particle 2 (Spacecraft)
      ctx.beginPath()
      ctx.arc(particle2X, particle2Y, 8, 0, 2 * Math.PI)
      ctx.fillStyle = "#ef4444"
      ctx.fill()
      ctx.strokeStyle = "#dc2626"
      ctx.lineWidth = 2
      ctx.stroke()

      // Quantum state visualization (spinning)
      const spinAngle = time * 3
      for (let i = 0; i < 2; i++) {
        const particleX = i === 0 ? particle1X : particle2X
        const particleY = i === 0 ? particle1Y : particle2Y

        ctx.save()
        ctx.translate(particleX, particleY)
        ctx.rotate(spinAngle * (i === 0 ? 1 : -1))

        ctx.beginPath()
        ctx.moveTo(-12, 0)
        ctx.lineTo(12, 0)
        ctx.strokeStyle = "#fbbf24"
        ctx.lineWidth = 3
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(0, -12)
        ctx.lineTo(0, 12)
        ctx.strokeStyle = "#10b981"
        ctx.lineWidth = 3
        ctx.stroke()

        ctx.restore()
      }

      // Photon transmission animation
      if (channels.some((c) => c.status === "active")) {
        const photonProgress = (time * 0.5) % 1
        const photonX = particle1X + (particle2X - particle1X) * photonProgress
        const photonY = particle1Y + (particle2Y - particle1Y) * photonProgress

        ctx.beginPath()
        ctx.arc(photonX, photonY, 3, 0, 2 * Math.PI)
        ctx.fillStyle = "#fbbf24"
        ctx.fill()

        // Photon trail
        for (let i = 1; i <= 5; i++) {
          const trailProgress = Math.max(0, photonProgress - i * 0.05)
          const trailX = particle1X + (particle2X - particle1X) * trailProgress
          const trailY = particle1Y + (particle2Y - particle1Y) * trailProgress
          const alpha = ((6 - i) / 6) * 0.5

          ctx.beginPath()
          ctx.arc(trailX, trailY, 2, 0, 2 * Math.PI)
          ctx.fillStyle = `rgba(251, 191, 36, ${alpha})`
          ctx.fill()
        }
      }

      animationFrame = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
      }
    }
  }, [channels])

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setChannels((prev) =>
        prev.map((channel) => ({
          ...channel,
          entanglementFidelity: Math.max(
            0.8,
            Math.min(0.999, channel.entanglementFidelity + (Math.random() - 0.5) * 0.01),
          ),
          keyRate: channel.status === "active" ? Math.max(0, channel.keyRate + (Math.random() - 0.5) * 100) : 0,
          errorRate: Math.max(0.001, Math.min(0.2, channel.errorRate + (Math.random() - 0.5) * 0.005)),
        })),
      )

      setQuantumState((prev) => ({
        ...prev,
        coherenceTime: Math.max(0.5, Math.min(2.0, prev.coherenceTime + (Math.random() - 0.5) * 0.1)),
        bellStateViolation: Math.max(2.0, Math.min(2.83, prev.bellStateViolation + (Math.random() - 0.5) * 0.02)),
      }))
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  const generateQuantumKey = () => {
    setIsGeneratingKey(true)

    setTimeout(() => {
      const newKey: QuantumKey = {
        id: `key-${Date.now()}`,
        length: 2048 + Math.floor(Math.random() * 2048),
        entropy: 0.995 + Math.random() * 0.004,
        generated: new Date(),
        used: false,
        channel: channels.find((c) => c.status === "active")?.id || "earth-moon",
      }

      setQuantumKeys((prev) => [newKey, ...prev.slice(0, 4)])
      setIsGeneratingKey(false)
    }, 3000)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-400"
      case "establishing":
        return "text-yellow-400"
      case "error":
        return "text-red-400"
      default:
        return "text-slate-400"
    }
  }

  const getStatusBg = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 border-green-400/30"
      case "establishing":
        return "bg-yellow-500/20 border-yellow-400/30"
      case "error":
        return "bg-red-500/20 border-red-400/30"
      default:
        return "bg-slate-500/20 border-slate-400/30"
    }
  }

  return (
    <Card className="glass-border h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Atom className="h-5 w-5 text-purple-400" />
            Quantum Communication Protocols
          </CardTitle>
          <Badge variant="outline" className="bg-purple-500/80 text-white border-purple-400">
            Quantum Secure
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quantum Entanglement Visualization */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={400}
            height={200}
            className="w-full h-48 bg-slate-900/50 rounded-lg border border-slate-700"
          />
          <div className="absolute top-2 left-2 text-xs text-slate-400">Quantum Entanglement Visualization</div>
          <div className="absolute bottom-2 left-2 text-xs text-purple-300">Bell State: |Ψ⁺⟩ = (|01⟩ + |10⟩)/√2</div>
        </div>

        {/* Quantum State Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-purple-400" />
              <span className="text-sm text-slate-300">Coherence Time</span>
            </div>
            <div className="text-xl font-mono text-purple-400">{quantumState.coherenceTime.toFixed(2)} μs</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-400" />
              <span className="text-sm text-slate-300">Bell Violation</span>
            </div>
            <div className="text-xl font-mono text-green-400">{quantumState.bellStateViolation.toFixed(3)}</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Atom className="h-4 w-4 text-blue-400" />
              <span className="text-sm text-slate-300">Quantum Volume</span>
            </div>
            <div className="text-xl font-mono text-blue-400">{quantumState.quantumVolume}</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-yellow-400" />
              <span className="text-sm text-slate-300">Decoherence</span>
            </div>
            <div className="text-xl font-mono text-yellow-400">{(quantumState.decoherenceRate * 100).toFixed(1)}%</div>
          </div>
        </div>

        {/* Quantum Channels */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Wifi className="h-4 w-4" />
            Quantum Channels
          </h3>
          <div className="space-y-2">
            {channels.map((channel) => (
              <div key={channel.id} className={`p-3 rounded-lg border ${getStatusBg(channel.status)}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-200">{channel.name}</span>
                  <Badge variant="outline" className={`text-xs ${getStatusColor(channel.status)}`}>
                    {channel.status.toUpperCase()}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-slate-400">Fidelity</div>
                    <div className="font-mono text-green-400">{(channel.entanglementFidelity * 100).toFixed(2)}%</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Key Rate</div>
                    <div className="font-mono text-blue-400">{channel.keyRate.toFixed(0)} bps</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Error Rate</div>
                    <div className="font-mono text-red-400">{(channel.errorRate * 100).toFixed(2)}%</div>
                  </div>
                </div>

                <div className="mt-2">
                  <Progress value={channel.entanglementFidelity * 100} className="h-1" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quantum Key Management */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Quantum Keys
            </h3>
            <Button
              onClick={generateQuantumKey}
              disabled={isGeneratingKey}
              className="text-xs bg-purple-600 hover:bg-purple-700"
            >
              {isGeneratingKey ? "Generating..." : "Generate Key"}
            </Button>
          </div>

          <div className="space-y-1 max-h-32 overflow-y-auto">
            {quantumKeys.slice(0, 3).map((key) => (
              <div key={key.id} className="p-2 bg-slate-800/50 rounded border border-slate-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${key.used ? "bg-slate-400" : "bg-green-400"}`} />
                    <span className="text-xs font-mono text-slate-300">{key.id}</span>
                  </div>
                  <div className="text-xs text-slate-400">{key.length} bits</div>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Entropy: {(key.entropy * 100).toFixed(2)}% | Channel: {key.channel}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Protocol Selection */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-200">Active Protocol</h3>
          <div className="grid grid-cols-3 gap-1">
            {protocols.map((protocol) => (
              <Button
                key={protocol.name}
                variant={selectedProtocol === protocol.name ? "default" : "outline"}
                onClick={() => setSelectedProtocol(protocol.name)}
                className="text-xs p-2 h-auto"
              >
                {protocol.name}
              </Button>
            ))}
          </div>

          {selectedProtocol && (
            <div className="p-2 bg-slate-800/50 rounded border border-slate-700">
              <div className="text-xs text-slate-300">
                {protocols.find((p) => p.name === selectedProtocol)?.description}
              </div>
              <div className="flex justify-between mt-1 text-xs">
                <span className="text-slate-400">
                  Efficiency: {((protocols.find((p) => p.name === selectedProtocol)?.efficiency || 0) * 100).toFixed(1)}
                  %
                </span>
                <span className="text-slate-400">
                  Security:{" "}
                  {((protocols.find((p) => p.name === selectedProtocol)?.securityLevel || 0) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
