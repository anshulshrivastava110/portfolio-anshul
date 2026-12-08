"use client"

// One small floating diorama per project: textured, lit and tagged with what the software does there.
import { ContactShadows, Environment, Html, Lightformer, PresentationControls, RoundedBox } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import * as THREE from "three"
import Hologram, { HOLOGRAM_FOR } from "@/components/site/Hologram"

type V = [number, number, number]

/* ---------------- textures painted in the browser, nothing downloaded ---------------- */

const cache = new Map<string, THREE.CanvasTexture>()
function texture(key: string, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat: [number, number] = [1, 1]) {
  let t = cache.get(key)
  if (t) return t
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 512
  draw(canvas.getContext("2d")!, 512)
  t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.anisotropy = 8
  cache.set(key, t)
  return t
}
// fixed pseudo-random numbers, so every visit looks the same
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1) * 43758.5453
  return x - Math.floor(x)
}
const speckle = (g: CanvasRenderingContext2D, base: string, dots: string[], n: number, size: number) => {
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < n; i++) {
    g.fillStyle = dots[i % dots.length]
    g.globalAlpha = 0.15 + rnd(i) * 0.4
    g.fillRect(rnd(i + 1) * 512, rnd(i + 2) * 512, 1 + rnd(i + 3) * size, 1 + rnd(i + 4) * size)
  }
  g.globalAlpha = 1
}
const TEX = {
  wood: () =>
    texture("wood", (g) => {
      for (let p = 0; p < 8; p++) {
        g.fillStyle = ["#a8744a", "#b78457", "#9b6a43", "#b07d50"][p % 4]
        g.fillRect(p * 64, 0, 64, 512)
        g.strokeStyle = "rgba(70,40,18,0.35)"
        for (let i = 0; i < 14; i++) {
          const x = p * 64 + rnd(p * 20 + i) * 60
          g.beginPath()
          g.moveTo(x, 0)
          g.bezierCurveTo(x + 8, 170, x - 8, 340, x + 4, 512)
          g.stroke()
        }
        g.fillStyle = "rgba(40,22,10,0.55)"
        g.fillRect(p * 64, 0, 2, 512)
        g.fillRect(p * 64, rnd(p + 3) * 512, 64, 2)
      }
    }),
  concrete: () => texture("concrete", (g) => speckle(g, "#b3aea5", ["#8d887f", "#d2cec6", "#6f6b64"], 5000, 4), [1.5, 1.5]),
  asphalt: () => texture("asphalt", (g) => speckle(g, "#34353a", ["#55575e", "#222327", "#76787f"], 7000, 3), [3, 1.5]),
  cardboard: () => texture("cardboard", (g) => speckle(g, "#bb8a56", ["#8f6638", "#d3a876", "#7c5730"], 5000, 3)),
  soil: () => texture("soil", (g) => speckle(g, "#7a5841", ["#a67b57", "#4a3326", "#c49a70"], 4000, 9), [6, 1]),
  wall: () => texture("wall", (g) => speckle(g, "#e8e2d6", ["#d8d1c3", "#f4efe6"], 3000, 5)),
  paper: () =>
    texture("paper", (g) => {
      g.fillStyle = "#fbfaf6"
      g.fillRect(0, 0, 512, 512)
      g.fillStyle = "#e4572e"
      g.fillRect(40, 36, 250, 30)
      g.fillStyle = "#8b8b93"
      for (let i = 0; i < 7; i++) g.fillRect(40, 100 + i * 28, 300 + rnd(i) * 130, 9)
      g.strokeStyle = "#b9b9c1"
      g.lineWidth = 2
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) g.strokeRect(40 + c * 108, 316 + r * 32, 108, 32)
      g.fillStyle = "#8b8b93"
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) g.fillRect(50 + c * 108, 328 + r * 32, 40 + rnd(r * 4 + c) * 45, 8)
    }),
  label: () =>
    texture("label", (g) => {
      g.fillStyle = "#f8f6f0"
      g.fillRect(0, 0, 512, 512)
      g.fillStyle = "#111"
      g.font = "bold 54px sans-serif"
      g.fillText("PARCEL DESK", 40, 90)
      g.fillRect(40, 120, 432, 6)
      for (let i = 0; i < 3; i++) g.fillRect(40, 165 + i * 45, 240 + rnd(i) * 170, 16)
      let x = 40
      for (let i = 0; x < 470; i++) {
        const w = 4 + rnd(i) * 10
        g.fillRect(x, 320, w, 140)
        x += w + 4 + rnd(i + 9) * 7
      }
    }),
}

/* ---------------- building blocks ---------------- */

type Look = { c?: string; r?: number; m?: number; o?: number; e?: number; map?: THREE.Texture; coat?: number }
function Mat({ c = "#ffffff", r = 0.55, m = 0.05, o, e, map, coat }: Look) {
  const props = { color: c, roughness: r, metalness: m, map: map ?? null, transparent: o !== undefined, opacity: o ?? 1, emissive: e ? c : "#000000", emissiveIntensity: e ?? 0 }
  return coat ? <meshPhysicalMaterial {...props} clearcoat={coat} clearcoatRoughness={0.08} /> : <meshStandardMaterial {...props} />
}
function B({ p, s, rot, round = 0.015, ...look }: Look & { p: V; s: V; rot?: V; round?: number }) {
  return (
    <RoundedBox args={s} radius={Math.min(round, Math.min(...s) / 2.2)} smoothness={3} position={p} rotation={rot} castShadow receiveShadow>
      <Mat {...look} />
    </RoundedBox>
  )
}
function C({ p, r, top, h, rot, ...look }: Look & { p: V; r: number; top?: number; h: number; rot?: V }) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <cylinderGeometry args={[top ?? r, r, h, 40]} />
      <Mat {...look} />
    </mesh>
  )
}
function Ball({ p, r, ...look }: Look & { p: V; r: number }) {
  return (
    <mesh position={p} castShadow>
      <sphereGeometry args={[r, 32, 32]} />
      <Mat {...look} />
    </mesh>
  )
}
// a side profile pushed out to a width, with rounded edges
function Profile({ draw, width, bevel = 0.05, p = [0, 0, 0], ...look }: Look & { draw: (s: THREE.Shape) => void; width: number; bevel?: number; p?: V }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    draw(shape)
    const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel * 0.7, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24 })
    g.translate(0, 0, -(width - bevel * 2) / 2)
    return g
  }, [draw, width, bevel])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} position={p} castShadow receiveShadow>
      <Mat {...look} />
    </mesh>
  )
}

function Wheel({ p, r = 0.22 }: { p: V; r?: number }) {
  const spin = useRef<THREE.Group>(null)
  useFrame((_, d) => {
    if (spin.current) spin.current.rotation.z -= d * 3.5
  })
  const side = p[2] > 0 ? 1 : -1
  return (
    <group position={p}>
      <group ref={spin}>
        <mesh castShadow>
          <torusGeometry args={[r * 0.74, r * 0.27, 20, 40]} />
          <Mat c="#17171a" r={0.92} />
        </mesh>
        <C p={[0, 0, 0]} r={r * 0.55} h={0.1} c="#3a3d44" m={0.8} rot={[Math.PI / 2, 0, 0]} />
        {[0, 1, 2, 3, 4].map((i) => (
          <B
            key={i}
            p={[Math.cos((i * Math.PI * 2) / 5) * r * 0.27, Math.sin((i * Math.PI * 2) / 5) * r * 0.27, side * 0.062]}
            s={[r * 0.52, r * 0.13, 0.02]}
            c="#d9dde3"
            m={0.95}
            r={0.2}
            rot={[0, 0, (i * Math.PI * 2) / 5]}
          />
        ))}
        <Ball p={[0, 0, side * 0.07]} r={r * 0.13} c="#e8ebf0" m={0.95} />
      </group>
    </group>
  )
}

// a tag that floats beside the object it describes
function Tag({ p, children, hidden }: { p: V; children: ReactNode; hidden: boolean }) {
  if (hidden) return null
  return (
    <Html position={p} center zIndexRange={[8, 0]} style={{ pointerEvents: "none" }}>
      <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-black/85 px-2.5 py-1 text-[0.75rem] font-semibold text-white shadow-lg">
        <span className="bg-grad h-1.5 w-1.5 animate-pulse rounded-full" />
        {children}
      </div>
    </Html>
  )
}

function Person({ p, shirt }: { p: V; shirt: string }) {
  return (
    <group position={p}>
      <C p={[-0.025, 0.065, 0]} r={0.018} h={0.13} c="#2b3445" />
      <C p={[0.025, 0.065, 0]} r={0.018} h={0.13} c="#2b3445" />
      <C p={[0, 0.2, 0]} r={0.055} top={0.045} h={0.15} c={shirt} />
      <Ball p={[0, 0.32, 0]} r={0.045} c="#c68e6a" />
      <mesh position={[0, 0.345, 0]} castShadow>
        <sphereGeometry args={[0.055, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Mat c="#ffd23f" r={0.3} />
      </mesh>
    </group>
  )
}

type Props = { compact: boolean }

/* ---------------- the seven projects (ground is y = 0) ---------------- */

// Vestigia: a flat under construction, captured by a 360° camera
function Room({ compact }: Props) {
  const scan = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (scan.current) scan.current.position.y = 0.08 + ((Math.sin(clock.elapsedTime * 1.1) + 1) / 2) * 1.35
  })
  return (
    <group>
      <B p={[0, 0.03, 0]} s={[2.7, 0.06, 2.2]} map={TEX.wood()} r={0.35} />
      <B p={[0, 0.82, -1.14]} s={[2.78, 1.52, 0.1]} map={TEX.wall()} r={0.95} />
      <B p={[-1.39, 0.82, 0]} s={[0.1, 1.52, 2.2]} map={TEX.wall()} c="#e9e4da" r={0.95} />
      <B p={[0, 0.11, -1.08]} s={[2.7, 0.09, 0.03]} c="#ffffff" />
      {/* window */}
      <B p={[0.55, 0.95, -1.08]} s={[0.95, 0.72, 0.05]} c="#ffffff" />
      <B p={[0.55, 0.95, -1.06]} s={[0.86, 0.63, 0.04]} c="#a8d8f8" e={0.55} r={0.05} />
      <B p={[0.55, 0.95, -1.035]} s={[0.025, 0.63, 0.02]} c="#ffffff" />
      <B p={[0.55, 0.95, -1.035]} s={[0.86, 0.025, 0.02]} c="#ffffff" />
      {/* picture, rug, sofa */}
      <B p={[-0.7, 1.05, -1.08]} s={[0.55, 0.4, 0.04]} c="#2b2d33" />
      <B p={[-0.7, 1.05, -1.055]} s={[0.47, 0.32, 0.02]} c="#e2956a" />
      <B p={[-0.55, 0.07, -0.25]} s={[1.35, 0.02, 0.9]} c="#8a4a52" r={1} />
      <B p={[-0.6, 0.24, -0.76]} s={[1.15, 0.24, 0.55]} c="#35596e" r={1} round={0.09} />
      <B p={[-0.6, 0.5, -0.99]} s={[1.15, 0.42, 0.17]} c="#3d667d" r={1} round={0.08} />
      {[-1.18, -0.02].map((x) => (
        <B key={x} p={[x, 0.34, -0.76]} s={[0.16, 0.36, 0.57]} c="#3d667d" r={1} round={0.07} />
      ))}
      {[-0.87, -0.33].map((x) => (
        <B key={x} p={[x, 0.4, -0.72]} s={[0.5, 0.11, 0.42]} c="#4a7890" r={1} round={0.05} />
      ))}
      <B p={[-0.92, 0.55, -0.86]} s={[0.26, 0.24, 0.1]} c="#e0a458" r={1} round={0.05} rot={[-0.2, 0.2, 0.1]} />
      {/* plant */}
      <C p={[-1.12, 0.17, 0.72]} r={0.11} top={0.15} h={0.22} c="#c2704a" />
      {Array.from({ length: 9 }, (_, i) => (
        <Ball
          key={i}
          p={[-1.12 + (rnd(i) - 0.5) * 0.24, 0.36 + rnd(i + 5) * 0.3, 0.72 + (rnd(i + 9) - 0.5) * 0.24]}
          r={0.08 + rnd(i + 2) * 0.04}
          c={i % 2 ? "#3f7d4a" : "#4f9159"}
        />
      ))}
      {/* unfinished work */}
      {[0, 1, 2, 3, 4].map((i) => (
        <B key={i} p={[0.95, 0.085 + i * 0.045, 0.45]} s={[0.48, 0.038, 0.48]} map={TEX.concrete()} rot={[0, i * 0.06, 0]} r={0.25} />
      ))}
      <C p={[1.05, 0.21, -0.55]} r={0.15} h={0.3} c="#eef0f2" m={0.6} />
      <C p={[1.05, 0.365, -0.55]} r={0.13} h={0.012} c="#ff6a2b" />
      <B p={[0.72, 0.075, -0.4]} s={[0.34, 0.03, 0.07]} c="#2b2d33" rot={[0, 0.5, 0]} />
      {/* camera on tripod */}
      {[0, 2.1, 4.2].map((a) => (
        <C key={a} p={[0.12 + Math.cos(a) * 0.13, 0.38, 0.42 + Math.sin(a) * 0.13]} r={0.016} h={0.68} c="#26272c" m={0.8} rot={[Math.sin(a) * 0.37, 0, -Math.cos(a) * 0.37]} />
      ))}
      <B p={[0.12, 0.83, 0.42]} s={[0.17, 0.26, 0.13]} c="#1b1c20" m={0.5} r={0.25} round={0.06} />
      {[0.07, -0.07].map((z) => (
        <Ball key={z} p={[0.12, 0.87, 0.42 + z]} r={0.052} c="#14304f" m={0.9} />
      ))}
      <group ref={scan}>
        <mesh>
          <boxGeometry args={[2.7, 0.008, 2.2]} />
          <meshBasicMaterial color="#ff6a2b" transparent opacity={0.18} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, 1.1]}>
          <boxGeometry args={[2.7, 0.018, 0.018]} />
          <meshBasicMaterial color="#ff8a4d" />
        </mesh>
      </group>
      <Tag p={[0.12, 1.25, 0.42]} hidden={compact}>
        360° photo → Gemini
      </Tag>
      <Tag p={[1.0, 0.55, 0.75]} hidden={compact}>
        Tiling: pending
      </Tag>
    </group>
  )
}

// DPR: the day's reports on a desk, turned into data
function Reports({ compact }: Props) {
  const sheet = useRef<THREE.Group>(null)
  const bits = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (sheet.current) sheet.current.position.y = 0.55 + Math.sin(t * 1.4) * 0.06
    bits.current?.children.forEach((c, i) => {
      const k = (t * 0.35 + i / 14) % 1
      c.position.set(-0.35 + k * 1.4, 0.62 + Math.sin(k * Math.PI) * 0.65, 0.02 + (rnd(i) - 0.5) * 0.35)
      c.scale.setScalar(Math.sin(k * Math.PI))
    })
  })
  return (
    <group>
      <B p={[0, 0.07, 0]} s={[2.9, 0.14, 2.1]} map={TEX.wood()} c="#c9a98a" r={0.4} />
      <B p={[-0.55, 0.17, 0]} s={[1.3, 0.05, 1.75]} c="#6e4527" r={0.55} />
      {[0, 1, 2, 3].map((i) => (
        <B key={i} p={[-0.55, 0.2 + i * 0.014, 0.05]} s={[1.14, 0.01, 1.52]} c="#f1eee6" r={0.9} rot={[0, (rnd(i) - 0.5) * 0.14, 0]} />
      ))}
      <B p={[-0.55, 0.28, -0.76]} s={[0.46, 0.07, 0.14]} c="#d4d7dd" m={0.95} r={0.2} />
      <group ref={sheet} position={[-0.55, 0.55, 0.05]}>
        <mesh rotation={[-Math.PI / 2 + 0.18, 0, 0.08]} castShadow>
          <planeGeometry args={[1.05, 1.4]} />
          <meshStandardMaterial map={TEX.paper()} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* data leaving the page */}
      <group ref={bits}>
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i}>
            <boxGeometry args={[0.055, 0.055, 0.055]} />
            <meshBasicMaterial color={i % 2 ? "#ff6a2b" : "#ff3d81"} />
          </mesh>
        ))}
      </group>
      {/* phone showing the dashboard */}
      <group position={[0.9, 0.5, 0.1]} rotation={[-0.35, -0.45, 0]}>
        <B p={[0, 0.12, 0]} s={[0.68, 1.24, 0.07]} c="#14151a" m={0.7} r={0.25} round={0.1} />
        <B p={[0, 0.12, 0.04]} s={[0.6, 1.14, 0.008]} c="#0e1622" e={0.5} />
        {[0.38, 0.62, 0.45, 0.8].map((h, i) => (
          <B key={i} p={[-0.18 + i * 0.12, -0.28 + h * 0.2, 0.048]} s={[0.08, h * 0.4, 0.006]} c={i === 3 ? "#35e08a" : "#4aa8ff"} e={0.8} />
        ))}
        {[0.5, 0.36, 0.22].map((y, i) => (
          <B key={y} p={[-0.02 - i * 0.02, y, 0.048]} s={[0.44 - i * 0.05, 0.07, 0.006]} c={i ? "#253349" : "#ff6a2b"} e={0.6} />
        ))}
      </group>
      {/* mug and pen */}
      <C p={[0.45, 0.27, -0.72]} r={0.13} h={0.26} c="#e4572e" coat={1} />
      <C p={[0.45, 0.398, -0.72]} r={0.11} h={0.008} c="#3b2216" />
      <mesh position={[0.6, 0.27, -0.72]} rotation={[0, 0, 0]} castShadow>
        <torusGeometry args={[0.075, 0.024, 16, 32]} />
        <Mat c="#e4572e" coat={1} />
      </mesh>
      <C p={[0.25, 0.165, 0.72]} r={0.028} h={0.85} c="#23427a" m={0.6} rot={[Math.PI / 2, 0, 1.0]} />
      <Tag p={[-0.55, 1.15, 0]} hidden={compact}>
        PDF · photo · Excel
      </Tag>
      <Tag p={[0.95, 1.5, 0]} hidden={compact}>
        Structured by LLM
      </Tag>
    </group>
  )
}

// Specula: a tower going up, floor by floor
function Site({ compact }: Props) {
  const jib = useRef<THREE.Group>(null)
  const load = useRef<THREE.Group>(null)
  const drum = useRef<THREE.Group>(null)
  useFrame(({ clock }, d) => {
    if (jib.current) jib.current.rotation.y = Math.sin(clock.elapsedTime * 0.35) * 0.55
    if (load.current) load.current.position.y = -0.62 + Math.sin(clock.elapsedTime * 0.9) * 0.18
    if (drum.current) drum.current.rotation.y += d * 2.5
  })
  return (
    <group>
      <B p={[0, 0.025, 0]} s={[3, 0.05, 2.3]} map={TEX.concrete()} c="#b9a88f" r={1} />
      <group position={[-0.5, 0.05, -0.1]}>
        {[0, 1, 2, 3].map((f) => (
          <group key={f} position={[0, f * 0.42, 0]}>
            {[-0.6, 0, 0.6].map((x) => [-0.48, 0.48].map((z) => <B key={`${x}${z}`} p={[x, 0.19, z]} s={[0.08, 0.38, 0.08]} map={TEX.concrete()} r={0.85} />))}
            <B p={[0, 0.4, 0]} s={[1.42, 0.06, 1.16]} map={TEX.concrete()} c="#e3dfd8" r={0.8} />
            {f < 2 && (
              <>
                <B p={[0, 0.19, -0.49]} s={[1.2, 0.34, 0.025]} c="#6ba4cc" o={0.6} m={0.6} r={0.05} />
                <B p={[-0.61, 0.19, 0]} s={[0.025, 0.34, 0.96]} c="#a4573b" r={0.95} />
              </>
            )}
          </group>
        ))}
        {/* rebar waiting for the next floor */}
        {[-0.6, 0, 0.6].map((x) => [-0.48, 0.48].map((z) => <C key={`${x}${z}`} p={[x, 1.84, z]} r={0.009} h={0.2} c="#8a4a2e" m={0.7} />))}
        {/* scaffold */}
        {[-0.7, -0.35, 0, 0.35, 0.7].map((x) => (
          <C key={x} p={[x, 0.65, 0.68]} r={0.012} h={1.3} c="#c8ccd2" m={0.9} />
        ))}
        {[0.42, 0.84, 1.26].map((y) => (
          <B key={y} p={[0, y, 0.66]} s={[1.46, 0.02, 0.12]} c="#c9963f" r={0.8} />
        ))}
      </group>
      {/* tower crane */}
      <group position={[0.95, 0, -0.45]}>
        <B p={[0, 0.1, 0]} s={[0.34, 0.12, 0.34]} map={TEX.concrete()} />
        {[-0.065, 0.065].map((x) => [-0.065, 0.065].map((z) => <B key={`${x}${z}`} p={[x, 1.2, z]} s={[0.025, 2.1, 0.025]} c="#f5b021" m={0.4} r={0.35} />))}
        {Array.from({ length: 11 }, (_, i) => (
          <B key={i} p={[0, 0.3 + i * 0.18, 0.065]} s={[0.2, 0.014, 0.014]} c="#f5b021" m={0.4} rot={[0, 0, i % 2 ? 0.75 : -0.75]} />
        ))}
        <group ref={jib} position={[0, 2.28, 0]}>
          <B p={[-0.55, 0, 0]} s={[1.75, 0.06, 0.1]} c="#f5b021" m={0.4} r={0.35} />
          <B p={[-0.45, 0.1, 0]} s={[1.25, 0.018, 0.018]} c="#f5b021" rot={[0, 0, 0.13]} />
          <B p={[0.14, 0.02, 0]} s={[0.2, 0.18, 0.18]} c="#e9ebef" />
          <B p={[0.4, -0.03, 0]} s={[0.22, 0.17, 0.2]} map={TEX.concrete()} />
          <group ref={load} position={[-1.2, -0.62, 0]}>
            <C p={[0, 0.32, 0]} r={0.006} h={0.64} c="#2a2a2e" />
            <B p={[0, -0.03, 0]} s={[0.46, 0.07, 0.12]} c="#9c4527" m={0.6} r={0.4} />
          </group>
        </group>
      </group>
      {/* mixer, sand, people, cones */}
      <group position={[1.05, 0.28, 0.55]} rotation={[0, 0, -0.6]}>
        <group ref={drum}>
          <C p={[0, 0, 0]} r={0.17} top={0.09} h={0.3} c="#e4572e" m={0.4} />
          <B p={[0, 0, 0]} s={[0.35, 0.03, 0.03]} c="#33353a" />
        </group>
      </group>
      <mesh position={[0.4, 0.16, 0.85]} castShadow receiveShadow>
        <coneGeometry args={[0.28, 0.22, 24]} />
        <Mat c="#d0ad72" r={1} />
      </mesh>
      <Person p={[0.55, 0.05, 0.4]} shirt="#ff7a1a" />
      <Person p={[-1.3, 0.05, 0.75]} shirt="#c5f12e" />
      <Person p={[-0.4, 1.76, 0.05]} shirt="#ff7a1a" />
      <Tag p={[-0.5, 2.2, 0]} hidden={compact}>
        L4 · Slab casting
      </Tag>
      <Tag p={[-1.25, 0.65, 0.75]} hidden={compact}>
        Attendance ✓
      </Tag>
    </group>
  )
}

function Road() {
  const dash = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (dash.current) dash.current.position.x = -((clock.elapsedTime * 1.1) % 0.6)
  })
  return (
    <group>
      <B p={[0, 0.03, 0.05]} s={[3.2, 0.06, 1.6]} map={TEX.asphalt()} r={0.95} />
      <group ref={dash}>
        {[0, 1, 2, 3, 4].map((i) => (
          <B key={i} p={[-1.15 + i * 0.6, 0.062, 0.66]} s={[0.3, 0.004, 0.05]} c="#f1efe6" />
        ))}
      </group>
      <B p={[0, 0.062, -0.66]} s={[3.2, 0.004, 0.035]} c="#f5b021" />
      <B p={[0, 0.07, -0.92]} s={[3.2, 0.09, 0.16]} map={TEX.concrete()} />
    </group>
  )
}
function StreetLight({ p }: { p: V }) {
  return (
    <group position={p}>
      <C p={[0, 0.65, 0]} r={0.025} top={0.016} h={1.3} c="#5a5e66" m={0.8} />
      <B p={[0, 1.3, 0.14]} s={[0.05, 0.035, 0.32]} c="#5a5e66" m={0.8} />
      <B p={[0, 1.27, 0.27]} s={[0.1, 0.025, 0.1]} c="#ffe9a8" e={2.5} />
    </group>
  )
}

const carBody = (s: THREE.Shape) => {
  s.moveTo(1.04, 0.17)
  s.lineTo(0.94, 0.17)
  s.absarc(0.66, 0.2, 0.28, -0.1, Math.PI + 0.1, false)
  s.lineTo(-0.38, 0.17)
  s.absarc(-0.66, 0.2, 0.28, -0.1, Math.PI + 0.1, false)
  s.lineTo(-1.05, 0.2)
  s.lineTo(-1.06, 0.46)
  s.quadraticCurveTo(-1.02, 0.56, -0.8, 0.56)
  s.lineTo(0.5, 0.55)
  s.quadraticCurveTo(1.0, 0.5, 1.08, 0.36)
  s.lineTo(1.08, 0.2)
  s.closePath()
}
const carGlass = (s: THREE.Shape) => {
  s.moveTo(-0.82, 0.54)
  s.quadraticCurveTo(-0.62, 0.86, -0.42, 0.88)
  s.lineTo(0.08, 0.89)
  s.quadraticCurveTo(0.28, 0.87, 0.64, 0.54)
  s.closePath()
}
const carRoof = (s: THREE.Shape) => {
  s.moveTo(-0.52, 0.85)
  s.quadraticCurveTo(-0.44, 0.9, -0.3, 0.91)
  s.lineTo(0.08, 0.915)
  s.quadraticCurveTo(0.18, 0.9, 0.24, 0.86)
  s.closePath()
}

// Concierge: a guest pickup on its way, with its live location
function Car({ compact }: Props) {
  const body = useRef<THREE.Group>(null)
  const pin = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (body.current) body.current.position.y = 0.06 + Math.sin(t * 9) * 0.004
    if (pin.current) pin.current.position.y = 1.4 + Math.sin(t * 2.4) * 0.07
  })
  return (
    <group>
      <Road />
      <StreetLight p={[-1.3, 0.06, -0.9]} />
      <group ref={body} position={[0, 0.06, 0]}>
        <Profile draw={carBody} width={0.94} bevel={0.09} c="#c9d0da" m={0.75} r={0.28} coat={1} />
        <Profile draw={carGlass} width={0.8} bevel={0.07} c="#0e1a2a" m={0.9} r={0.04} coat={1} />
        <Profile draw={carRoof} width={0.8} bevel={0.06} c="#c9d0da" m={0.75} r={0.28} coat={1} />
        {[0.402, -0.402].map((z) => (
          <B key={z} p={[-0.17, 0.7, z]} s={[0.055, 0.32, 0.012]} c="#14161b" />
        ))}
        {[0.474, -0.474].map((z) => (
          <group key={z}>
            <B p={[-0.17, 0.37, z]} s={[0.006, 0.3, 0.004]} c="#6c727c" />
            <B p={[0.3, 0.37, z]} s={[0.006, 0.28, 0.004]} c="#6c727c" />
            <B p={[0.02, 0.48, z]} s={[0.11, 0.022, 0.012]} c="#e9edf2" m={0.95} r={0.15} />
            <B p={[-0.37, 0.48, z]} s={[0.11, 0.022, 0.012]} c="#e9edf2" m={0.95} r={0.15} />
            <B p={[0.55, 0.62, z * 1.08]} s={[0.1, 0.075, 0.09]} c="#c9d0da" m={0.75} r={0.28} round={0.03} />
          </group>
        ))}
        {[0.3, -0.3].map((z) => (
          <group key={z}>
            <B p={[1.12, 0.38, z]} s={[0.03, 0.075, 0.19]} c="#fff6d0" e={1.8} round={0.012} />
            <B p={[-1.115, 0.43, z]} s={[0.03, 0.08, 0.18]} c="#ff2a2a" e={1.2} />
          </group>
        ))}
        <B p={[1.13, 0.28, 0]} s={[0.012, 0.09, 0.3]} c="#17181c" />
        <B p={[-1.125, 0.3, 0]} s={[0.012, 0.1, 0.34]} c="#f5d33f" />
      </group>
      {[0.66, -0.66].map((x) => [0.43, -0.43].map((z) => <Wheel key={`${x}${z}`} p={[x, 0.28, z]} />))}
      <group ref={pin} position={[0, 1.4, 0]}>
        <Ball p={[0, 0, 0]} r={0.15} c="#ff6a2b" e={0.35} coat={1} />
        <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.1, 0.22, 32]} />
          <Mat c="#ff6a2b" e={0.35} />
        </mesh>
        <Ball p={[0, 0, 0.12]} r={0.055} c="#ffffff" e={0.4} />
      </group>
      <Tag p={[0, 1.78, 0]} hidden={compact}>
        Driver en route
      </Tag>
      <Tag p={[1.3, 0.85, 0.4]} hidden={compact}>
        Flight tracked
      </Tag>
    </group>
  )
}

const truckCab = (s: THREE.Shape) => {
  s.moveTo(0.72, 0.4)
  s.lineTo(0.8, 0.4)
  s.absarc(1.07, 0.24, 0.27, Math.PI - 0.6, 0.6, true)
  s.lineTo(1.43, 0.4)
  s.lineTo(1.44, 0.68)
  s.quadraticCurveTo(1.42, 0.78, 1.36, 0.84)
  s.lineTo(1.24, 1.12)
  s.quadraticCurveTo(1.2, 1.2, 1.08, 1.2)
  s.lineTo(0.78, 1.2)
  s.quadraticCurveTo(0.72, 1.19, 0.72, 1.12)
  s.closePath()
}
const truckGlass = (s: THREE.Shape) => {
  s.moveTo(0.98, 0.82)
  s.lineTo(1.34, 0.82)
  s.lineTo(1.23, 1.08)
  s.lineTo(0.98, 1.08)
  s.closePath()
}

// Dispatch: a loaded container truck
function Truck({ compact }: Props) {
  const rig = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (rig.current) rig.current.position.y = 0.06 + Math.sin(clock.elapsedTime * 11) * 0.003
  })
  return (
    <group>
      <Road />
      <StreetLight p={[0.3, 0.06, -0.9]} />
      <group ref={rig} position={[0, 0.06, 0]}>
        <B p={[-0.37, 0.82, 0]} s={[1.9, 0.84, 0.8]} c="#b8432a" m={0.45} r={0.45} />
        {Array.from({ length: 14 }, (_, i) =>
          [0.408, -0.408].map((z) => <B key={`${i}${z}`} p={[-1.22 + i * 0.132, 0.82, z]} s={[0.055, 0.72, 0.022]} c="#a3381f" m={0.45} r={0.45} />),
        )}
        {[0.43, 1.22].map((y) => (
          <B key={y} p={[-0.37, y, 0]} s={[1.93, 0.05, 0.84]} c="#7d2c19" m={0.5} r={0.4} />
        ))}
        {/* container doors */}
        <B p={[-1.325, 0.82, 0]} s={[0.012, 0.76, 0.012]} c="#4d1a0f" />
        {[-0.24, -0.1, 0.1, 0.24].map((z) => (
          <C key={z} p={[-1.335, 0.82, z]} r={0.012} h={0.72} c="#d4d7dd" m={0.9} />
        ))}
        <B p={[-0.1, 0.34, 0]} s={[2.5, 0.09, 0.46]} c="#1f2024" m={0.7} r={0.4} />
        <Profile draw={truckCab} width={0.86} bevel={0.07} c="#e8ebf0" m={0.55} r={0.25} coat={1} />
        <Profile draw={truckGlass} width={0.89} bevel={0.01} c="#0e1a2a" m={0.9} r={0.04} coat={1} />
        <B p={[1.35, 0.97, 0]} s={[0.02, 0.27, 0.68]} c="#0e1a2a" m={0.9} r={0.04} coat={1} rot={[0, 0, 0.4]} />
        <B p={[1.47, 0.62, 0]} s={[0.03, 0.17, 0.5]} c="#24262c" m={0.8} />
        {[0, 1, 2].map((i) => (
          <B key={i} p={[1.49, 0.57 + i * 0.05, 0]} s={[0.012, 0.014, 0.44]} c="#c8ccd2" m={0.95} r={0.15} />
        ))}
        <B p={[1.45, 0.44, 0]} s={[0.1, 0.11, 0.9]} c="#2b2d33" m={0.7} />
        {[0.31, -0.31].map((z) => (
          <B key={z} p={[1.505, 0.45, z]} s={[0.012, 0.07, 0.16]} c="#fff6d0" e={1.8} />
        ))}
        {[0.52, -0.52].map((z) => (
          <group key={z}>
            <B p={[1.27, 0.92, z * 0.94]} s={[0.03, 0.025, 0.12]} c="#2b2d33" />
            <B p={[1.27, 0.9, z * 1.04]} s={[0.05, 0.2, 0.07]} c="#2b2d33" round={0.02} />
          </group>
        ))}
        <C p={[0.66, 0.95, -0.3]} r={0.04} h={0.85} c="#c8ccd2" m={0.95} />
        <C p={[0.45, 0.32, 0.33]} r={0.12} h={0.42} c="#b9bec6" m={0.95} rot={[0, 0, Math.PI / 2]} />
      </group>
      {[-1.07, -0.62, 0.12, 1.07].map((x) => [0.4, -0.4].map((z) => <Wheel key={`${x}${z}`} p={[x, 0.28, z]} />))}
      <Tag p={[-0.5, 1.68, 0]} hidden={compact}>
        Stage: Loaded ✓
      </Tag>
      <Tag p={[1.35, 1.6, 0]} hidden={compact}>
        Email sent
      </Tag>
    </group>
  )
}

function Carton({ p, s, rot = 0 }: { p: V; s: V; rot?: number }) {
  const [w, h, d] = s
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <B p={[0, 0, 0]} s={s} map={TEX.cardboard()} r={0.95} round={0.025} />
      <B p={[0, h / 2 + 0.003, 0]} s={[w * 0.17, 0.005, d + 0.008]} c="#d9b889" r={0.22} o={0.9} />
      <B p={[0, h * 0.28, d / 2 + 0.003]} s={[w * 0.17, h * 0.45, 0.005]} c="#d9b889" r={0.22} o={0.9} />
      <B p={[0, h / 2 + 0.006, 0]} s={[0.006, 0.002, d]} c="#8a6236" />
      <mesh position={[-w * 0.26, -h * 0.12, d / 2 + 0.006]}>
        <planeGeometry args={[w * 0.36, h * 0.46]} />
        <meshStandardMaterial map={TEX.label()} roughness={0.85} />
      </mesh>
    </group>
  )
}

// Parcel Desk: parcels on a pallet, photographed and logged
function Parcels({ compact }: Props) {
  const beam = useRef<THREE.Mesh>(null)
  const flash = useRef<THREE.PointLight>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (beam.current) beam.current.position.y = 0.55 + Math.sin(t * 2.2) * 0.22
    if (flash.current) flash.current.intensity = t % 3 < 0.12 ? 4 : 0
  })
  return (
    <group>
      <B p={[0, 0.02, 0]} s={[2.9, 0.04, 2.1]} map={TEX.concrete()} c="#8f8d89" r={0.9} />
      {[-0.55, 0, 0.55].map((z) => (
        <B key={z} p={[-0.35, 0.09, z]} s={[1.7, 0.09, 0.14]} map={TEX.wood()} c="#d9bd97" />
      ))}
      {[-1.1, -0.72, -0.35, 0.02, 0.4].map((x) => (
        <B key={x} p={[x, 0.16, 0]} s={[0.28, 0.045, 1.26]} map={TEX.wood()} c="#e6caa2" />
      ))}
      <Carton p={[-0.65, 0.57, 0]} s={[0.95, 0.76, 0.9]} rot={0.08} />
      <Carton p={[0.2, 0.43, -0.2]} s={[0.66, 0.48, 0.62]} rot={-0.12} />
      <Carton p={[-0.6, 1.19, -0.04]} s={[0.72, 0.46, 0.66]} rot={-0.2} />
      <Carton p={[0.85, 0.24, 0.6]} s={[0.55, 0.4, 0.48]} rot={-0.4} />
      <mesh ref={beam} position={[-0.62, 0.55, 0.47]} rotation={[0, 0.08, 0]}>
        <boxGeometry args={[1.02, 0.01, 0.008]} />
        <meshBasicMaterial color="#ff2b3d" />
      </mesh>
      {/* the phone doing the logging */}
      <group position={[0.55, 1.0, 0.75]} rotation={[-0.08, -0.55, 0.05]}>
        <B p={[0, 0, 0]} s={[0.46, 0.9, 0.055]} c="#14151a" m={0.7} r={0.25} round={0.07} />
        <B p={[0, 0, 0.031]} s={[0.41, 0.82, 0.006]} c="#101a28" e={0.5} />
        <B p={[0, 0.1, 0.037]} s={[0.3, 0.26, 0.004]} map={TEX.cardboard()} e={0.1} />
        {[-0.17, 0.17].map((x) => [-0.07, 0.27].map((y) => <B key={`${x}${y}`} p={[x, y, 0.042]} s={[0.06, 0.012, 0.003]} c="#35e08a" e={1.5} />))}
        <B p={[0, -0.2, 0.037]} s={[0.3, 0.1, 0.004]} c="#ff6a2b" e={0.9} />
        <pointLight ref={flash} position={[0, 0.3, 0.2]} intensity={0} distance={2.5} />
      </group>
      <Tag p={[0.6, 1.72, 0.7]} hidden={compact}>
        Photo logged ✓
      </Tag>
      <Tag p={[-0.8, 1.72, 0]} hidden={compact}>
        Ref no. auto-created
      </Tag>
    </group>
  )
}

// Agentic AI: an assistant looking after a rack of servers
function Servers({ compact }: Props) {
  const leds = useRef<THREE.Group>(null)
  const bot = useRef<THREE.Group>(null)
  const packets = useRef<THREE.Group>(null)
  const eyes = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    leds.current?.children.forEach((c, i) => (c.visible = Math.sin(t * 5 + i * 1.7) > -0.4))
    if (bot.current) bot.current.position.y = 0.52 + Math.sin(t * 1.8) * 0.07
    if (eyes.current) eyes.current.scale.y = t % 3.4 < 0.12 ? 0.15 : 1
    packets.current?.children.forEach((c, i) => {
      const k = (t * 0.45 + i / 8) % 1
      c.position.set(-0.2 + k * 0.85, 0.75 + Math.sin(k * Math.PI) * 0.35 + (i % 2) * 0.12, 0.35)
    })
  })
  return (
    <group>
      <B p={[0, 0.03, 0]} s={[2.9, 0.06, 2]} c="#33363f" m={0.5} r={0.45} />
      {Array.from({ length: 9 }, (_, i) => (
        <B key={i} p={[-1.28 + i * 0.32, 0.062, 0]} s={[0.008, 0.002, 2]} c="#14161b" />
      ))}
      {[
        [-0.95, -0.25],
        [-0.3, -0.25],
      ].map(([x, z], n) => (
        <group key={x} position={[x, 0, z]}>
          <B p={[0, 0.95, 0]} s={[0.6, 1.76, 0.7]} c="#5b6272" m={0.55} r={0.35} round={0.03} />
          {Array.from({ length: 7 }, (_, i) => (
            <group key={i} position={[0, 1.62 - i * 0.22, 0.355]}>
              <B p={[0, 0, 0]} s={[0.52, 0.17, 0.02]} c="#848c9c" m={0.7} r={0.3} />
              {[0, 1, 2, 3, 4].map((k) => (
                <B key={k} p={[0.02 + k * 0.045, 0, 0.012]} s={[0.022, 0.11, 0.004]} c="#14161b" />
              ))}
            </group>
          ))}
          <B p={[0, 0.95, 0.38]} s={[0.56, 1.7, 0.008]} c="#7fb4d8" o={0.1} m={0.9} r={0.02} />
          <C p={[0.1 - n * 0.2, 1.88, 0]} r={0.016} h={0.18} c={n ? "#4aa8ff" : "#f5b021"} />
        </group>
      ))}
      <group ref={leds}>
        {Array.from({ length: 28 }, (_, i) => (
          <B
            key={i}
            p={[(i < 14 ? -1.15 : -0.5) + (i % 2) * 0.06, 1.62 - Math.floor((i % 14) / 2) * 0.22, 0.122]}
            s={[0.025, 0.025, 0.006]}
            c={i % 3 ? "#35e08a" : "#4aa8ff"}
            e={2.4}
          />
        ))}
      </group>
      <group ref={packets}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.03, 12, 12]} />
            <meshBasicMaterial color={i % 2 ? "#ff6a2b" : "#4aa8ff"} />
          </mesh>
        ))}
      </group>
      <group ref={bot} position={[0.85, 0.52, 0.3]} rotation={[0, -0.35, 0]}>
        <B p={[0, 0.5, 0]} s={[0.74, 0.56, 0.58]} c="#eef1f6" m={0.35} r={0.18} coat={1} round={0.24} />
        <B p={[0, 0.5, 0.275]} s={[0.56, 0.33, 0.06]} c="#0c111b" m={0.8} r={0.06} coat={1} round={0.13} />
        <group ref={eyes} position={[0, 0.52, 0.31]}>
          {[-0.11, 0.11].map((x) => (
            <Ball key={x} p={[x, 0, 0]} r={0.042} c="#ff8a4d" e={2.2} />
          ))}
        </group>
        {[-0.41, 0.41].map((x) => (
          <C key={x} p={[x, 0.5, 0]} r={0.09} h={0.08} c="#ff6a2b" coat={1} rot={[0, 0, Math.PI / 2]} />
        ))}
        <C p={[0, 0.84, 0]} r={0.012} h={0.14} c="#9aa0aa" m={0.9} />
        <Ball p={[0, 0.93, 0]} r={0.045} c="#ff3d81" e={1.5} />
        <C p={[0, -0.03, 0]} r={0.17} top={0.27} h={0.4} c="#e1e5ec" m={0.35} coat={1} />
        <Ball p={[0, 0.02, 0.23]} r={0.055} c="#4aa8ff" e={1.6} />
        {[-0.36, 0.36].map((x) => (
          <Ball key={x} p={[x, -0.02, 0.05]} r={0.085} c="#eef1f6" m={0.35} coat={1} />
        ))}
      </group>
      <mesh position={[0.85, 0.07, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.34, 48]} />
        <meshBasicMaterial color="#4aa8ff" transparent opacity={0.45} />
      </mesh>
      <Tag p={[-0.65, 2.2, 0]} hidden={compact}>
        EC2 · Docker · K8s
      </Tag>
      <Tag p={[0.9, 1.85, 0.3]} hidden={compact}>
        Workflow running
      </Tag>
    </group>
  )
}

const MODELS: Record<string, (p: Props) => ReactNode> = {
  Vestigia: Room,
  DPR: Reports,
  Specula: Site,
  Concierge: Car,
  Dispatch: Truck,
  "Parcel Desk": Parcels,
  "Agentic AI Automation Platform": Servers,
}

// the floating piece of ground every project stands on
function Island() {
  return (
    <group>
      <C p={[0, -0.07, 0]} r={1.86} h={0.14} map={TEX.concrete()} c="#4a4a52" />
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.86, 0.016, 12, 128]} />
        <meshBasicMaterial color="#ff6a2b" />
      </mesh>
      <C p={[0, -0.33, 0]} r={1.4} top={1.82} h={0.38} map={TEX.soil()} />
      <C p={[0, -0.68, 0]} r={0.45} top={1.38} h={0.34} map={TEX.soil()} c="#b5a49a" />
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} position={[Math.cos(i * 2.4) * (0.4 + rnd(i) * 0.9), -0.7 - rnd(i + 4) * 0.35, Math.sin(i * 2.4) * (0.4 + rnd(i) * 0.9)]} rotation={[i, i * 2, i * 3]}>
          <dodecahedronGeometry args={[0.06 + rnd(i + 8) * 0.12, 0]} />
          <Mat c="#55453b" r={1} />
        </mesh>
      ))}
    </group>
  )
}

// rises in when the project changes, then sways and floats
function Stage({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const born = useRef<number | null>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    born.current ??= t
    const k = 1 - Math.pow(1 - Math.min(1, (t - born.current) / 0.7), 3)
    ref.current.scale.setScalar(0.75 + 0.25 * k)
    ref.current.position.y = -0.72 - (1 - k) * 0.5 + Math.sin(t * 0.9) * 0.035
    ref.current.rotation.y = -0.55 + Math.sin(t * 0.35) * 0.4 - (1 - k) * 1.2
  })
  return <group ref={ref}>{children}</group>
}

// pulls the camera back on narrow canvases so the island always fits
function Fit() {
  const { camera, size, invalidate } = useThree()
  useEffect(() => {
    const far = Math.max(1, 1.25 / (size.width / size.height))
    camera.position.set(0, 2.45 * far, 7.15 * far)
    camera.lookAt(0, 0, 0)
    invalidate()
  }, [camera, size, invalidate])
  return null
}

export default function ProjectModels({ title }: { title: string }) {
  const holder = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  const [compact, setCompact] = useState(false)
  const [webgl] = useState(() => {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  })
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, [])

  useEffect(() => {
    const el = holder.current
    if (!el) return
    // draw only while on screen
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting))
    const ro = new ResizeObserver(() => setCompact(el.clientWidth < 380))
    io.observe(el)
    ro.observe(el)
    return () => {
      io.disconnect()
      ro.disconnect()
    }
  }, [webgl])

  // very old devices keep the line drawing
  if (!webgl) return <Hologram kind={HOLOGRAM_FOR[title] ?? "agents"} active width={640} height={480} className="h-full w-full object-contain" />

  const Model = MODELS[title] ?? Servers
  return (
    <div ref={holder} className="h-full w-full">
      <Canvas
        resize={{ offsetSize: true }}
        shadows="soft"
        dpr={[1, 1.35]}
        frameloop={seen && !still ? "always" : "demand"}
        camera={{ position: [0, 2.45, 7.15], fov: 32 }}
        style={{ touchAction: "pan-y", cursor: "grab" }}
      >
        <Fit />
        <hemisphereLight args={["#dfe8ff", "#2a1a12", 0.65]} />
        <directionalLight position={[3.5, 6, 3.5]} intensity={2.2} color="#fff1e0" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.02}>
          <orthographicCamera attach="shadow-camera" args={[-3, 3, 3, -3, 0.5, 20]} />
        </directionalLight>
        <directionalLight position={[-4, 2.5, -3]} intensity={1.3} color="#ff7a45" />
        <directionalLight position={[4, 1, -4]} intensity={0.7} color="#6f8cff" />
        {/* studio reflections built here, nothing downloaded */}
        <Environment resolution={256} frames={1}>
          <Lightformer intensity={2.2} position={[0, 4, 2]} scale={[6, 2, 1]} />
          <Lightformer intensity={1.4} position={[-4, 1, 2]} rotation={[0, Math.PI / 2, 0]} scale={[5, 1.2, 1]} color="#ffd9c7" />
          <Lightformer intensity={1.2} position={[4, 1.5, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[5, 1.2, 1]} color="#cfe2ff" />
          <Lightformer intensity={0.8} position={[0, 1, -5]} scale={[8, 0.5, 1]} />
        </Environment>
        <PresentationControls snap global={false} polar={[-0.2, 0.35]} azimuth={[-Math.PI, Math.PI]}>
          <Stage key={title}>
            <Island />
            <Model compact={compact} />
          </Stage>
        </PresentationControls>
        <ContactShadows key={title} frames={60} resolution={256} position={[0, -2.05, 0]} opacity={0.5} scale={6} blur={3} far={2} color="#000000" />
      </Canvas>
    </div>
  )
}
