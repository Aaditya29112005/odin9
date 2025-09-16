"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Activity, Battery, Radio, Satellite, Fuel, Shield, AlertTriangle, CheckCircle, XCircle } from "lucide-react"

interface SystemStatus {
  power: {
    batteryLevel: number
    solarPanelEfficiency: number
    powerConsumption: number
    status: "NOMINAL" | "WARNING" | "CRITICAL"
  }
  propulsion: {
    fuelLevel: number
    thrusterStatus: "ACTIVE" | "STANDBY" | "OFFLINE"
    engineTemperature: number
    status: "NOMINAL" | "WARNING" | "CRITICAL"
  }
  communication: {
    signalStrength: number
    dataRate: number
    antennaStatus: "OPERATIONAL" | "DEGRADED" | "OFFLINE"
    status: "NOMINAL" | "WARNING" | "CRITICAL"
  }
  navigation: {
    gpsAccuracy: number
    imuStatus: "OPERATIONAL" | "DEGRADED" | "OFFLINE"
    starTrackerStatus: "LOCKED" | "SEARCHING" | "OFFLINE"
    status: "NOMINAL" | "WARNING" | "CRITICAL"
  }
  thermal: {
    coreTemperature: number
    radiatorEfficiency: number
    heatShieldIntegrity: number
    status: "NOMINAL" | "WARNING" | "CRITICAL"
  }
  lifeSupportSystems: {
    oxygenLevel: number
    co2ScrubberEfficiency: number
    waterRecycling: number
    status: "NOMINAL" | "WARNING" | "CRITICAL"
  }
}

export function SystemStatusPanel() {
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    power: {
      batteryLevel: 87.3,
      solarPanelEfficiency: 94.2,
      powerConsumption: 2.4,
      status: "NOMINAL",
    },
    propulsion: {
      fuelLevel: 78.6,
      thrusterStatus: "STANDBY",
      engineTemperature: 285,
      status: "NOMINAL",
    },
    communication: {
      signalStrength: 92,
      dataRate: 1.2,
      antennaStatus: "OPERATIONAL",
      status: "NOMINAL",
    },
    navigation: {
      gpsAccuracy: 0.8,
      imuStatus: "OPERATIONAL",
      starTrackerStatus: "LOCKED",
      status: "NOMINAL",
    },
    thermal: {
      coreTemperature: 22.5,
      radiatorEfficiency: 96.8,
      heatShieldIntegrity: 100,
      status: "NOMINAL",
    },
    lifeSupportSystems: {
      oxygenLevel: 98.2,
      co2ScrubberEfficiency: 97.5,
      waterRecycling: 94.8,
      status: "NOMINAL",
    },
  })

  // Simulate real-time system updates
  useEffect(() => {
    let isActive = true

    const updateInterval = setInterval(() => {
      if (!isActive) return

      setSystemStatus((prev) => ({
        power: {
          ...prev.power,
          batteryLevel: Math.max(70, Math.min(100, prev.power.batteryLevel + (Math.random() - 0.5) * 2)),
          solarPanelEfficiency: Math.max(
            80,
            Math.min(100, prev.power.solarPanelEfficiency + (Math.random() - 0.5) * 3),
          ),
          powerConsumption: Math.max(1.5, Math.min(4, prev.power.powerConsumption + (Math.random() - 0.5) * 0.2)),
          status:
            prev.power.batteryLevel < 75 || prev.power.solarPanelEfficiency < 85
              ? "WARNING"
              : prev.power.batteryLevel < 60
                ? "CRITICAL"
                : "NOMINAL",
        },
        propulsion: {
          ...prev.propulsion,
          fuelLevel: Math.max(60, Math.min(100, prev.propulsion.fuelLevel + (Math.random() - 0.5) * 1)),
          engineTemperature: Math.max(
            250,
            Math.min(350, prev.propulsion.engineTemperature + (Math.random() - 0.5) * 10),
          ),
          thrusterStatus: Math.random() > 0.95 ? "ACTIVE" : Math.random() > 0.1 ? "STANDBY" : "OFFLINE",
          status:
            prev.propulsion.fuelLevel < 70 || prev.propulsion.engineTemperature > 320
              ? "WARNING"
              : prev.propulsion.fuelLevel < 50
                ? "CRITICAL"
                : "NOMINAL",
        },
        communication: {
          ...prev.communication,
          signalStrength: Math.max(60, Math.min(100, prev.communication.signalStrength + (Math.random() - 0.5) * 5)),
          dataRate: Math.max(0.5, Math.min(2.5, prev.communication.dataRate + (Math.random() - 0.5) * 0.1)),
          antennaStatus: Math.random() > 0.95 ? "DEGRADED" : "OPERATIONAL",
          status:
            prev.communication.signalStrength < 75
              ? "WARNING"
              : prev.communication.signalStrength < 50
                ? "CRITICAL"
                : "NOMINAL",
        },
        navigation: {
          ...prev.navigation,
          gpsAccuracy: Math.max(0.3, Math.min(2, prev.navigation.gpsAccuracy + (Math.random() - 0.5) * 0.1)),
          imuStatus: Math.random() > 0.98 ? "DEGRADED" : "OPERATIONAL",
          starTrackerStatus: Math.random() > 0.95 ? "SEARCHING" : "LOCKED",
          status:
            prev.navigation.gpsAccuracy > 1.5 ? "WARNING" : prev.navigation.gpsAccuracy > 2.5 ? "CRITICAL" : "NOMINAL",
        },
        thermal: {
          ...prev.thermal,
          coreTemperature: Math.max(15, Math.min(35, prev.thermal.coreTemperature + (Math.random() - 0.5) * 2)),
          radiatorEfficiency: Math.max(85, Math.min(100, prev.thermal.radiatorEfficiency + (Math.random() - 0.5) * 2)),
          heatShieldIntegrity: Math.max(
            95,
            Math.min(100, prev.thermal.heatShieldIntegrity + (Math.random() - 0.5) * 0.5),
          ),
          status:
            prev.thermal.coreTemperature > 30 || prev.thermal.radiatorEfficiency < 90
              ? "WARNING"
              : prev.thermal.coreTemperature > 35
                ? "CRITICAL"
                : "NOMINAL",
        },
        lifeSupportSystems: {
          ...prev.lifeSupportSystems,
          oxygenLevel: Math.max(90, Math.min(100, prev.lifeSupportSystems.oxygenLevel + (Math.random() - 0.5) * 1)),
          co2ScrubberEfficiency: Math.max(
            85,
            Math.min(100, prev.lifeSupportSystems.co2ScrubberEfficiency + (Math.random() - 0.5) * 2),
          ),
          waterRecycling: Math.max(
            80,
            Math.min(100, prev.lifeSupportSystems.waterRecycling + (Math.random() - 0.5) * 2),
          ),
          status:
            prev.lifeSupportSystems.oxygenLevel < 95 || prev.lifeSupportSystems.co2ScrubberEfficiency < 90
              ? "WARNING"
              : prev.lifeSupportSystems.oxygenLevel < 85
                ? "CRITICAL"
                : "NOMINAL",
        },
      }))
    }, 4000) // Increased interval to reduce update frequency

    return () => {
      isActive = false
      clearInterval(updateInterval)
    }
  }, []) // Empty dependency array is correct here

  const getStatusIcon = (status: "NOMINAL" | "WARNING" | "CRITICAL") => {
    switch (status) {
      case "NOMINAL":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "WARNING":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case "CRITICAL":
        return <XCircle className="h-4 w-4 text-red-500" />
    }
  }

  const getStatusColor = (status: "NOMINAL" | "WARNING" | "CRITICAL") => {
    switch (status) {
      case "NOMINAL":
        return "text-green-500"
      case "WARNING":
        return "text-yellow-500"
      case "CRITICAL":
        return "text-red-500"
    }
  }

  const criticalSystems = Object.entries(systemStatus).filter(([_, system]) => system.status === "CRITICAL")
  const warningSystems = Object.entries(systemStatus).filter(([_, system]) => system.status === "WARNING")

  return (
    <Card className="glass-border h-full">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-green-500" />
          System Status Monitoring
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Critical Alerts */}
        {criticalSystems.length > 0 && (
          <Alert className="border-red-500 bg-red-500/10">
            <XCircle className="h-4 w-4" />
            <AlertDescription className="text-red-400">
              Critical system failures detected: {criticalSystems.map(([name]) => name).join(", ")}
            </AlertDescription>
          </Alert>
        )}

        {/* Warning Alerts */}
        {warningSystems.length > 0 && criticalSystems.length === 0 && (
          <Alert className="border-yellow-500 bg-yellow-500/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-yellow-400">
              System warnings: {warningSystems.map(([name]) => name).join(", ")}
            </AlertDescription>
          </Alert>
        )}

        {/* Power Systems */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Battery className="h-4 w-4 text-primary" />
              Power Systems
            </h4>
            <div className="flex items-center gap-1">
              {getStatusIcon(systemStatus.power.status)}
              <span className={`text-xs ${getStatusColor(systemStatus.power.status)}`}>
                {systemStatus.power.status}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-muted-foreground mb-1">Battery Level</p>
              <Progress value={systemStatus.power.batteryLevel} className="h-2 mb-1" />
              <p className="font-mono">{systemStatus.power.batteryLevel.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Solar Panel Efficiency</p>
              <Progress value={systemStatus.power.solarPanelEfficiency} className="h-2 mb-1" />
              <p className="font-mono">{systemStatus.power.solarPanelEfficiency.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Power Consumption</p>
              <p className="font-mono">{systemStatus.power.powerConsumption.toFixed(1)} kW</p>
            </div>
          </div>
        </div>

        {/* Propulsion Systems */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Fuel className="h-4 w-4 text-blue-500" />
              Propulsion
            </h4>
            <div className="flex items-center gap-1">
              {getStatusIcon(systemStatus.propulsion.status)}
              <span className={`text-xs ${getStatusColor(systemStatus.propulsion.status)}`}>
                {systemStatus.propulsion.status}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-muted-foreground mb-1">Fuel Level</p>
              <Progress value={systemStatus.propulsion.fuelLevel} className="h-2 mb-1" />
              <p className="font-mono">{systemStatus.propulsion.fuelLevel.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Thruster Status</p>
              <Badge variant="outline" className="text-xs">
                {systemStatus.propulsion.thrusterStatus}
              </Badge>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Engine Temperature</p>
              <p className="font-mono">{systemStatus.propulsion.engineTemperature.toFixed(0)}K</p>
            </div>
          </div>
        </div>

        {/* Communication Systems */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Radio className="h-4 w-4 text-purple-500" />
              Communication
            </h4>
            <div className="flex items-center gap-1">
              {getStatusIcon(systemStatus.communication.status)}
              <span className={`text-xs ${getStatusColor(systemStatus.communication.status)}`}>
                {systemStatus.communication.status}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-muted-foreground mb-1">Signal Strength</p>
              <Progress value={systemStatus.communication.signalStrength} className="h-2 mb-1" />
              <p className="font-mono">{systemStatus.communication.signalStrength.toFixed(0)}%</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Data Rate</p>
              <p className="font-mono">{systemStatus.communication.dataRate.toFixed(1)} Mbps</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Antenna Status</p>
              <Badge variant="outline" className="text-xs">
                {systemStatus.communication.antennaStatus}
              </Badge>
            </div>
          </div>
        </div>

        {/* Navigation Systems */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Satellite className="h-4 w-4 text-cyan-500" />
              Navigation
            </h4>
            <div className="flex items-center gap-1">
              {getStatusIcon(systemStatus.navigation.status)}
              <span className={`text-xs ${getStatusColor(systemStatus.navigation.status)}`}>
                {systemStatus.navigation.status}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-muted-foreground mb-1">GPS Accuracy</p>
              <p className="font-mono">{systemStatus.navigation.gpsAccuracy.toFixed(1)}m</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">IMU Status</p>
              <Badge variant="outline" className="text-xs">
                {systemStatus.navigation.imuStatus}
              </Badge>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Star Tracker</p>
              <Badge variant="outline" className="text-xs">
                {systemStatus.navigation.starTrackerStatus}
              </Badge>
            </div>
          </div>
        </div>

        {/* Life Support Systems */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-500" />
              Life Support
            </h4>
            <div className="flex items-center gap-1">
              {getStatusIcon(systemStatus.lifeSupportSystems.status)}
              <span className={`text-xs ${getStatusColor(systemStatus.lifeSupportSystems.status)}`}>
                {systemStatus.lifeSupportSystems.status}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-muted-foreground mb-1">Oxygen Level</p>
              <Progress value={systemStatus.lifeSupportSystems.oxygenLevel} className="h-2 mb-1" />
              <p className="font-mono">{systemStatus.lifeSupportSystems.oxygenLevel.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">CO₂ Scrubber</p>
              <Progress value={systemStatus.lifeSupportSystems.co2ScrubberEfficiency} className="h-2 mb-1" />
              <p className="font-mono">{systemStatus.lifeSupportSystems.co2ScrubberEfficiency.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Water Recycling</p>
              <Progress value={systemStatus.lifeSupportSystems.waterRecycling} className="h-2 mb-1" />
              <p className="font-mono">{systemStatus.lifeSupportSystems.waterRecycling.toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
