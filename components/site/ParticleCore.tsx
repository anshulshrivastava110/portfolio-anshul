"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

export const SHAPES = ["NEURAL CORE", "DEEP NETWORK", "ARTIFICIAL INTELLIGENCE", "DATA HELIX"] as const
export type ShapeName = (typeof SHAPES)[number]

const HOLD_MS = 3800
const MORPH_MS = 2200

// ---------- shape generators: each returns count * 3 floats ----------

function sphere(count: number): Float32Array {
  const out = new Float32Array(count * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const inner = Math.random() < 0.18
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const th = golden * i
    const rad = inner ? Math.random() * 1.3 : 1.6 + (Math.random() - 0.5) * 0.08
    out[i * 3] = Math.cos(th) * r * rad
    out[i * 3 + 1] = y * rad
    out[i * 3 + 2] = Math.sin(th) * r * rad
  }
  return out
}

function network(count: number): Float32Array {
  const out = new Float32Array(count * 3)
  const layers = [4, 7, 7, 5, 3]
  const nodes: [number, number][][] = layers.map((n, li) => {
    const x = -2.1 + (li * 4.2) / (layers.length - 1)
    return Array.from({ length: n }, (_, k) => [x, (k - (n - 1) / 2) * 0.55] as [number, number])
  })
  const edges: [[number, number], [number, number]][] = []
  for (let l = 0; l < nodes.length - 1; l++)
    for (const a of nodes[l]) for (const b of nodes[l + 1]) edges.push([a, b])
  const allNodes = nodes.flat()
  for (let i = 0; i < count; i++) {
    let x: number, y: number, z: number
    if (Math.random() < 0.38) {
      const [nx, ny] = allNodes[Math.floor(Math.random() * allNodes.length)]
      const u = Math.random() * Math.PI * 2
      const v = Math.acos(2 * Math.random() - 1)
      const r = 0.11 * Math.cbrt(Math.random())
      x = nx + r * Math.sin(v) * Math.cos(u)
      y = ny + r * Math.sin(v) * Math.sin(u)
      z = r * Math.cos(v)
    } else {
      const [[ax, ay], [bx, by]] = edges[Math.floor(Math.random() * edges.length)]
      const t = Math.random()
      x = ax + (bx - ax) * t
      y = ay + (by - ay) * t
      z = (Math.random() - 0.5) * 0.03
    }
    out[i * 3] = x
    out[i * 3 + 1] = y
    out[i * 3 + 2] = z
  }
  return out
}

function text(count: number, label: string): Float32Array {
  const out = new Float32Array(count * 3)
  const w = 600
  const h = 300
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const ctx = c.getContext("2d")!
  ctx.fillStyle = "#fff"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.font = "800 260px system-ui, -apple-system, Segoe UI, sans-serif"
  ctx.fillText(label, w / 2, h / 2 + 10)
  const data = ctx.getImageData(0, 0, w, h).data
  const pts: number[] = []
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2) if (data[(y * w + x) * 4 + 3] > 128) pts.push(x, y)
  const n = pts.length / 2
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * n)
    out[i * 3] = ((pts[k * 2] + Math.random() * 2) / w - 0.5) * 4.4
    out[i * 3 + 1] = -((pts[k * 2 + 1] + Math.random() * 2) / h - 0.5) * 2.2
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.25
  }
  return out
}

function helix(count: number): Float32Array {
  const out = new Float32Array(count * 3)
  const turns = 2.2
  for (let i = 0; i < count; i++) {
    const t = Math.random()
    const y = (t - 0.5) * 3.6
    const ang = t * Math.PI * 2 * turns
    let x: number, z: number
    if (Math.random() < 0.72) {
      const off = Math.random() < 0.5 ? 0 : Math.PI
      const j = 0.05
      x = Math.cos(ang + off) * 0.85 + (Math.random() - 0.5) * j
      z = Math.sin(ang + off) * 0.85 + (Math.random() - 0.5) * j
    } else {
      const rung = Math.round(t * 26) / 26
      const ra = rung * Math.PI * 2 * turns
      const s = Math.random() * 2 - 1
      x = Math.cos(ra) * 0.85 * s
      z = Math.sin(ra) * 0.85 * s
      out[i * 3 + 1] = (rung - 0.5) * 3.6
      out[i * 3] = x
      out[i * 3 + 2] = z
      continue
    }
    out[i * 3] = x
    out[i * 3 + 1] = y
    out[i * 3 + 2] = z
  }
  return out
}

function scatter(count: number): Float32Array {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count * 3; i++) out[i] = (Math.random() - 0.5) * 14
  return out
}

// ---------- shaders ----------

const vertex = /* glsl */ `
  attribute vec3 aTarget;
  attribute float aRand;
  uniform float uMorph;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uMouse;
  varying float vGlow;
  varying float vRand;

  void main() {
    float m = clamp(uMorph * 1.4 - aRand * 0.4, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    vec3 p = mix(position, aTarget, m);
    float mid = sin(m * 3.14159);
    p += normalize(p + 0.0001) * mid * 0.45 * (aRand - 0.35);
    p += 0.018 * vec3(sin(uTime * 1.3 + aRand * 40.0), cos(uTime * 1.1 + aRand * 30.0), sin(uTime * 0.9 + aRand * 20.0));

    vec4 world = modelMatrix * vec4(p, 1.0);
    vec2 d = world.xy - uMouse.xy;
    float dist = length(d);
    float push = smoothstep(0.95, 0.0, dist);
    world.xy += normalize(d + 0.0001) * push * 0.5;
    vGlow = push;
    vRand = aRand;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.45 + aRand * 0.9) / -mv.z;
  }
`

const fragment = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uBase;
  varying float vGlow;
  varying float vRand;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = pow(smoothstep(0.5, 0.0, d), 1.5);
    vec3 col = mix(uBase, uAccent, step(0.7, vRand));
    col = mix(col, uAccent, vGlow);
    gl_FragColor = vec4(col, a * (0.6 + vGlow * 0.4));
  }
`

// ---------- component ----------

export default function ParticleCore({
  onShape,
  shape: controlled,
  start,
  density = 1,
  showRings = true,
}: {
  onShape?: (s: ShapeName) => void
  /** When set, the core holds this shape and morphs only when it changes. */
  shape?: ShapeName
  /** Shape shown first when the core is left to cycle by itself. */
  start?: ShapeName
  /** Multiplier on the particle count. */
  density?: number
  showRings?: boolean
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const onShapeRef = useRef(onShape)
  onShapeRef.current = onShape
  const controlledRef = useRef(controlled)
  controlledRef.current = controlled

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const count = Math.round((window.innerWidth < 768 ? 4500 : 9000) * density)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" })
    } catch {
      return // no WebGL: the hero still works without the visual
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    host.appendChild(renderer.domElement)
    renderer.domElement.style.display = "block"

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(0, 0, 6.2)

    const builders: Record<ShapeName, () => Float32Array> = {
      "NEURAL CORE": () => sphere(count),
      "DEEP NETWORK": () => network(count),
      "ARTIFICIAL INTELLIGENCE": () => text(count, "AI"),
      "DATA HELIX": () => helix(count),
    }
    const cache = new Map<ShapeName, Float32Array>()
    const shape = (name: ShapeName) => {
      if (!cache.has(name)) cache.set(name, builders[name]())
      return cache.get(name)!
    }

    const geo = new THREE.BufferGeometry()
    const rand = new Float32Array(count)
    for (let i = 0; i < count; i++) rand[i] = Math.random()
    const first = controlledRef.current ?? start ?? SHAPES[0]
    geo.setAttribute("position", new THREE.BufferAttribute(reduced ? shape(first).slice() : scatter(count), 3))
    geo.setAttribute("aTarget", new THREE.BufferAttribute(shape(first).slice(), 3))
    geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 1))

    const uniforms = {
      uMorph: { value: reduced ? 1 : 0 },
      uTime: { value: 0 },
      uSize: { value: 26 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uAccent: { value: new THREE.Color("#ff1f1f") },
      uBase: { value: new THREE.Color("#b9bab4") },
    }
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const points = new THREE.Points(geo, mat)
    points.frustumCulled = false

    const group = new THREE.Group()
    group.add(points)

    // Thin orbit rings for a HUD feel
    const ringMat = new THREE.LineBasicMaterial({ color: "#ff1f1f", transparent: true, opacity: 0.14 })
    const rings: THREE.LineLoop[] = []
    for (const [r, tilt] of [
      [2.35, 1.2],
      [2.6, -0.5],
    ] as const) {
      const pts: THREE.Vector3[] = []
      for (let k = 0; k < 160; k++) {
        const a = (k / 160) * Math.PI * 2
        pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0))
      }
      const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), ringMat)
      ring.rotation.x = tilt
      rings.push(ring)
      if (showRings) scene.add(ring)
    }
    scene.add(group)

    // ----- sizing -----
    const resize = () => {
      const { width, height } = host.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      renderer.domElement.style.width = `${width}px`
      renderer.domElement.style.height = `${height}px`
      camera.aspect = width / height
      camera.position.z = width < 520 ? 7.4 : 6.2
      camera.updateProjectionMatrix()
      if (reduced) renderer.render(scene, camera)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    // ----- pointer -> world point on z=0 plane -----
    const ndc = new THREE.Vector2(9, 9)
    const target = new THREE.Vector3(99, 99, 0)
    const tilt = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      const v = new THREE.Vector3(ndc.x, ndc.y, 0.5).unproject(camera).sub(camera.position).normalize()
      const dist = -camera.position.z / v.z
      target.copy(camera.position).add(v.multiplyScalar(dist))
      tilt.x = THREE.MathUtils.clamp(ndc.y, -1, 1) * 0.25
      tilt.y = THREE.MathUtils.clamp(ndc.x, -1, 1) * 0.35
    }
    const onLeave = () => target.set(99, 99, 0)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)

    onShapeRef.current?.(first)
    if (reduced) {
      renderer.render(scene, camera)
      return () => {
        ro.disconnect()
        window.removeEventListener("pointermove", onMove)
        document.documentElement.removeEventListener("pointerleave", onLeave)
        geo.dispose()
        mat.dispose()
        ringMat.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
    }

    // ----- animation loop -----
    let shapeIdx = SHAPES.indexOf(first)
    let phase: "morph" | "hold" = "morph"
    let phaseStart = performance.now()
    let frame = 0
    let visible = true
    const clock = new THREE.Clock()

    const advance = (to?: number) => {
      const pos = geo.getAttribute("position") as THREE.BufferAttribute
      const tgt = geo.getAttribute("aTarget") as THREE.BufferAttribute
      ;(pos.array as Float32Array).set(tgt.array as Float32Array)
      pos.needsUpdate = true
      shapeIdx = to ?? (shapeIdx + 1) % SHAPES.length
      ;(tgt.array as Float32Array).set(shape(SHAPES[shapeIdx]))
      tgt.needsUpdate = true
      uniforms.uMorph.value = 0
      onShapeRef.current?.(SHAPES[shapeIdx])
    }

    const loop = () => {
      frame = requestAnimationFrame(loop)
      if (!visible) return
      const now = performance.now()
      const t = clock.getElapsedTime()
      uniforms.uTime.value = t

      if (phase === "morph") {
        uniforms.uMorph.value = Math.min(1, (now - phaseStart) / MORPH_MS)
        if (uniforms.uMorph.value >= 1) {
          phase = "hold"
          phaseStart = now
        }
      } else if (controlledRef.current) {
        const want = SHAPES.indexOf(controlledRef.current)
        if (want !== shapeIdx) {
          advance(want)
          phase = "morph"
          phaseStart = now
        }
      } else if (now - phaseStart > HOLD_MS) {
        advance()
        phase = "morph"
        phaseStart = now
      }

      uniforms.uMouse.value.lerp(target, 0.15)
      group.rotation.y += (Math.sin(t * 0.3) * 0.45 + tilt.y - group.rotation.y) * 0.04
      group.rotation.x += (tilt.x - group.rotation.x) * 0.04
      rings[0].rotation.z = t * 0.12
      rings[1].rotation.z = -t * 0.08
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(loop)

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(host)

    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      geo.dispose()
      mat.dispose()
      ringMat.dispose()
      rings.forEach((r) => r.geometry.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={hostRef} className="absolute inset-0" aria-hidden />
}
