"use client"

import { useEffect, useRef } from "react"

type V3 = [number, number, number]
type Seg = [V3, V3]
type Scene = (t: number) => { segs: Seg[]; dots: V3[] }

const box = (cx: number, cy: number, cz: number, w: number, h: number, d: number): Seg[] => {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2
  const c: V3[] = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ]
  const e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
  return e.map(([a, b]) => [c[a], c[b]])
}

const ring = (cx: number, cy: number, cz: number, r: number, n = 10, axis: "y" | "z" = "z"): Seg[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const b = ((i + 1) / n) * Math.PI * 2
    const p = (ang: number): V3 =>
      axis === "z" ? [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, cz] : [cx + Math.cos(ang) * r, cy, cz + Math.sin(ang) * r]
    return [p(a), p(b)]
  })

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

const along = (path: V3[], t: number): V3 => {
  const f = (t % 1) * (path.length - 1)
  const i = Math.floor(f)
  return lerp3(path[i], path[Math.min(i + 1, path.length - 1)], f - i)
}

const SCENES: Record<string, Scene> = {
  // Vestigia: a room being scanned floor to ceiling
  room: (t) => {
    const segs = box(0, 0, 0, 1.8, 1.1, 1.3)
    for (let i = 1; i < 4; i++) {
      const x = -0.9 + (i * 1.8) / 4
      const z = -0.65 + (i * 1.3) / 4
      segs.push([[x, -0.55, -0.65], [x, -0.55, 0.65]], [[-0.9, -0.55, z], [0.9, -0.55, z]])
    }
    const y = -0.55 + ((Math.sin(t * 1.6) + 1) / 2) * 1.1
    segs.push(...box(0, y, 0, 1.8, 0.001, 1.3).slice(0, 4))
    return { segs, dots: [[0.55, 0.2, 0.3], [-0.4, -0.1, -0.2]] }
  },
  // DPR: a stack of reports with a scanner line
  docs: (t) => {
    const segs: Seg[] = []
    for (let i = 0; i < 4; i++) segs.push(...box(i * 0.08 - 0.12, i * 0.16 - 0.3, 0, 1.1, 0.001, 1.4).slice(0, 4))
    const z = -0.7 + ((t * 0.5) % 1) * 1.4
    segs.push([[-0.43, 0.2, z], [0.67, 0.2, z]])
    for (let k = 0; k < 4; k++) segs.push([[-0.25, 0.2, -0.45 + k * 0.25], [0.45 - (k % 2) * 0.25, 0.2, -0.45 + k * 0.25]])
    return { segs, dots: [] }
  },
  // Specula: an L4 project tree
  tree: (t) => {
    const segs: Seg[] = []
    const levels: V3[][] = [[[0, 0.75, 0]]]
    for (let l = 1; l < 4; l++) {
      const n = 2 ** l
      levels.push(Array.from({ length: n }, (_, i) => [(-1 + (2 * (i + 0.5)) / n) * 1.1, 0.75 - l * 0.5, Math.sin(i * 1.3) * 0.3] as V3))
    }
    for (let l = 1; l < 4; l++) levels[l].forEach((p, i) => segs.push([levels[l - 1][Math.floor(i / 2)], p]))
    const dots: V3[] = levels.flat()
    const leaf = Math.floor(t * 0.8) % 8
    const prog = (t * 0.8) % 1
    const path = [levels[0][0], levels[1][leaf >> 2], levels[2][leaf >> 1], levels[3][leaf]]
    dots.push(along(path, prog))
    return { segs, dots }
  },
  // Concierge: a route over a city grid with a moving vehicle
  route: (t) => {
    const segs: Seg[] = []
    for (let i = 0; i <= 4; i++) {
      const v = -1 + i * 0.5
      segs.push([[v, -0.4, -1], [v, -0.4, 1]], [[-1, -0.4, v], [1, -0.4, v]])
    }
    const path: V3[] = [[-1, -0.4, -1], [-0.5, -0.4, -1], [-0.5, -0.4, 0], [0.5, -0.4, 0], [0.5, -0.4, 1], [1, -0.4, 1]]
    for (let i = 0; i < path.length - 1; i++) segs.push([[path[i][0], -0.38, path[i][2]], [path[i + 1][0], -0.38, path[i + 1][2]]])
    for (const p of [path[0], path[path.length - 1]]) segs.push([p, [p[0], 0.1, p[2]]], ...ring(p[0], 0.18, p[2], 0.08, 8))
    return { segs, dots: [along(path, t * 0.25)] }
  },
  // Dispatch: a container truck on a moving road
  truck: (t) => {
    const segs = [...box(-0.25, 0.05, 0, 1.3, 0.6, 0.6), ...box(0.65, -0.05, 0, 0.4, 0.4, 0.56)]
    for (const [x, z] of [[-0.65, 0.3], [-0.65, -0.3], [0.1, 0.3], [0.1, -0.3], [0.65, 0.3], [0.65, -0.3]]) segs.push(...ring(x, -0.35, z, 0.1, 8))
    const off = (t * 0.9) % 0.5
    for (let i = -3; i < 3; i++) {
      const x = i * 0.5 - off
      segs.push([[x, -0.46, 0.55], [x + 0.25, -0.46, 0.55]], [[x, -0.46, -0.55], [x + 0.25, -0.46, -0.55]])
    }
    return { segs, dots: [] }
  },
  // Parcel Desk: a taped parcel with a scan beam
  parcel: (t) => {
    const bob = Math.sin(t * 2) * 0.05
    const segs = box(0, bob, 0, 1, 0.75, 0.9)
    segs.push([[0, bob + 0.375, -0.45], [0, bob + 0.375, 0.45]], [[0, bob + 0.375, 0.45], [0, bob - 0.375, 0.45]])
    const sx = -0.7 + ((t * 0.6) % 1) * 1.4
    segs.push([[sx, -0.6, -0.6], [sx, 0.6, -0.6]], [[sx, 0.6, -0.6], [sx, 0.6, 0.6]])
    return { segs, dots: [] }
  },
  // Agentic platform: agents orbiting a core model
  agents: (t) => {
    const segs: Seg[] = []
    const core: V3[] = [[0, 0.3, 0], [0.3, 0, 0], [0, 0, 0.3], [-0.3, 0, 0], [0, 0, -0.3], [0, -0.3, 0]]
    for (const a of [1, 2, 3, 4]) segs.push([core[0], core[a]], [core[5], core[a]])
    for (const [a, b] of [[1, 2], [2, 3], [3, 4], [4, 1]]) segs.push([core[a], core[b]])
    const dots: V3[] = []
    for (let i = 0; i < 5; i++) {
      const a = t * 0.7 + (i / 5) * Math.PI * 2
      const p: V3 = [Math.cos(a) * 0.95, Math.sin(a * 1.7 + i) * 0.25, Math.sin(a) * 0.95]
      dots.push(p)
      segs.push([[0, 0, 0], p])
    }
    segs.push(...ring(0, 0, 0, 0.95, 24, "y"))
    return { segs, dots }
  },
}

export const HOLOGRAM_FOR: Record<string, keyof typeof SCENES> = {
  Vestigia: "room",
  DPR: "docs",
  Specula: "tree",
  Concierge: "route",
  Dispatch: "truck",
  "Parcel Desk": "parcel",
  "Agentic AI Automation Platform": "agents",
}

export default function Hologram({
  kind,
  active,
  width = 190,
  height = 120,
  className,
  interactive = false,
}: {
  kind: string
  active: boolean
  width?: number
  height?: number
  className?: string
  interactive?: boolean // turns with the mouse or a finger
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)
  activeRef.current = active

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    const scene = SCENES[kind]
    if (!canvas || !ctx || !scene) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = width
    const H = height
    const unit = H * 0.4
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // where the pointer is (-0.5..0.5) and the eased value actually drawn
    const aim = { x: 0, y: 0 }
    const now = { x: 0, y: 0 }
    const follow = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      aim.x = (e.clientX - r.left) / r.width - 0.5
      aim.y = (e.clientY - r.top) / r.height - 0.5
    }
    const rest = () => {
      aim.x = aim.y = 0
    }
    const events = ["pointermove", "pointerdown"] as const
    const ends = ["pointerleave", "pointercancel"] as const
    if (interactive) {
      events.forEach((n) => canvas.addEventListener(n, follow))
      ends.forEach((n) => canvas.addEventListener(n, rest))
    }

    let frame = 0
    const start = performance.now()
    const draw = () => {
      const t = reduced ? 1 : (performance.now() - start) / 1000
      now.x += (aim.x - now.x) * 0.08
      now.y += (aim.y - now.y) * 0.08
      const ry = t * 0.55 + now.x * 3.2
      const rx = 0.42 + now.y * 1.4
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx)
      const proj = ([x, y, z]: V3): [number, number, number] => {
        const x1 = x * cy + z * sy
        const z1 = -x * sy + z * cy
        const y2 = y * cx - z1 * sx
        const z2 = y * sx + z1 * cx
        const s = 3.6 / (3.6 + z2)
        return [W / 2 + x1 * s * unit, H / 2 - y2 * s * unit, s]
      }
      const { segs, dots } = scene(t)
      ctx.clearRect(0, 0, W, H)
      const flicker = 0.85 + Math.random() * 0.15
      ctx.lineWidth = Math.max(1, unit / 40)
      ctx.shadowColor = "rgba(255,31,31,0.8)"
      ctx.shadowBlur = 6
      for (const [a, b] of segs) {
        const [ax, ay, as] = proj(a)
        const [bx, by] = proj(b)
        ctx.strokeStyle = `rgba(255,31,31,${(0.35 + as * 0.35) * flicker})`
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
        ctx.stroke()
      }
      ctx.fillStyle = "#ffb8b8"
      for (const d of dots) {
        const [x, y] = proj(d)
        ctx.beginPath()
        ctx.arc(x, y, Math.max(2.2, unit / 22), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.shadowBlur = 0
      // scanlines
      ctx.fillStyle = "rgba(9,9,10,0.35)"
      for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1)
      if (activeRef.current && !reduced) frame = requestAnimationFrame(draw)
    }
    draw()
    return () => {
      cancelAnimationFrame(frame)
      events.forEach((n) => canvas.removeEventListener(n, follow))
      ends.forEach((n) => canvas.removeEventListener(n, rest))
    }
  }, [kind, active, width, height, interactive])

  return <canvas ref={ref} aria-hidden className={className} style={className ? undefined : { width, height }} />
}
