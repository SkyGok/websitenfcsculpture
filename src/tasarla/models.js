// The sculptures, built from code: no model files to download and no licence to
// follow. Units are millimetres, y is up, and y = 0 is the top of the base.
//
// Each entry returns:
//   parts: [{ geometry, role }]  role is 'main', 'detail' or 'dark' (not a choice);
//          the part that carries the logo also has `carrier: true`
//   logo:  { y, size, depthAt } where the logo goes: a square centred on x = 0, and
//          depthAt(x, y) = z of the front surface there. `badge: true` means the
//          carrier is a plate that is only there with a logo.
//
// To use a real printable model instead, export its parts as GLB, load them with
// GLTFLoader and return the geometries here in the same form.
import {
  BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry,
  Float32BufferAttribute, LatheGeometry, Path, Shape, TorusGeometry, Vector2, Vector3,
} from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { BASE } from './art'

const lathe = (points, segments = 96) =>
  new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), segments)

// A flat-sided base: a polygon with rounded corners, seen from above with the front
// at the bottom. The bevel is added by the extrusion, so the outline is drawn smaller.
function slab(corners, round) {
  const { height: h, bevel: b } = BASE
  const points = corners.map(([x, y]) => new Vector2(x, y))
  const shape = new Shape()
  points.forEach((corner, i) => {
    const towards = other => corner.clone().add(other.clone().sub(corner).setLength(round))
    const from = towards(points.at(i - 1))
    const to = towards(points[(i + 1) % points.length])
    if (i) shape.lineTo(from.x, from.y)
    else shape.moveTo(from.x, from.y)
    shape.quadraticCurveTo(corner.x, corner.y, to.x, to.y)
  })
  shape.closePath()
  const solid = new ExtrudeGeometry(shape, {
    depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 6, curveSegments: 16,
  }).translate(0, 0, b).rotateX(-Math.PI / 2)
  return toCreasedNormals(solid, 0.6)
}

const block = (width, depth) => {
  const [x, y] = [width / 2 - BASE.bevel, depth / 2 - BASE.bevel]
  return slab([[-x, -y], [x, -y], [x, y], [-x, y]], 5)
}

// One flat side in front, for the name; the point is at the back.
function triangle() {
  const front = BASE.radius - BASE.bevel
  const tall = 122 - 3 * BASE.bevel
  const half = tall / Math.sqrt(3)
  return slab([[-half, -front], [half, -front], [0, tall - front]], 17)
}

export const baseBuilders = { daire: roundBase, kare: () => block(96, 96), dikdortgen: () => block(126, 96), ucgen: triangle }

function roundBase() {
  const { radius: r, height: h, bevel: b } = BASE
  const points = [[0, 0], [r - b, 0]]
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI / 2
    points.push([r - b + b * Math.sin(a), b - b * Math.cos(a)])
  }
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI / 2
    points.push([r - b + b * Math.cos(a), h - b + b * Math.sin(a)])
  }
  points.push([0, h])
  return lathe(points, 128)
}

// A tube whose cross-section changes along the curve. size(t) -> [width, depth]
function sweep(curve, size, steps = 64, sides = 24) {
  const frames = curve.computeFrenetFrames(steps)
  const positions = []
  const index = []
  const p = new Vector3()
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const [w, d] = size(t)
    curve.getPointAt(t, p)
    const side = new Vector3().crossVectors(frames.tangents[i], new Vector3(0, 0, 1)).normalize()
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2
      positions.push(
        p.x + side.x * Math.cos(a) * w,
        p.y + side.y * Math.cos(a) * w,
        p.z + Math.sin(a) * d,
      )
      if (i < steps) {
        const [q, r] = [i * sides + j, i * sides + (j + 1) % sides]
        index.push(q, r, q + sides, r, r + sides, q + sides)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

function cup() {
  const outer = [[15, 0], [17, 0.6], [18, 2.5], [21, 6], [25.5, 12], [28.8, 20], [30.6, 29], [31.5, 38], [32, 45]]
  const outerSmooth = new CatmullRomCurve3(outer.map(([x, y]) => new Vector3(x, y, 0)))
    .getPoints(48).map(p => [p.x, p.y])
  const rim = [[31.8, 46.2], [31, 46.9], [30, 46.9], [29.2, 46.2], [28.9, 45]]
  const radiusAt = y => {
    const i = Math.max(1, outerSmooth.findIndex(p => p[1] >= y))
    const [[r0, y0], [r1, y1]] = [outerSmooth[i - 1], outerSmooth[i]]
    return r0 + (r1 - r0) * (y - y0) / (y1 - y0)
  }
  const body = lathe([[0, 0], ...outerSmooth, ...rim, [28.4, 40], [0, 40]], 192)
  const handle = sweep(
    new CatmullRomCurve3([[28, 36], [38, 39.5], [47, 34], [47, 24], [39, 14.5], [25, 12]].map(([x, y]) => new Vector3(x, y, 0))),
    () => [2.9, 4],
  )
  const steam = points => sweep(
    new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, y, 0))),
    t => {
      const w = 0.25 + 4.6 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)) ** 0.8
      return [w, Math.min(w, 3)]
    },
  )
  return {
    parts: [
      { geometry: body, role: 'main', carrier: true },
      { geometry: handle, role: 'main' },
      { geometry: new CylinderGeometry(28.6, 28.6, 1, 96).translate(0, 41.5, 0), role: 'dark' },
      { geometry: steam([[-3, 35], [-13, 51], [-12, 63], [-4, 74], [-3, 85], [-9, 97]]), role: 'detail' },
      { geometry: steam([[11, 35], [4, 49], [8, 60], [15, 68], [15, 76], [10, 84]]), role: 'detail' },
    ],
    logo: { y: 27, size: 27, depthAt: (x, y) => Math.sqrt(radiusAt(y) ** 2 - x * x) },
  }
}

function scissors() {
  const pivot = 42
  const parts = []
  for (const side of [1, -1]) {
    const place = (geometry, angle) => geometry
      .rotateZ(angle * side).translate(0, pivot, side * 1.9)

    const blade = new Shape()
    blade.moveTo(-5.2 * side, -7)
    blade.lineTo(-5.4 * side, 6)
    blade.lineTo(-1.6 * side, 57)
    blade.quadraticCurveTo(0, 60.5, 1.4 * side, 57)
    blade.lineTo(5.4 * side, 5)
    blade.lineTo(5.2 * side, -7)
    blade.closePath()
    const bevel = { bevelEnabled: true, bevelSize: 0.7, bevelThickness: 0.7, bevelSegments: 3, curveSegments: 16 }
    parts.push({
      geometry: place(new ExtrudeGeometry(blade, { depth: 2.2, ...bevel }).translate(0, 0, -1.1), -0.23),
      role: 'detail',
    })

    // Handle: a rounded shank that runs into an oval finger ring.
    const shank = sweep(
      new CatmullRomCurve3([[0, -3], [0.6 * side, -10], [1.5 * side, -19]].map(([x, y]) => new Vector3(x, y, 0))),
      t => [5.4 - t * 0.9, 3 + t * 0.8], 24,
    )
    parts.push({ geometry: place(shank, 0.52), role: 'main' })
    const ring = new Shape().absellipse(0, 0, 13.5, 16, 0, Math.PI * 2)
    ring.holes.push(new Path().absellipse(0, 0, 8.6, 11, 0, Math.PI * 2))
    parts.push({
      geometry: place(
        new ExtrudeGeometry(ring, { depth: 3.4, bevelEnabled: true, bevelSize: 1.8, bevelThickness: 2, bevelSegments: 6, curveSegments: 48 })
          .translate(2 * side, -33, -1.7), 0.52,
      ),
      role: 'main',
    })
  }
  parts.push({ geometry: new CylinderGeometry(4, 4, 12, 40).rotateX(Math.PI / 2).translate(0, pivot, 0), role: 'main' })
  parts.push({
    geometry: new CylinderGeometry(13, 13, 4, 96).rotateX(Math.PI / 2).translate(0, pivot, 6.5),
    role: 'main',
    carrier: true,
  })
  return { parts, logo: { badge: true, y: pivot, size: 17.6, depthAt: () => 8.5 } }
}

// The tooth is a smooth blend of simple solids, turned into a mesh once.
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

function toothDistance(x, y, z) {
  const ax = Math.abs(x)
  const az = Math.abs(z)
  // Crown: a rounded block, a little narrower at the neck
  const pinch = 1 - 0.0045 * Math.max(0, 46 - y)
  const qx = Math.max(ax / pinch - 9.5, 0)
  const qy = Math.max(Math.abs(y - 41) - 3.5, 0)
  const qz = Math.max(az / pinch - 6.5, 0)
  let d = Math.hypot(qx, qy, qz) - 12.5
  // Four cusps on top
  d = smin(d, Math.hypot(ax - 11, y - 50, az - 8.5) - 9.5, 7)
  // Four roots, thinner towards the tip
  const t = Math.min(1, Math.max(0, (30 - y) / 27))
  const root = Math.hypot(ax - (12 + t * 1.5), y - (30 - 27 * t), az - (8.5 + t)) - (9.2 - 4.6 * t)
  d = smin(d, root, 7)
  // The hollow between the cusps
  const hollow = Math.min(Math.hypot(ax, y - 64) - 7, Math.hypot(az, y - 64) - 6.5)
  return -smin(-d, hollow, 9)
}

// Surface nets: one vertex per cell the surface crosses, one quad per crossed edge.
function meshFrom(distance, min, max, step) {
  const n = min.map((m, i) => Math.ceil((max[i] - m) / step) + 1)
  const id = (i, j, k) => i + n[0] * (j + n[1] * k)
  const at = (i, j, k) => [min[0] + i * step, min[1] + j * step, min[2] + k * step]
  const field = new Float32Array(n[0] * n[1] * n[2])
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    field[id(i, j, k)] = distance(...at(i, j, k))
  }
  const vertex = new Int32Array(field.length).fill(-1)
  const positions = []
  const normals = []
  const e = 0.05
  const layer = n[0] * n[1]
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    // Most cells are wholly inside or outside; skip those cheaply.
    const o = id(i, j, k)
    const inside = field[o] < 0
    if (inside === field[o + 1] < 0 && inside === field[o + n[0]] < 0 && inside === field[o + n[0] + 1] < 0
      && inside === field[o + layer] < 0 && inside === field[o + layer + 1] < 0
      && inside === field[o + layer + n[0]] < 0 && inside === field[o + layer + n[0] + 1] < 0) continue
    const sum = [0, 0, 0]
    let count = 0
    for (let axis = 0; axis < 3; axis++) for (let c = 0; c < 4; c++) {
      const a = [i, j, k]
      a[(axis + 1) % 3] += c & 1
      a[(axis + 2) % 3] += c >> 1
      const b = [...a]
      b[axis]++
      const [fa, fb] = [field[id(...a)], field[id(...b)]]
      if (fa < 0 === fb < 0) continue
      a[axis] += fa / (fa - fb)
      for (let s = 0; s < 3; s++) sum[s] += a[s]
      count++
    }
    if (!count) continue
    const p = at(sum[0] / count, sum[1] / count, sum[2] / count)
    vertex[id(i, j, k)] = positions.length / 3
    positions.push(...p)
    const g = [0, 1, 2].map(s => {
      const [hi, lo] = [[...p], [...p]]
      hi[s] += e
      lo[s] -= e
      return distance(...hi) - distance(...lo)
    })
    const length = Math.hypot(...g) || 1
    normals.push(g[0] / length, g[1] / length, g[2] / length)
  }
  const index = []
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    for (let axis = 0; axis < 3; axis++) {
      const b = [i, j, k]
      b[axis]++
      const inside = field[id(i, j, k)] < 0
      if (inside === field[id(...b)] < 0) continue
      const corner = (u, v) => {
        const c = [i, j, k]
        c[(axis + 1) % 3] -= u
        c[(axis + 2) % 3] -= v
        return vertex[id(...c)]
      }
      const quad = [corner(1, 1), corner(0, 1), corner(0, 0), corner(1, 0)]
      const [p, q, r, s] = inside ? quad : quad.reverse()
      index.push(p, q, r, p, r, s)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setIndex(index)
  return geometry
}

function tooth() {
  const scale = 1.45
  // Walk from the front towards the tooth until the surface is reached
  const depthAt = (x, y) => {
    let z = 30
    for (let i = 0; i < 60; i++) {
      const d = toothDistance(x / scale, y / scale, z)
      if (Math.abs(d) < 0.002 || z < 0) break
      z -= d * 0.8
    }
    return z * scale
  }
  const geometry = meshFrom(toothDistance, [-30, -5, -26], [30, 66, 26], 1).scale(scale, scale, scale)
  return {
    parts: [
      { geometry, role: 'main', carrier: true },
      { geometry: new TorusGeometry(33, 1.5, 20, 128).rotateX(Math.PI / 2), role: 'detail' },
    ],
    logo: { y: 59, size: 26, depthAt },
  }
}

// A closed skin around the y axis. radius(angle, t) and height(t), t from 0 to 1.
function skin(radius, height, steps = 72, sides = 216) {
  const positions = []
  const index = []
  for (let i = 0; i <= steps; i++) for (let j = 0; j < sides; j++) {
    const a = (j / sides) * Math.PI * 2
    const r = radius(a, i / steps)
    positions.push(Math.sin(a) * r, height(i / steps), Math.cos(a) * r)
    if (i === steps) continue
    const [q, s] = [i * sides + j, i * sides + (j + 1) % sides]
    index.push(q, s, q + sides, s, s + sides, q + sides)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

function chefHat() {
  const straight = 25
  const profile = new CatmullRomCurve3(
    [[25, 12], [25, 24], [25.4, 36], [30, 45], [37.5, 54], [39, 64], [33, 73], [19, 78.5], [0.1, 80]].map(([x, y]) => new Vector3(x, y, 0)),
  ).getSpacedPoints(72)
  const at = t => profile[Math.round(t * 72)]
  const crown = skin((a, t) => {
    const { x, y } = at(t)
    const fold = Math.min(1, Math.max(0, (y - 38) / 16)) * Math.min(1, x / 25)
    return x * (1 - 0.055 * fold * (1 - Math.cos(a * 10)))
  }, t => at(t).y)
  return {
    parts: [
      { geometry: crown, role: 'main', carrier: true },
      { geometry: lathe([[0, 0], [27, 0], [27.6, 0.8], [27.6, 13.2], [27, 14], [24, 14]]), role: 'detail' },
    ],
    logo: { y: 25.5, size: 20, depthAt: x => Math.sqrt(straight ** 2 - x * x) },
  }
}

function bell() {
  const [radius, tall, foot] = [31, 45, 9]
  const dome = [[radius - 3, foot]]
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI / 2
    dome.push([radius * Math.cos(a), foot + 1 + tall * Math.sin(a)])
  }
  return {
    parts: [
      { geometry: lathe([[0, 0], [34.4, 0], [35, 0.8], [32.8, foot], [0, foot]]), role: 'detail' },
      { geometry: lathe(dome, 192), role: 'main', carrier: true },
      { geometry: new CylinderGeometry(3.4, 3.4, 9, 40).translate(0, foot + tall + 3.5, 0), role: 'main' },
      { geometry: lathe([[0, 0], [5, 0.4], [8, 3], [8, 5], [5, 8], [0, 8.6]]).translate(0, foot + tall + 6, 0), role: 'main' },
    ],
    logo: {
      y: 25,
      size: 20,
      depthAt: (x, y) => Math.sqrt(radius ** 2 * (1 - ((y - foot - 1) / tall) ** 2) - x * x),
    },
  }
}

function logoPlate() {
  const [radius, thick] = [39, 11]
  const hexagon = r => Array.from({ length: 6 }, (_, i) => new Vector2(r * Math.cos(i * Math.PI / 3), r * Math.sin(i * Math.PI / 3)))
  const middle = radius * Math.sin(Math.PI / 3) - 0.5
  const plate = new ExtrudeGeometry(new Shape(hexagon(radius - 1)), {
    depth: thick - 2, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 4,
  }).translate(0, middle, 1 - thick / 2)
  return {
    parts: [{ geometry: plate, role: 'main', carrier: true }],
    logo: { y: middle, size: 46, depthAt: () => thick / 2 },
  }
}

export const builders = { fincan: cup, makas: scissors, dis: tooth, 'sef-sapkasi': chefHat, zil: bell, logo: logoPlate, kendi: logoPlate }
