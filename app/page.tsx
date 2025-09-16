import { MissionControlHeader } from "@/components/mission-control-header"
import { TrajectoryVisualization } from "@/components/trajectory-visualization"
import { SpaceWeatherPanel } from "@/components/space-weather-panel"
import { AIDecisionLogs } from "@/components/ai-decision-logs"
import { SystemStatusPanel } from "@/components/system-status-panel"
import { MissionClock } from "@/components/mission-clock"
import { AINetworkVisualization } from "@/components/ai-neural-network"
import { QuantumCommunication } from "@/components/quantum-communication"
import { MultiMissionHub } from "@/components/multi-mission-hub"
import { OrbitalMechanicsCalculator } from "@/components/orbital-mechanics-calculator"

export const dynamic = "force-static"

export default function Page() {
  return (
    <main className="min-h-screen bg-slate-950 text-white space-grid">
      <MissionControlHeader />

      <div className="container mx-auto px-4 py-6">
        {/* Mission Status Bar */}
        <div className="mb-6">
          <MissionClock />
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Central Trajectory Visualization */}
          <div className="lg:col-span-2">
            <TrajectoryVisualization />
          </div>

          {/* AI Decision Logs */}
          <div className="lg:col-span-1">
            <AIDecisionLogs />
          </div>
        </div>

        {/* Advanced AI Systems Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <AINetworkVisualization />
          <QuantumCommunication />
        </div>

        {/* Mission Coordination Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <MultiMissionHub />
          <OrbitalMechanicsCalculator />
        </div>

        {/* Bottom Panel Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Space Weather Monitoring */}
          <SpaceWeatherPanel />

          {/* System Status */}
          <SystemStatusPanel />
        </div>
      </div>
    </main>
  )
}
