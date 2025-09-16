import type React from "react"
import "./globals.css"
import type { Metadata } from "next"
import { DM_Sans } from "next/font/google"
import dynamic from "next/dynamic"

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: "ODIN - Optimal Dynamic Interplanetary Navigator",
  description:
    "Advanced AI system for autonomous spacecraft trajectory planning and real-time hazard detection for Earth-to-Moon missions.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const ThreeBackground = dynamic(() => import("../components/three-background"), {
    ssr: false,
  })
  const AuroraBackground = dynamic(() => import("../components/aurora-background"), {
    ssr: false,
  })
  const NoiseOverlay = dynamic(() => import("../components/noise-overlay"), {
    ssr: false,
  })
  const OrbitsBackground = dynamic(() => import("../components/orbits-background"), {
    ssr: false,
  })
  const CursorTrail = dynamic(() => import("../components/cursor-trail"), {
    ssr: false,
  })
  const AudioReactive = dynamic(() => import("../components/audio-reactive"), {
    ssr: false,
  })
  const ScrollReveals = dynamic(() => import("../components/scroll-reveals"), {
    ssr: false,
  })
  return (
    <html lang="en" className={dmSans.className}>
      <body className="dark">
        <AuroraBackground />
        <ThreeBackground />
        <OrbitsBackground />
        <NoiseOverlay />
        <CursorTrail />
        <AudioReactive />
        <ScrollReveals />
        {children}
      </body>
    </html>
  )
}
