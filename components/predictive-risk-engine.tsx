"use client"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { AlertTriangle, TrendingUp, Shield, Zap, Clock, Target } from "lucide-react"

interface RiskFactor {
  id: string
  name: string
  category: "technical" | "environmental" | "operational" | "mission"
  currentLevel: number
  predictedLevel: number
  trend: "increasing" | "decreasing" | "stable"
  impact: "low" | "medium" | "high" | "critical"
  probability: number
  timeToImpact: number // hours
  mitigation: string[]
}

interface RiskScenario {
  id: string
  name: string
  probability: number
  severity: number
  factors: string[]
  timeline: number
  consequences: string[]
  recommendations: string[]
}

interface PredictionModel {
  name: string
  accuracy: number
  confidence: number
  lastUpdated: Date
  dataPoints: number
}

export function PredictiveRiskEngine() {
  const [riskFactors, setRiskFactors] = useState<RiskFactor[]>([
    {
      id: "debris",
      name: "Space Debris Collision",
      category: "environmental",
      currentLevel: 15,
      predictedLevel: 28,
      trend: "increasing",
      impact: "critical",
      probability: 0.12,
      timeToImpact: 18,
      mitigation: ["Trajectory adjustment", "Debris tracking", "Emergency maneuver"],
    },
    {
      id: "solar",
      name: "Solar Storm Activity",
      category: "environmental",
      currentLevel: 45,
      predictedLevel: 72,
      trend: "increasing",
      impact: "high",
      probability: 0.34,
      timeToImpact: 8,
      mitigation: ["System hardening", "Communication backup", "Orbit adjustment"],
    },
    {
      id: "fuel",
      name: "Fuel Depletion Risk",
      category: "technical",
      currentLevel: 25,
      predictedLevel: 18,
      trend: "decreasing",
      impact: "high",
      probability: 0.08,
      timeToImpact: 72,
      mitigation: ["Fuel optimization", "Trajectory refinement", "Mission replanning"],
    },
    {
      id: "comm",
      name: "Communication Loss",
      category: "technical",
      currentLevel: 8,
      predictedLevel: 22,
      trend: "increasing",
      impact: "medium",
      probability: 0.15,
      timeToImpact: 24,
      mitigation: ["Antenna realignment", "Backup systems", "Ground station switch"],
    },
    {
      id: "thermal",
      name: "Thermal Overload",
      category: "technical",
      currentLevel: 35,
      predictedLevel: 31,
      trend: "stable",
      impact: "medium",
      probability: 0.06,
      timeToImpact: 48,
      mitigation: ["Cooling system activation", "Power reduction", "Attitude adjustment"],
    },
  ])

  const [riskScenarios, setRiskScenarios] = useState<RiskScenario[]>([
    {
      id: "cascade",
      name: "Cascade Failure Scenario",
      probability: 0.23,
      severity: 9.2,
      factors: ["debris", "comm", "thermal"],
      timeline: 12,
      consequences: ["Mission abort", "Spacecraft loss", "Crew endangerment"],
      recommendations: ["Immediate trajectory change", "Emergency protocols", "Ground intervention"],
    },
    {
      id: "storm",
      name: "Geomagnetic Storm Impact",
      probability: 0.41,
      severity: 7.8,
      factors: ["solar", "comm"],
      timeline: 6,
      consequences: ["Navigation errors", "Communication blackout", "System damage"],
      recommendations: ["Storm shelter mode", "Backup navigation", "Reduced operations"],
    },
    {
      id: "collision",
      name: "High-Speed Debris Impact",
      probability: 0.09,
      severity: 9.8,
      factors: ["debris"],
      timeline: 18,
      consequences: ["Catastrophic damage", "Mission failure", "Debris creation"],
      recommendations: ["Emergency avoidance", "Debris tracking", "Mission abort consideration"],
    },
  ])

  const [predictionModels] = useState<PredictionModel[]>([
    {
      name: "Monte Carlo Simulation",
      accuracy: 94.7,
      confidence: 89.2,
      lastUpdated: new Date(),
      dataPoints: 15847,
    },
    {
      name: "Neural Network Predictor",
      accuracy: 97.3,
      confidence: 92.8,
      lastUpdated: new Date(),
      dataPoints: 23451,
    },
    {
      name: "Bayesian Risk Model",
      accuracy: 91.2,
      confidence: 87.5,
      lastUpdated: new Date(),
      dataPoints: 8932,
    },
  ])

  const [overallRiskLevel, setOverallRiskLevel] = useState(0)
  const [riskTrend, setRiskTrend] = useState<"improving" | "stable" | "deteriorating">("stable")
  const isActiveRef = useRef(true)

  // Calculate overall risk level
  useEffect(() => {
    const weightedRisk = riskFactors.reduce((total, factor) => {
      const impactWeight = { low: 1, medium: 2, high: 3, critical: 4 }[factor.impact]
      return total + factor.predictedLevel * factor.probability * impactWeight
    }, 0)

    const normalizedRisk = Math.min(weightedRisk / 10, 100)
    setOverallRiskLevel(normalizedRisk)

    // Determine trend
    const currentWeighted = riskFactors.reduce((total, factor) => {
      const impactWeight = { low: 1, medium: 2, high: 3, critical: 4 }[factor.impact]
      return total + factor.currentLevel * factor.probability * impactWeight
    }, 0)

    if (weightedRisk > currentWeighted * 1.1) {
      setRiskTrend("deteriorating")
    } else if (weightedRisk < currentWeighted * 0.9) {
      setRiskTrend("improving")
    } else {
      setRiskTrend("stable")
    }
  }, [riskFactors])

  // Simulate real-time updates
  useEffect(() => {
    isActiveRef.current = true

    const interval = setInterval(() => {
      if (!isActiveRef.current) return

      setRiskFactors((prev) =>
        prev.map((factor) => ({
          ...factor,
          currentLevel: Math.max(0, Math.min(100, factor.currentLevel + (Math.random() - 0.5) * 2)),
          predictedLevel: Math.max(0, Math.min(100, factor.predictedLevel + (Math.random() - 0.5) * 1)),
          probability: Math.max(0, Math.min(1, factor.probability + (Math.random() - 0.5) * 0.01)),
        })),
      )
    }, 8000)

    return () => {
      isActiveRef.current = false
      clearInterval(interval)
    }
  }, [])

  const getRiskColor = (level: number) => {
    if (level < 20) return "text-green-400"
    if (level < 40) return "text-yellow-400"
    if (level < 70) return "text-orange-400"
    return "text-red-400"
  }

  const getRiskBgColor = (level: number) => {
    if (level < 20) return "bg-green-500/20 border-green-400/30"
    if (level < 40) return "bg-yellow-500/20 border-yellow-400/30"
    if (level < 70) return "bg-orange-500/20 border-orange-400/30"
    return "bg-red-500/20 border-red-400/30"
  }

  return (
    <Card className="glass-border h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-400" />
            Predictive Risk Analytics Engine
          </CardTitle>
          <Badge variant="outline" className="bg-red-500/80 text-white border-red-400">
            AI Powered
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Risk Assessment */}
        <div className={`p-4 rounded-lg border ${getRiskBgColor(overallRiskLevel)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-400" />
              <span className="font-semibold text-slate-100">Overall Mission Risk</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp
                className={`h-4 w-4 ${
                  riskTrend === "improving"
                    ? "text-green-400"
                    : riskTrend === "deteriorating"
                      ? "text-red-400"
                      : "text-yellow-400"
                }`}
              />
              <span className="text-sm text-slate-300 capitalize">{riskTrend}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className={`text-3xl font-mono font-bold ${getRiskColor(overallRiskLevel)}`}>
              {overallRiskLevel.toFixed(1)}%
            </div>
            <Progress value={overallRiskLevel} className="flex-1" />
          </div>
        </div>

        {/* Risk Factors */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Target className="h-4 w-4" />
            Active Risk Factors
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {riskFactors.map((factor) => (
              <div key={factor.id} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        factor.impact === "critical"
                          ? "bg-red-400"
                          : factor.impact === "high"
                            ? "bg-orange-400"
                            : factor.impact === "medium"
                              ? "bg-yellow-400"
                              : "bg-green-400"
                      }`}
                    />
                    <span className="text-sm font-medium text-slate-200">{factor.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3 text-slate-400" />
                    <span className="text-xs text-slate-400">{factor.timeToImpact}h</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-slate-400">Current</div>
                    <div className={`font-mono ${getRiskColor(factor.currentLevel)}`}>
                      {factor.currentLevel.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Predicted</div>
                    <div className={`font-mono ${getRiskColor(factor.predictedLevel)}`}>
                      {factor.predictedLevel.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Probability</div>
                    <div className="font-mono text-blue-400">{(factor.probability * 100).toFixed(1)}%</div>
                  </div>
                </div>

                <div className="mt-2">
                  <div className="text-xs text-slate-400 mb-1">Mitigation Options:</div>
                  <div className="flex flex-wrap gap-1">
                    {factor.mitigation.slice(0, 2).map((option, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="text-xs bg-blue-500/20 text-blue-300 border-blue-400/30"
                      >
                        {option}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Scenarios */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Predicted Scenarios
          </h3>
          <div className="space-y-2">
            {riskScenarios.slice(0, 2).map((scenario) => (
              <div key={scenario.id} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-200">{scenario.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">{scenario.timeline}h</span>
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        scenario.severity > 8
                          ? "bg-red-500/20 text-red-300 border-red-400/30"
                          : scenario.severity > 6
                            ? "bg-orange-500/20 text-orange-300 border-orange-400/30"
                            : "bg-yellow-500/20 text-yellow-300 border-yellow-400/30"
                      }`}
                    >
                      Severity {scenario.severity.toFixed(1)}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="text-slate-400">Probability</div>
                    <div className="font-mono text-red-400">{(scenario.probability * 100).toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Contributing Factors</div>
                    <div className="font-mono text-blue-400">{scenario.factors.length}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prediction Models */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-200">Model Performance</h3>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {predictionModels.map((model) => (
              <div key={model.name} className="p-2 bg-slate-800/50 rounded border border-slate-700">
                <div className="text-slate-300 font-medium mb-1">{model.name.split(" ")[0]}</div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Accuracy</span>
                    <span className="text-green-400">{model.accuracy.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Confidence</span>
                    <span className="text-blue-400">{model.confidence.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs">Emergency Protocol</Button>
          <Button variant="outline" className="flex-1 text-xs bg-transparent">
            Generate Report
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
