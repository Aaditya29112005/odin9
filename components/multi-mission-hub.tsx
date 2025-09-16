"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Rocket, Satellite, Users, Calendar, MapPin, Fuel, Clock, AlertCircle } from "lucide-react"

interface Mission {
  id: string
  name: string
  type: "lunar" | "mars" | "asteroid" | "station" | "satellite"
  status: "active" | "planning" | "completed" | "delayed" | "critical"
  priority: "low" | "medium" | "high" | "critical"
  crew: number
  launchDate: Date
  duration: number // days
  progress: number
  destination: string
  vehicle: string
  resources: {
    fuel: number
    power: number
    crew: number
    cargo: number
  }
  conflicts: string[]
  dependencies: string[]
}

interface Resource {
  type: "fuel" | "power" | "crew" | "cargo" | "communication"
  total: number
  allocated: number
  available: number
  unit: string
}

interface Conflict {
  id: string
  type: "resource" | "trajectory" | "communication" | "crew"
  missions: string[]
  severity: "low" | "medium" | "high" | "critical"
  description: string
  resolution: string
  timeframe: number // hours
}

export function MultiMissionHub() {
  const [missions, setMissions] = useState<Mission[]>([
    {
      id: "artemis-3",
      name: "Artemis III",
      type: "lunar",
      status: "active",
      priority: "critical",
      crew: 4,
      launchDate: new Date("2025-09-15"),
      duration: 14,
      progress: 67,
      destination: "Lunar South Pole",
      vehicle: "Orion + Starship HLS",
      resources: { fuel: 85, power: 92, crew: 100, cargo: 78 },
      conflicts: ["comm-window", "fuel-priority"],
      dependencies: ["gateway-station"],
    },
    {
      id: "mars-sample",
      name: "Mars Sample Return",
      type: "mars",
      status: "planning",
      priority: "high",
      crew: 0,
      launchDate: new Date("2026-07-20"),
      duration: 730,
      progress: 23,
      destination: "Mars Jezero Crater",
      vehicle: "SLS + Perseverance",
      resources: { fuel: 45, power: 67, crew: 0, cargo: 89 },
      conflicts: ["trajectory-window"],
      dependencies: ["deep-space-network"],
    },
    {
      id: "asteroid-mining",
      name: "Psyche Mining Op",
      type: "asteroid",
      status: "active",
      priority: "medium",
      crew: 0,
      launchDate: new Date("2025-01-10"),
      duration: 2190,
      progress: 12,
      destination: "16 Psyche",
      vehicle: "Ion Drive Probe",
      resources: { fuel: 23, power: 78, crew: 0, cargo: 34 },
      conflicts: [],
      dependencies: ["solar-array-deployment"],
    },
    {
      id: "iss-resupply",
      name: "ISS Resupply CRS-29",
      type: "station",
      status: "active",
      priority: "high",
      crew: 0,
      launchDate: new Date("2025-03-05"),
      duration: 30,
      progress: 89,
      destination: "International Space Station",
      vehicle: "Dragon Cargo",
      resources: { fuel: 95, power: 88, crew: 0, cargo: 92 },
      conflicts: ["docking-schedule"],
      dependencies: [],
    },
  ])

  const [resources, setResources] = useState<Resource[]>([
    { type: "fuel", total: 10000, allocated: 7850, available: 2150, unit: "tons" },
    { type: "power", total: 500, allocated: 387, available: 113, unit: "kW" },
    { type: "crew", total: 24, allocated: 18, available: 6, unit: "personnel" },
    { type: "cargo", total: 2000, allocated: 1456, available: 544, unit: "kg" },
    { type: "communication", total: 100, allocated: 78, available: 22, unit: "%" },
  ])

  const [conflicts, setConflicts] = useState<Conflict[]>([
    {
      id: "comm-window",
      type: "communication",
      missions: ["artemis-3", "mars-sample"],
      severity: "medium",
      description: "Overlapping deep space communication windows",
      resolution: "Stagger communication schedules by 4-hour intervals",
      timeframe: 12,
    },
    {
      id: "fuel-priority",
      type: "resource",
      missions: ["artemis-3", "iss-resupply"],
      severity: "high",
      description: "Competing fuel allocation for critical missions",
      resolution: "Prioritize Artemis III, delay ISS resupply by 48 hours",
      timeframe: 6,
    },
    {
      id: "trajectory-window",
      type: "trajectory",
      missions: ["mars-sample"],
      severity: "critical",
      description: "Mars launch window closing in 14 days",
      resolution: "Accelerate pre-launch preparations, extend work shifts",
      timeframe: 2,
    },
  ])

  const [selectedMission, setSelectedMission] = useState<string>("artemis-3")
  const [coordinationMetrics, setCoordinationMetrics] = useState({
    efficiency: 87.3,
    resourceUtilization: 78.5,
    conflictResolution: 92.1,
    timelineAdherence: 84.7,
  })

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMissions((prev) =>
        prev.map((mission) => ({
          ...mission,
          progress:
            mission.status === "active" ? Math.min(100, mission.progress + Math.random() * 0.5) : mission.progress,
          resources: {
            ...mission.resources,
            fuel: Math.max(0, mission.resources.fuel - Math.random() * 0.1),
            power: Math.max(0, Math.min(100, mission.resources.power + (Math.random() - 0.5) * 2)),
          },
        })),
      )

      setCoordinationMetrics((prev) => ({
        efficiency: Math.max(80, Math.min(95, prev.efficiency + (Math.random() - 0.5) * 2)),
        resourceUtilization: Math.max(70, Math.min(90, prev.resourceUtilization + (Math.random() - 0.5) * 1.5)),
        conflictResolution: Math.max(85, Math.min(98, prev.conflictResolution + (Math.random() - 0.5) * 1)),
        timelineAdherence: Math.max(75, Math.min(95, prev.timelineAdherence + (Math.random() - 0.5) * 2)),
      }))
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-400"
      case "planning":
        return "text-blue-400"
      case "completed":
        return "text-slate-400"
      case "delayed":
        return "text-yellow-400"
      case "critical":
        return "text-red-400"
      default:
        return "text-slate-400"
    }
  }

  const getStatusBg = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 border-green-400/30"
      case "planning":
        return "bg-blue-500/20 border-blue-400/30"
      case "completed":
        return "bg-slate-500/20 border-slate-400/30"
      case "delayed":
        return "bg-yellow-500/20 border-yellow-400/30"
      case "critical":
        return "bg-red-500/20 border-red-400/30"
      default:
        return "bg-slate-500/20 border-slate-400/30"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-500/80 text-white border-red-400"
      case "high":
        return "bg-orange-500/80 text-white border-orange-400"
      case "medium":
        return "bg-yellow-500/80 text-white border-yellow-400"
      case "low":
        return "bg-green-500/80 text-white border-green-400"
      default:
        return "bg-slate-500/80 text-white border-slate-400"
    }
  }

  const getMissionIcon = (type: string) => {
    switch (type) {
      case "lunar":
        return <Rocket className="h-4 w-4" />
      case "mars":
        return <MapPin className="h-4 w-4" />
      case "asteroid":
        return <Satellite className="h-4 w-4" />
      case "station":
        return <Users className="h-4 w-4" />
      default:
        return <Rocket className="h-4 w-4" />
    }
  }

  return (
    <Card className="glass-border h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-400" />
            Multi-Mission Coordination Hub
          </CardTitle>
          <Badge variant="outline" className="bg-blue-500/80 text-white border-blue-400">
            {missions.filter((m) => m.status === "active").length} Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="missions">Missions</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="conflicts">Conflicts</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Coordination Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-green-400" />
                  <span className="text-sm text-slate-300">Efficiency</span>
                </div>
                <div className="text-xl font-mono text-green-400">{coordinationMetrics.efficiency.toFixed(1)}%</div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Fuel className="h-4 w-4 text-blue-400" />
                  <span className="text-sm text-slate-300">Resource Use</span>
                </div>
                <div className="text-xl font-mono text-blue-400">
                  {coordinationMetrics.resourceUtilization.toFixed(1)}%
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-400" />
                  <span className="text-sm text-slate-300">Conflict Resolution</span>
                </div>
                <div className="text-xl font-mono text-yellow-400">
                  {coordinationMetrics.conflictResolution.toFixed(1)}%
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-purple-400" />
                  <span className="text-sm text-slate-300">Timeline</span>
                </div>
                <div className="text-xl font-mono text-purple-400">
                  {coordinationMetrics.timelineAdherence.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Mission Status Summary */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200">Mission Status</h3>
              <div className="grid grid-cols-2 gap-2">
                {missions.slice(0, 4).map((mission) => (
                  <div key={mission.id} className={`p-2 rounded border ${getStatusBg(mission.status)}`}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        {getMissionIcon(mission.type)}
                        <span className="text-xs font-medium text-slate-200">{mission.name}</span>
                      </div>
                      <Badge variant="outline" className={`text-xs ${getPriorityColor(mission.priority)}`}>
                        {mission.priority}
                      </Badge>
                    </div>
                    <Progress value={mission.progress} className="h-1 mb-1" />
                    <div className="text-xs text-slate-400">{mission.progress.toFixed(1)}% complete</div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="missions" className="space-y-4">
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {missions.map((mission) => (
                <div key={mission.id} className={`p-3 rounded-lg border ${getStatusBg(mission.status)}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getMissionIcon(mission.type)}
                      <span className="text-sm font-medium text-slate-200">{mission.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`text-xs ${getPriorityColor(mission.priority)}`}>
                        {mission.priority}
                      </Badge>
                      <Badge variant="outline" className={`text-xs ${getStatusColor(mission.status)}`}>
                        {mission.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                    <div>
                      <div className="text-slate-400">Destination</div>
                      <div className="text-slate-200">{mission.destination}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Vehicle</div>
                      <div className="text-slate-200">{mission.vehicle}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Duration</div>
                      <div className="text-slate-200">{mission.duration} days</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1 mb-2">
                    <div className="text-center">
                      <div className="text-xs text-slate-400">Fuel</div>
                      <div
                        className={`text-xs font-mono ${mission.resources.fuel > 50 ? "text-green-400" : "text-red-400"}`}
                      >
                        {mission.resources.fuel.toFixed(0)}%
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-slate-400">Power</div>
                      <div
                        className={`text-xs font-mono ${mission.resources.power > 50 ? "text-green-400" : "text-red-400"}`}
                      >
                        {mission.resources.power.toFixed(0)}%
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-slate-400">Crew</div>
                      <div className="text-xs font-mono text-blue-400">{mission.crew}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs text-slate-400">Cargo</div>
                      <div className="text-xs font-mono text-yellow-400">{mission.resources.cargo}%</div>
                    </div>
                  </div>

                  <Progress value={mission.progress} className="h-2" />
                  <div className="text-xs text-slate-400 mt-1">{mission.progress.toFixed(1)}% complete</div>

                  {mission.conflicts.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {mission.conflicts.map((conflict, index) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className="text-xs bg-red-500/20 text-red-300 border-red-400/30"
                        >
                          {conflict}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="resources" className="space-y-4">
            <div className="space-y-3">
              {resources.map((resource) => (
                <div key={resource.type} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-200 capitalize">{resource.type}</span>
                    <span className="text-xs text-slate-400">
                      {resource.available} / {resource.total} {resource.unit}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <Progress value={(resource.allocated / resource.total) * 100} className="h-2" />
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">
                        Allocated: {resource.allocated} {resource.unit}
                      </span>
                      <span
                        className={`${resource.available < resource.total * 0.2 ? "text-red-400" : "text-green-400"}`}
                      >
                        Available: {resource.available} {resource.unit}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="conflicts" className="space-y-4">
            <div className="space-y-2">
              {conflicts.map((conflict) => (
                <div key={conflict.id} className="p-3 bg-red-500/10 border border-red-400/30 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-200">{conflict.description}</span>
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        conflict.severity === "critical"
                          ? "bg-red-500/80 text-white border-red-400"
                          : conflict.severity === "high"
                            ? "bg-orange-500/80 text-white border-orange-400"
                            : conflict.severity === "medium"
                              ? "bg-yellow-500/80 text-white border-yellow-400"
                              : "bg-green-500/80 text-white border-green-400"
                      }`}
                    >
                      {conflict.severity}
                    </Badge>
                  </div>

                  <div className="text-xs text-slate-300 mb-2">
                    <strong>Affected Missions:</strong> {conflict.missions.join(", ")}
                  </div>

                  <div className="text-xs text-slate-300 mb-2">
                    <strong>Resolution:</strong> {conflict.resolution}
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3 text-yellow-400" />
                    <span className="text-xs text-yellow-400">Resolution required in {conflict.timeframe} hours</span>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
