"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SettingsIcon, BellIcon, HelpCircleIcon, SatelliteIcon } from "@/components/icons/space-icons"

export function MissionControlHeader() {
  return (
    <header className="liquid-glass-header border-b border-primary/20 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* ODIN Logo and Title */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <SatelliteIcon className="h-8 w-8 text-primary trajectory-glow" />
            <div>
              <h1 className="text-2xl font-bold text-slate-100">ODIN</h1>
              <p className="text-sm text-slate-300">Optimal Dynamic Interplanetary Navigator</p>
            </div>
          </div>
          <Badge variant="outline" className="border-primary text-slate-100 bg-primary/80">
            OPERATIONAL
          </Badge>
        </div>

        {/* Mission Info */}
        <div className="hidden md:flex items-center gap-6">
          <div className="text-right">
            <p className="text-sm text-slate-400">Current Mission</p>
            <p className="font-semibold text-slate-100">ARTEMIS-7 Earth-Moon Transit</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-400">Mission Phase</p>
            <p className="font-semibold text-primary">Trans-Lunar Injection</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-slate-300 hover:text-white hover:bg-primary/20">
            <BellIcon className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-300 hover:text-white hover:bg-primary/20">
            <SettingsIcon className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-300 hover:text-white hover:bg-primary/20">
            <HelpCircleIcon className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
