"use client"

import { useEffect } from "react"

export default function AudioReactive() {
  useEffect(() => {
    let audioContext: AudioContext | null = null
    let analyser: AnalyserNode | null = null
    let raf: number | null = null

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
        const source = audioContext.createMediaStreamSource(stream)
        analyser = audioContext.createAnalyser()
        analyser.fftSize = 256
        source.connect(analyser)
        const data = new Uint8Array(analyser.frequencyBinCount)

        const tick = () => {
          if (!analyser) return
          analyser.getByteFrequencyData(data)
          let sum = 0
          for (let i = 0; i < data.length; i++) sum += data[i]
          const avg = sum / data.length
          const intensity = Math.min(1, avg / 140)
          document.documentElement.style.setProperty("--audio-intensity", String(intensity))
          raf = requestAnimationFrame(tick)
        }
        tick()
      } catch {
        // If mic denied, degrade gracefully
        document.documentElement.style.setProperty("--audio-intensity", "0")
      }
    }

    start()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      if (audioContext) audioContext.close()
    }
  }, [])

  return null
}


