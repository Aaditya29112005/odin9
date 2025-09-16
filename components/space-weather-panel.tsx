"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Sun, Zap, Shield, AlertTriangle, TrendingUp, TrendingDown, Minus } from "lucide-react"

interface SpaceWeatherData {
  solarWindSpeed: number
  solarWindDensity: number
  magneticField: number
  kpIndex: number
  solarFlareRisk: "LOW" | "MODERATE" | "HIGH"
  geomagneticStorm: boolean
  lastUpdate: string
}

export function SpaceWeatherPanel() {
  const [weatherData, setWeatherData] = useState<SpaceWeatherData>({
    solarWindSpeed: 425,
    solarWindDensity: 8.2,
    magneticField: 5.8,
    kpIndex: 2.3,
    solarFlareRisk: "LOW",
    geomagneticStorm: false,
    lastUpdate: new Date().toISOString(),
  })

  const [trends, setTrends] = useState({
    solarWind: "stable",
    magnetic: "increasing",
    kp: "decreasing",
  })

  useEffect(() => {
    let isActive = true

    const updateInterval = setInterval(() => {
      if (!isActive) return

      setWeatherData((prev) => ({
        ...prev,
        solarWindSpeed: Math.max(300, Math.min(800, prev.solarWindSpeed + (Math.random() - 0.5) * 20)),
        solarWindDensity: Math.max(1, Math.min(20, prev.solarWindDensity + (Math.random() - 0.5) * 1)),
        magneticField: Math.max(0, Math.min(15, prev.magneticField + (Math.random() - 0.5) * 0.5)),
        kpIndex: Math.max(0, Math.min(9, prev.kpIndex + (Math.random() - 0.5) * 0.3)),
        solarFlareRisk: Math.random() > 0.9 ? "HIGH" : Math.random() > 0.7 ? "MODERATE" : "LOW",
        geomagneticStorm: Math.random() > 0.85,
        lastUpdate: new Date().toISOString(),
      }))

      setTrends({
        solarWind: Math.random() > 0.6 ? "stable" : Math.random() > 0.3 ? "increasing" : "decreasing",
        magnetic: Math.random() > 0.6 ? "stable" : Math.random() > 0.3 ? "increasing" : "decreasing",
        kp: Math.random() > 0.6 ? "stable" : Math.random() > 0.3 ? "increasing" : "decreasing",
      })
    }, 5000) // Increased interval to reduce update frequency

    return () => {
      isActive = false
      clearInterval(updateInterval)
    }
  }, []) // Empty dependency array is correct here

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "increasing":
        return <TrendingUp className="h-3 w-3 text-red-500" />
      case "decreasing":
        return <TrendingDown className="h-3 w-3 text-green-500" />
      default:
        return <Minus className="h-3 w-3 text-yellow-500" />
    }
  }

  const getSolarFlareColor = (risk: string) => {
    switch (risk) {
      case "HIGH":
        return "destructive"
      case "MODERATE":
        return "secondary"
      default:
        return "outline"
    }
  }

  const getKpIndexColor = (kp: number) => {
    if (kp >= 5) return "text-red-500"
    if (kp >= 3) return "text-yellow-500"
    return "text-green-500"
  }

  return (
    <Card className="glass-border h-full">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Sun className="h-5 w-5 text-yellow-500" />
          Space Weather Monitoring
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Last updated: {new Date(weatherData.lastUpdate).toLocaleTimeString()}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Critical Alerts */}
        {weatherData.geomagneticStorm && (
          <Alert className="border-red-500 bg-red-500/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-red-400">
              Geomagnetic storm detected. Increased radiation exposure risk for crew and electronics.
            </AlertDescription>
          </Alert>
        )}

        {weatherData.solarFlareRisk === "HIGH" && (
          <Alert className="border-orange-500 bg-orange-500/10">
            <Zap className="h-4 w-4" />
            <AlertDescription className="text-orange-400">
              High solar flare probability. Monitor communication systems closely.
            </AlertDescription>
          </Alert>
        )}

        {/* Solar Wind Conditions */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            Solar Wind Conditions
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Speed</span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(trends.solarWind)}
                  <span className="text-sm font-mono">{weatherData.solarWindSpeed.toFixed(0)} km/s</span>
                </div>
              </div>
              <Progress value={(weatherData.solarWindSpeed / 800) * 100} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>300</span>
                <span>800 km/s</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Density</span>
                <span className="text-sm font-mono">{weatherData.solarWindDensity.toFixed(1)} p/cm³</span>
              </div>
              <Progress value={(weatherData.solarWindDensity / 20) * 100} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0</span>
                <span>20 p/cm³</span>
              </div>
            </div>
          </div>
        </div>

        {/* Magnetic Field */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold">Interplanetary Magnetic Field</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Field Strength</span>
              <div className="flex items-center gap-1">
                {getTrendIcon(trends.magnetic)}
                <span className="text-sm font-mono">{weatherData.magneticField.toFixed(1)} nT</span>
              </div>
            </div>
            <Progress value={(weatherData.magneticField / 15) * 100} className="h-2" />
          </div>
        </div>

        {/* Geomagnetic Activity */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold">Geomagnetic Activity</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Kp Index</span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(trends.kp)}
                  <span className={`text-sm font-mono ${getKpIndexColor(weatherData.kpIndex)}`}>
                    {weatherData.kpIndex.toFixed(1)}
                  </span>
                </div>
              </div>
              <Progress value={(weatherData.kpIndex / 9) * 100} className="h-2" />
            </div>

            <div>
              <span className="text-sm text-muted-foreground">Solar Flare Risk</span>
              <div className="mt-2">
                <Badge variant={getSolarFlareColor(weatherData.solarFlareRisk)} className="text-xs">
                  {weatherData.solarFlareRisk}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Mission Impact Assessment */}
        <div className="space-y-2 pt-4 border-t border-border">
          <h4 className="text-sm font-semibold">Mission Impact Assessment</h4>
          <div className="grid grid-cols-1 gap-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Communication Quality</span>
              <span className={weatherData.kpIndex > 4 ? "text-red-500" : "text-green-500"}>
                {weatherData.kpIndex > 4 ? "DEGRADED" : "NOMINAL"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Navigation Accuracy</span>
              <span className={weatherData.magneticField > 10 ? "text-yellow-500" : "text-green-500"}>
                {weatherData.magneticField > 10 ? "REDUCED" : "NOMINAL"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Radiation Exposure</span>
              <span
                className={
                  weatherData.solarFlareRisk === "HIGH" || weatherData.geomagneticStorm
                    ? "text-red-500"
                    : "text-green-500"
                }
              >
                {weatherData.solarFlareRisk === "HIGH" || weatherData.geomagneticStorm ? "ELEVATED" : "NOMINAL"}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
