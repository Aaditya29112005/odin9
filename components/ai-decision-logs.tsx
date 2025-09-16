"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Brain, Clock, Fuel, Shield, AlertTriangle, CheckCircle, XCircle } from "lucide-react"

interface AIDecision {
  id: string
  timestamp: Date
  type: "TRAJECTORY_ADJUSTMENT" | "HAZARD_AVOIDANCE" | "FUEL_OPTIMIZATION" | "EMERGENCY_PROTOCOL"
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  decision: string
  rationale: string
  tradeoffs: {
    fuelCost: number
    timeDelay: number
    safetyRisk: "LOW" | "MEDIUM" | "HIGH"
  }
  status: "PENDING" | "APPROVED" | "EXECUTED" | "REJECTED"
  confidence: number
}

export function AIDecisionLogs() {
  const [decisions, setDecisions] = useState<AIDecision[]>([])
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "EXECUTED">("ALL")

  // Generate realistic AI decisions
  const generateDecision = (): AIDecision => {
    const types = ["TRAJECTORY_ADJUSTMENT", "HAZARD_AVOIDANCE", "FUEL_OPTIMIZATION", "EMERGENCY_PROTOCOL"] as const
    const priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const
    const statuses = ["PENDING", "APPROVED", "EXECUTED", "REJECTED"] as const
    const safetyRisks = ["LOW", "MEDIUM", "HIGH"] as const

    const type = types[Math.floor(Math.random() * types.length)]
    const priority = priorities[Math.floor(Math.random() * priorities.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]

    const decisions = {
      TRAJECTORY_ADJUSTMENT: [
        "Adjust trajectory by 0.3° to optimize fuel consumption",
        "Implement minor course correction to account for lunar gravity perturbation",
        "Modify approach angle to reduce thermal stress on spacecraft",
      ],
      HAZARD_AVOIDANCE: [
        "Execute emergency maneuver to avoid debris field at coordinates 23.4°N, 45.7°E",
        "Initiate protective protocol due to incoming solar particle event",
        "Adjust altitude to avoid high-density plasma region",
      ],
      FUEL_OPTIMIZATION: [
        "Switch to low-thrust mode to conserve propellant reserves",
        "Optimize burn sequence to reduce total ΔV requirement by 12m/s",
        "Implement gravity-assist maneuver to save 0.8% fuel consumption",
      ],
      EMERGENCY_PROTOCOL: [
        "Activate backup navigation system due to GPS signal degradation",
        "Initiate safe mode due to elevated radiation levels",
        "Execute contingency burn to maintain mission timeline",
      ],
    }

    const rationales = {
      TRAJECTORY_ADJUSTMENT: [
        "Analysis shows 15% fuel savings with minimal time impact",
        "Lunar gravity model indicates optimal efficiency at this trajectory",
        "Thermal analysis suggests reduced stress on critical components",
      ],
      HAZARD_AVOIDANCE: [
        "Collision probability exceeds 1:10,000 safety threshold",
        "Solar weather models predict 300% increase in radiation exposure",
        "Plasma density measurements indicate potential communication disruption",
      ],
      FUEL_OPTIMIZATION: [
        "Current consumption rate exceeds mission parameters by 8%",
        "Trajectory optimization algorithm identified more efficient path",
        "Gravitational modeling shows opportunity for assisted maneuver",
      ],
      EMERGENCY_PROTOCOL: [
        "Navigation accuracy degraded below mission requirements",
        "Crew safety protocols require immediate protective measures",
        "Mission timeline at risk without corrective action",
      ],
    }

    return {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(Date.now() - Math.random() * 3600000),
      type,
      priority,
      decision: decisions[type][Math.floor(Math.random() * decisions[type].length)],
      rationale: rationales[type][Math.floor(Math.random() * rationales[type].length)],
      tradeoffs: {
        fuelCost: Math.random() * 5,
        timeDelay: Math.random() * 30,
        safetyRisk: safetyRisks[Math.floor(Math.random() * safetyRisks.length)],
      },
      status,
      confidence: 0.7 + Math.random() * 0.3,
    }
  }

  // Initialize with some decisions and add new ones periodically
  useEffect(() => {
    let isActive = true

    const initialDecisions = Array.from({ length: 8 }, generateDecision).sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
    )
    setDecisions(initialDecisions)

    const interval = setInterval(() => {
      if (!isActive) return

      const newDecision = generateDecision()
      setDecisions((prev) => [newDecision, ...prev.slice(0, 19)]) // Keep only latest 20
    }, 12000) // Increased interval to reduce update frequency

    return () => {
      isActive = false
      clearInterval(interval)
    }
  }, []) // Empty dependency array is correct here

  const getTypeIcon = (type: AIDecision["type"]) => {
    switch (type) {
      case "TRAJECTORY_ADJUSTMENT":
        return <Brain className="h-4 w-4 text-primary" />
      case "HAZARD_AVOIDANCE":
        return <Shield className="h-4 w-4 text-red-500" />
      case "FUEL_OPTIMIZATION":
        return <Fuel className="h-4 w-4 text-green-500" />
      case "EMERGENCY_PROTOCOL":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />
    }
  }

  const getPriorityColor = (priority: AIDecision["priority"]) => {
    switch (priority) {
      case "CRITICAL":
        return "destructive"
      case "HIGH":
        return "secondary"
      case "MEDIUM":
        return "outline"
      default:
        return "outline"
    }
  }

  const getStatusIcon = (status: AIDecision["status"]) => {
    switch (status) {
      case "EXECUTED":
        return <CheckCircle className="h-3 w-3 text-green-500" />
      case "REJECTED":
        return <XCircle className="h-3 w-3 text-red-500" />
      case "APPROVED":
        return <CheckCircle className="h-3 w-3 text-blue-500" />
      default:
        return <Clock className="h-3 w-3 text-yellow-500" />
    }
  }

  const filteredDecisions = decisions.filter((decision) => {
    if (filter === "ALL") return true
    if (filter === "PENDING") return decision.status === "PENDING"
    if (filter === "EXECUTED") return decision.status === "EXECUTED"
    return true
  })

  return (
    <Card className="glass-border h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-accent" />
            AI Decision Logs
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={filter === "ALL" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("ALL")}
              className="text-xs"
            >
              All
            </Button>
            <Button
              variant={filter === "PENDING" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("PENDING")}
              className="text-xs"
            >
              Pending
            </Button>
            <Button
              variant={filter === "EXECUTED" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("EXECUTED")}
              className="text-xs"
            >
              Executed
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px] pr-4">
          <div className="space-y-4">
            {filteredDecisions.map((decision) => (
              <div key={decision.id} className="ai-decision-fade border border-border rounded-lg p-4 space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(decision.type)}
                    <div>
                      <Badge variant={getPriorityColor(decision.priority)} className="text-xs">
                        {decision.priority}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">{decision.timestamp.toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(decision.status)}
                    <span className="text-xs text-muted-foreground">{decision.status}</span>
                  </div>
                </div>

                {/* Decision */}
                <div>
                  <p className="text-sm font-medium text-foreground">{decision.decision}</p>
                  <p className="text-xs text-muted-foreground mt-1">{decision.rationale}</p>
                </div>

                {/* Trade-offs */}
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <p className="text-muted-foreground">Fuel Cost</p>
                    <p className="font-mono text-primary">+{decision.tradeoffs.fuelCost.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Time Delay</p>
                    <p className="font-mono text-accent">+{decision.tradeoffs.timeDelay.toFixed(0)}min</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Safety Risk</p>
                    <p
                      className={`font-mono ${
                        decision.tradeoffs.safetyRisk === "HIGH"
                          ? "text-red-500"
                          : decision.tradeoffs.safetyRisk === "MEDIUM"
                            ? "text-yellow-500"
                            : "text-green-500"
                      }`}
                    >
                      {decision.tradeoffs.safetyRisk}
                    </p>
                  </div>
                </div>

                {/* Confidence */}
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-xs text-muted-foreground">AI Confidence</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${decision.confidence * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-primary">{(decision.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
