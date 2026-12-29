// 3D category icons rendered with three.js.
//
// Browsers cap the number of live WebGL contexts (~16), so instead of one renderer per icon we use ONE
// shared offscreen renderer and copy each frame into the icon's own 2D <canvas>.
// To add an icon for a new category: add a builder to `builders` and a color to `COLORS` (keyed by category id).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const SIZE = 112 // render size in CSS px
const TAU = Math.PI * 2
const WHITE = 0xf8fafc
const DARK = 0x1e293b
const REST_ANGLE = 0.55 // resting yaw so icons look 3D even when idle

const COLORS = {
  social: 0x6366f1,
  streaming: 0xef4444,
  shopping: 0xf59e0b,
  finance: 0x10b981,
  telecom: 0x06b6d4,
  travel: 0x0ea5e9,
  news: 0x64748b,
  sports: 0x22c55e,
  gaming: 0xa855f7,
  tech: 0xec4899,
  gov: 0x0f766e,
  other: 0x94a3b8,
}

// ---------- helpers ----------
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.15, ...o })
const mesh = (geo, color, o) => new THREE.Mesh(geo, std(color, o))
const rbox = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 4, r)
const at = (m, x = 0, y = 0, z = 0) => (m.position.set(x, y, z), m)

// ---------- icon builders ----------
const builders = {
  // chat bubble
  social(c) {
    const g = new THREE.Group()
    const bubble = at(mesh(new THREE.SphereGeometry(1, 40, 28), c), 0, 0.1, 0)
    bubble.scale.set(1.2, 0.85, 0.6)
    const tail = at(mesh(new THREE.ConeGeometry(0.3, 0.55, 24), c), -0.55, -0.85, 0)
    tail.rotation.z = 2.6
    g.add(bubble, tail)
    for (const x of [-0.42, 0, 0.42]) g.add(at(mesh(new THREE.SphereGeometry(0.12, 16, 12), WHITE), x, 0.1, 0.56))
    return g
  },

  // screen with play button
  streaming(c) {
    const g = new THREE.Group()
    g.add(at(mesh(rbox(2, 1.4, 0.3, 0.15), c), 0, 0.25, 0))
    g.add(at(mesh(rbox(1.75, 1.15, 0.05, 0.1), DARK), 0, 0.25, 0.16))
    const tri = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 3), WHITE)
    tri.rotation.x = Math.PI / 2
    const play = new THREE.Group()
    play.add(tri)
    play.rotation.z = Math.PI / 2 // point the triangle to the right
    play.position.set(0.05, 0.25, 0.22)
    g.add(play)
    g.add(at(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.35, 16), c), 0, -0.65, 0))
    g.add(at(mesh(rbox(0.9, 0.12, 0.4, 0.05), c), 0, -0.88, 0))
    return g
  },

  // shopping bag
  shopping(c) {
    const g = new THREE.Group()
    g.add(at(mesh(rbox(1.5, 1.6, 0.8, 0.12), c), 0, -0.1, 0))
    g.add(at(mesh(new THREE.TorusGeometry(0.38, 0.07, 12, 32, Math.PI), DARK), 0, 0.7, 0))
    g.add(at(mesh(rbox(0.5, 0.12, 0.04, 0.03), WHITE), 0, -0.1, 0.41))
    return g
  },

  // coin
  finance(c) {
    const g = new THREE.Group()
    const coin = mesh(new THREE.CylinderGeometry(1, 1, 0.26, 56), c, { metalness: 0.45, roughness: 0.3 })
    coin.rotation.x = Math.PI / 2
    g.add(coin)
    g.add(at(mesh(new THREE.TorusGeometry(0.82, 0.06, 12, 56), WHITE), 0, 0, 0.13))
    g.add(at(mesh(rbox(0.14, 1.0, 0.06, 0.03), WHITE), 0, 0, 0.16))
    for (const y of [0.12, -0.12]) {
      const bar = at(mesh(rbox(0.7, 0.1, 0.06, 0.03), WHITE), 0, y, 0.16)
      bar.rotation.z = -0.25
      g.add(bar)
    }
    return g
  },

  // antenna with signal arcs
  telecom(c) {
    const g = new THREE.Group()
    g.add(at(mesh(new THREE.CylinderGeometry(0.07, 0.16, 1.9, 14), c), 0, -0.1, 0))
    g.add(at(mesh(new THREE.SphereGeometry(0.15, 20, 14), DARK), 0, 0.9, 0))
    for (const r of [0.45, 0.78]) {
      const arc = Math.PI * 0.7
      const right = at(mesh(new THREE.TorusGeometry(r, 0.05, 10, 32, arc), c), 0, 0.9, 0)
      right.rotation.z = -arc / 2
      const left = at(mesh(new THREE.TorusGeometry(r, 0.05, 10, 32, arc), c), 0, 0.9, 0)
      left.rotation.z = Math.PI - arc / 2
      g.add(right, left)
    }
    g.add(at(mesh(rbox(0.8, 0.12, 0.5, 0.05), DARK), 0, -1.08, 0))
    return g
  },

  // airplane
  travel(c) {
    const g = new THREE.Group()
    const body = mesh(new THREE.CapsuleGeometry(0.2, 1.5, 8, 20), c)
    body.rotation.z = Math.PI / 2
    g.add(body)
    const wing = mesh(rbox(0.55, 0.07, 2.0, 0.03), WHITE)
    wing.position.x = 0.05
    g.add(wing)
    g.add(at(mesh(rbox(0.32, 0.05, 0.75, 0.02), WHITE), -0.72, 0, 0))
    g.add(at(mesh(rbox(0.34, 0.42, 0.05, 0.02), c), -0.72, 0.25, 0))
    g.add(at(mesh(new THREE.SphereGeometry(0.1, 14, 10), DARK), 0.55, 0.1, 0.12))
    g.rotation.z = 0.35
    return g
  },

  // newspaper
  news(c) {
    const g = new THREE.Group()
    const back = at(mesh(rbox(1.6, 2, 0.1, 0.06), c), 0.14, -0.08, -0.12)
    back.rotation.z = -0.08
    g.add(back)
    g.add(at(mesh(rbox(1.6, 2, 0.12, 0.06), WHITE), 0, 0, 0))
    g.add(at(mesh(rbox(1.25, 0.3, 0.04, 0.02), c), 0, 0.68, 0.08))
    g.add(at(mesh(rbox(0.55, 0.42, 0.04, 0.02), DARK), -0.35, 0.12, 0.08))
    // [left edge x, y, width]
    for (const [left, y, w] of [[0.1, 0.2, 0.55], [0.1, 0.02, 0.55], [-0.62, -0.3, 1.25], [-0.62, -0.52, 1.25], [-0.62, -0.74, 0.8]]) {
      g.add(at(mesh(rbox(w, 0.08, 0.03, 0.015), 0x94a3b8), left + w / 2, y, 0.08))
    }
    return g
  },

  // ball
  sports(c) {
    const g = new THREE.Group()
    const geo = new THREE.IcosahedronGeometry(1, 1)
    g.add(mesh(geo, WHITE, { flatShading: true, roughness: 0.5 }))
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: c }))
    edges.scale.setScalar(1.002)
    g.add(edges)
    return g
  },

  // game controller
  gaming(c) {
    const g = new THREE.Group()
    g.add(at(mesh(rbox(2.0, 0.9, 0.4, 0.2), c), 0, 0, 0))
    for (const x of [-0.85, 0.85]) {
      const grip = at(mesh(new THREE.SphereGeometry(0.42, 24, 16), c), x, -0.3, 0)
      grip.scale.set(0.85, 1.3, 0.55)
      g.add(grip)
    }
    g.add(at(mesh(rbox(0.5, 0.14, 0.08, 0.03), DARK), -0.6, 0.05, 0.22))
    g.add(at(mesh(rbox(0.14, 0.5, 0.08, 0.03), DARK), -0.6, 0.05, 0.22))
    for (const [x, y, col] of [[0.5, 0.2, WHITE], [0.75, 0.05, WHITE], [0.5, -0.1, WHITE], [0.25, 0.05, WHITE]]) {
      const b = at(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 16), col), x, y, 0.22)
      b.rotation.x = Math.PI / 2
      g.add(b)
    }
    g.rotation.x = -0.35
    return g
  },

  // microchip
  tech(c) {
    const g = new THREE.Group()
    g.add(at(mesh(rbox(1.3, 1.3, 0.25, 0.08), c), 0, 0, 0))
    g.add(at(mesh(rbox(0.7, 0.7, 0.06, 0.04), DARK), 0, 0, 0.14))
    g.add(at(mesh(new THREE.SphereGeometry(0.08, 12, 10), WHITE), 0, 0, 0.19))
    for (const k of [-0.4, 0, 0.4]) {
      g.add(at(mesh(rbox(0.12, 0.34, 0.08, 0.03), WHITE), k, 0.8, 0))
      g.add(at(mesh(rbox(0.12, 0.34, 0.08, 0.03), WHITE), k, -0.8, 0))
      g.add(at(mesh(rbox(0.34, 0.12, 0.08, 0.03), WHITE), 0.8, k, 0))
      g.add(at(mesh(rbox(0.34, 0.12, 0.08, 0.03), WHITE), -0.8, k, 0))
    }
    return g
  },

  // government building
  gov(c) {
    const g = new THREE.Group()
    g.add(at(mesh(rbox(2.1, 0.2, 0.95, 0.04), c), 0, -0.9, 0))
    g.add(at(mesh(rbox(1.85, 0.15, 0.8, 0.03), WHITE), 0, -0.72, 0))
    for (const x of [-0.66, -0.22, 0.22, 0.66]) {
      g.add(at(mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 20), WHITE), x, -0.1, 0))
    }
    g.add(at(mesh(rbox(1.95, 0.18, 0.85, 0.03), c), 0, 0.55, 0))
    const roof = at(mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.8, 3), c), 0, 0.876, 0)
    roof.rotation.x = -Math.PI / 2
    roof.scale.set(1, 1, 0.45)
    g.add(roof)
    return g
  },

  // globe
  other(c) {
    const g = new THREE.Group()
    g.add(mesh(new THREE.SphereGeometry(0.95, 36, 24), c))
    g.add(mesh(new THREE.SphereGeometry(1, 14, 10), WHITE, { wireframe: true }))
    const ring = mesh(new THREE.TorusGeometry(1.25, 0.04, 10, 72), DARK)
    ring.rotation.x = Math.PI / 2.3
    g.add(ring)
    return g
  },
}

// Center the object and scale it so every icon fills about the same space.
function normalize(group) {
  group.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(group)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  group.position.sub(center)
  const pivot = new THREE.Group()
  pivot.add(group)
  pivot.scale.setScalar(2.1 / Math.max(size.x, size.y, size.z))
  return pivot
}

function makeScene(id) {
  const build = builders[id] || builders.other
  const pivot = normalize(build(COLORS[id] ?? COLORS.other))
  const scene = new THREE.Scene()
  scene.add(new THREE.AmbientLight(0xffffff, 0.9))
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(3, 4, 5)
  const rim = new THREE.DirectionalLight(0xffffff, 0.8)
  rim.position.set(-4, -1, -3)
  scene.add(key, rim, pivot)
  return { scene, pivot }
}

// ---------- shared renderer + animation loop ----------
let renderer = null
let camera = null
let failed = false
let raf = 0
let last = 0
const items = new Set()
const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const wrap = (x) => ((((x + Math.PI) % TAU) + TAU) % TAU) - Math.PI

function ensureRenderer() {
  if (renderer) return true
  if (failed) return false
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(SIZE, SIZE, false)
    renderer.setClearColor(0x000000, 0)
    camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20)
    camera.position.set(0, 0, 6)
    return true
  } catch {
    failed = true // WebGL unavailable: callers keep the static icon
    return false
  }
}

function tick(now) {
  raf = requestAnimationFrame(tick)
  const dt = Math.min(0.05, (now - last) / 1000 || 0)
  last = now

  for (const it of items) {
    let draw = it.dirty
    const k = Math.min(1, dt * 6)

    if (it.isActive() && !reduceMotion) {
      it.angle += dt * 1.1
      it.t += dt * 2
      it.pivot.position.y = Math.sin(it.t) * 0.05
      draw = true
    } else {
      const d = wrap(REST_ANGLE - it.angle)
      if (Math.abs(d) > 0.002) {
        it.angle += d * k
        draw = true
      }
      if (Math.abs(it.pivot.position.y) > 0.001) {
        it.pivot.position.y *= 1 - k
        draw = true
      }
    }

    if (!draw) continue
    it.dirty = false
    it.pivot.rotation.y = it.angle
    renderer.render(it.scene, camera)
    const { canvas, ctx } = it
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(renderer.domElement, 0, 0, canvas.width, canvas.height)
  }
}

function dispose(scene) {
  scene.traverse((o) => {
    o.geometry?.dispose()
    o.material?.dispose()
  })
}

/**
 * Starts rendering the icon for category `id` into `canvas`.
 * `isActive()` is polled every frame; the active icon spins and bobs.
 * Returns an unmount function, or null when WebGL is unavailable.
 */
export function mountIcon(id, canvas, isActive) {
  if (!ensureRenderer()) return null
  canvas.width = canvas.height = Math.round(SIZE * Math.min(window.devicePixelRatio || 1, 2))
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const { scene, pivot } = makeScene(id)
  const item = { canvas, ctx, scene, pivot, isActive, angle: REST_ANGLE, t: Math.random() * TAU, dirty: true }
  items.add(item)
  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
  return () => {
    items.delete(item)
    dispose(scene)
    if (!items.size) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
}
