"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"
import type { Scene, WebGLRenderer, PerspectiveCamera, LineLoop } from "three"

export default function OrbitsBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const rendererRef = useRef<WebGLRenderer | null>(null)
  const sceneRef = useRef<Scene | null>(null)
  const cameraRef = useRef<PerspectiveCamera | null>(null)
  const ringsRef = useRef<LineLoop[]>([])
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0f172a, 0.0008)
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      4000
    )
    camera.position.set(0, 0, 600)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    rendererRef.current = renderer
    container.appendChild(renderer.domElement)

    // Create multiple elliptical orbit rings
    const ringCount = 7
    const baseRadius = 120
    for (let i = 0; i < ringCount; i++) {
      const r = baseRadius + i * 50
      const points: THREE.Vector3[] = []
      const segments = 256
      const eccentricity = 0.2 + (i / ringCount) * 0.5
      for (let j = 0; j <= segments; j++) {
        const a = (j / segments) * Math.PI * 2
        const x = Math.cos(a) * r
        const y = Math.sin(a) * r * (1.0 - eccentricity)
        const z = Math.sin(a * 2.0) * 10 * (i + 1) * 0.2
        points.push(new THREE.Vector3(x, y, z))
      }
      const geometry = new THREE.BufferGeometry().setFromPoints(points)
      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color().setHSL(0.55 + i * 0.06, 0.6, 0.6),
        transparent: true,
        opacity: 0.35,
        linewidth: 1,
      })
      const ring = new THREE.LineLoop(geometry, material)
      ring.rotation.x = Math.random() * 0.6 - 0.3
      ring.rotation.y = Math.random() * 0.6 - 0.3
      scene.add(ring)
      ringsRef.current.push(ring)
    }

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

    // Mouse interaction -> rotate camera target subtly
    const mouse = new THREE.Vector2(0, 0)
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener("mousemove", onMouseMove)

    const tick = () => {
      if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return
      ringsRef.current.forEach((ring, idx) => {
        ring.rotation.z += 0.0008 + idx * 0.0002
        ring.rotation.x += 0.0002
        ring.position.x = mouse.x * 10
        ring.position.y = -mouse.y * 6
      })
      rendererRef.current.render(sceneRef.current, cameraRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }
    tick()

    handleResize()

    return () => {
      window.removeEventListener("resize", handleResize)
      window.removeEventListener("mousemove", onMouseMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      ringsRef.current.forEach((ring) => {
        if (ring.geometry) ring.geometry.dispose()
        // line basic material has dispose
        // @ts-ignore
        if (ring.material && ring.material.dispose) ring.material.dispose()
      })
      if (rendererRef.current) {
        rendererRef.current.dispose()
        const canvas = rendererRef.current.domElement
        if (canvas && canvas.parentElement) canvas.parentElement.removeChild(canvas)
      }
    }
  }, [])

  return <div ref={containerRef} className="pointer-events-none fixed inset-0 -z-15 select-none" />
}


