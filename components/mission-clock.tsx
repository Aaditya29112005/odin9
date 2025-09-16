"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ClockIcon, CalendarIcon, ZapIcon } from "@/components/icons/space-icons"

export function MissionClock() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [missionTime, setMissionTime] = useState("T+00:00:00")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const timer = setInterval(() => {
      setCurrentTime(new Date())
      // Simulate mission elapsed time
      const now = Date.now()
      const elapsed = Math.floor((now % 86400000) / 1000) // Reset daily for demo
      const hours = Math.floor(elapsed / 3600)
      const minutes = Math.floor((elapsed % 3600) / 60)
      const seconds = elapsed % 60
      setMissionTime(
        `T+${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
      )
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <Card className="glass-border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <ClockIcon className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-slate-400">UTC Time</p>
              <p className="font-mono text-lg font-semibold text-slate-100" suppressHydrationWarning>
                {mounted ? currentTime.toUTCString().split(" ")[4] : "--:--:--"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-accent" />
            <div>
              <p className="text-sm text-slate-400">Mission Elapsed Time</p>
              <p className="font-mono text-lg font-semibold text-accent" suppressHydrationWarning>
                {mounted ? missionTime : "T+00:00:00"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Badge variant="outline" className="border-green-500 text-slate-100 bg-green-600/80">
            <ZapIcon className="h-3 w-3 mr-1" />
            All Systems Nominal
          </Badge>
          <div className="text-right">
            <p className="text-sm text-slate-400">Next Maneuver</p>
            <p className="font-semibold text-slate-100">LOI Burn in 14:23:45</p>
          </div>
        </div>
      </div>
    </Card>
  )
}
