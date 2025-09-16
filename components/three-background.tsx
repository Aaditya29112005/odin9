"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"
import type { WebGLRenderer, Scene, PerspectiveCamera, Points } from "three"

type ThreeBackgroundProps = {
  className?: string
}

export default function ThreeBackground({ className }: ThreeBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const rendererRef = useRef<WebGLRenderer | null>(null)
  const sceneRef = useRef<Scene | null>(null)
  const cameraRef = useRef<PerspectiveCamera | null>(null)
  const starfieldRef = useRef<Points | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      2000
    )
    camera.position.z = 400
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    rendererRef.current = renderer
    container.appendChild(renderer.domElement)

    // Starfield geometry
    const starCount = 4000
    const positions = new Float32Array(starCount * 3)
    const colors = new Float32Array(starCount * 3)
    const color = new THREE.Color()

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3
      positions[i3 + 0] = (Math.random() - 0.5) * 2000
      positions[i3 + 1] = (Math.random() - 0.5) * 2000
      positions[i3 + 2] = (Math.random() - 0.5) * 2000

      // Slightly bluish-white distribution
      const hue = 0.55 + Math.random() * 0.1
      const sat = 0.2 + Math.random() * 0.2
      const light = 0.7 + Math.random() * 0.3
      color.setHSL(hue, sat, light)
      colors[i3 + 0] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: 1.6,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    })

    const starfield = new THREE.Points(geometry, material)
    starfieldRef.current = starfield
    scene.add(starfield)

    // Add subtle fog for depth
    scene.fog = new THREE.FogExp2(0x030712, 0.0006)

    // Resize handling
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return
      const width = container.clientWidth
      const height = container.clientHeight
      rendererRef.current.setSize(width, height)
      cameraRef.current.aspect = width / height
      cameraRef.current.updateProjectionMatrix()
    }
    window.addEventListener("resize", handleResize)

    // Mouse parallax
    const mouse = new THREE.Vector2(0, 0)
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener("mousemove", onMouseMove)

    // Animation loop
    const tick = () => {
      if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return

      // Slow rotation
      if (starfieldRef.current) {
        starfieldRef.current.rotation.y += 0.0008
        starfieldRef.current.rotation.x += 0.0002
        // Parallax
        starfieldRef.current.position.x = mouse.x * 10
        starfieldRef.current.position.y = -mouse.y * 10
      }

      rendererRef.current.render(sceneRef.current, cameraRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }
    tick()

    handleResize()

    return () => {
      window.removeEventListener("resize", handleResize)
      window.removeEventListener("mousemove", onMouseMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (rendererRef.current) {
        rendererRef.current.dispose()
        const canvas = rendererRef.current.domElement
        if (canvas && canvas.parentElement) {
          canvas.parentElement.removeChild(canvas)
        }
      }
      geometry.dispose()
      material.dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={
        "pointer-events-none fixed inset-0 -z-10 select-none" + (className ? ` ${className}` : "")
      }
    />
  )
}


