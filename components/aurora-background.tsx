"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"
import type { WebGLRenderer, Scene, OrthographicCamera, Mesh, ShaderMaterial, PlaneGeometry, Vector2 } from "three"

export default function AuroraBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const rendererRef = useRef<WebGLRenderer | null>(null)
  const sceneRef = useRef<Scene | null>(null)
  const cameraRef = useRef<OrthographicCamera | null>(null)
  const meshRef = useRef<Mesh | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    rendererRef.current = renderer
    container.appendChild(renderer.domElement)

    const geometry: PlaneGeometry = new THREE.PlaneGeometry(2, 2)
    const uniforms = {
      u_time: { value: 0 },
      u_resolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) as Vector2 },
      u_primary: { value: new THREE.Color(0x22d3ee) },
      u_accent: { value: new THREE.Color(0xd946ef) },
      u_bg: { value: new THREE.Color(0x0f172a) },
    }

    const material: ShaderMaterial = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 v_uv;
        void main() {
          v_uv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 v_uv;
        uniform vec2 u_resolution;
        uniform float u_time;
        uniform vec3 u_primary;
        uniform vec3 u_accent;
        uniform vec3 u_bg;

        float noise(vec3 p){
          return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453);
        }

        float fbm(vec3 p){
          float value = 0.0;
          float amplitude = 0.5;
          for(int i=0;i<5;i++){
            value += noise(p) * amplitude;
            p *= 2.0;
            amplitude *= 0.5;
          }
          return value;
        }

        void main() {
          vec2 uv = (gl_FragCoord.xy / u_resolution.xy);
          uv.y = 1.0 - uv.y;

          vec3 col = u_bg;
          vec2 p = uv * 2.0 - 1.0;
          p.x *= u_resolution.x / u_resolution.y;

          float t = u_time * 0.08;
          float layer1 = fbm(vec3(p * 1.2 + vec2(0.0, t), t));
          float layer2 = fbm(vec3(p * 2.1 + vec2(t * -0.7, 0.0), t*0.8));
          float mask = smoothstep(0.18, 0.78, layer1) * 0.75 + smoothstep(0.28, 0.88, layer2) * 0.35;

          vec3 aurora = mix(u_primary, u_accent, layer2);
          col = mix(col, aurora, mask * 0.55);

          // soft vignette
          float d = length(p * 0.85);
          col *= smoothstep(1.2, 0.2, d);

          gl_FragColor = vec4(col, 0.72);
        }
      `,
    })

    const mesh = new THREE.Mesh(geometry, material)
    meshRef.current = mesh
    scene.add(mesh)

    const handleResize = () => {
      if (!container || !rendererRef.current) return
      const w = container.clientWidth
      const h = container.clientHeight
      rendererRef.current.setSize(w, h)
      ;(material.uniforms.u_resolution.value as Vector2).set(w, h)
    }
    window.addEventListener("resize", handleResize)

    const tick = () => {
      if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return
      material.uniforms.u_time.value += 1.2
      rendererRef.current.render(sceneRef.current, cameraRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }
    tick()

    handleResize()

    return () => {
      window.removeEventListener("resize", handleResize)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (rendererRef.current) {
        rendererRef.current.dispose()
        const canvas = rendererRef.current.domElement
        if (canvas && canvas.parentElement) canvas.parentElement.removeChild(canvas)
      }
      material.dispose()
      geometry.dispose()
    }
  }, [])

  return (
    <div ref={containerRef} className="pointer-events-none fixed inset-0 -z-20 select-none" />
  )
}


