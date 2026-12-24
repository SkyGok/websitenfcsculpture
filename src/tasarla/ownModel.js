// Opens the customer's own 3D file, in this browser only: it is never uploaded.
import { Box3, BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'
import { BASE } from './art'

const TALLEST = 92 // mm in the scene, next to a base of BASE.radius
const WIDEST = BASE.radius - 4

const readers = {
  stl: async data => {
    const { STLLoader } = await import('three/addons/loaders/STLLoader.js')
    return [new STLLoader().parse(data)]
  },
  obj: async data => {
    const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js')
    return meshes(new OBJLoader().parse(new TextDecoder().decode(data)))
  },
  '3mf': async data => {
    const { ThreeMFLoader } = await import('three/addons/loaders/3MFLoader.js')
    return meshes(new ThreeMFLoader().parse(data))
  },
}
// These come from printing and CAD programs, where z points up.
const zUp = ['stl', '3mf']

function meshes(object) {
  const found = []
  object.updateMatrixWorld(true)
  object.traverse(o => { if (o.isMesh) found.push(o.geometry.clone().applyMatrix4(o.matrixWorld)) })
  return found
}

// Centres the model on the base and scales it to fit there.
function settle(geometry) {
  geometry.computeBoundingBox()
  const box = geometry.boundingBox
  const middle = box.getCenter(new Vector3())
  geometry.translate(-middle.x, -box.min.y, -middle.z)
  const { array } = geometry.attributes.position
  let reach = 0
  for (let i = 0; i < array.length; i += 3) reach = Math.max(reach, Math.hypot(array[i], array[i + 2]))
  const scale = Math.min(TALLEST / (box.max.y - box.min.y), WIDEST / reach)
  if (!Number.isFinite(scale) || scale <= 0) throw new Error('empty or flat model')
  geometry.scale(scale, scale, scale).translate(0, -0.2, 0)
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  return geometry
}

export const extensionOf = name => name.split('.').pop().toLowerCase()
export const canShow = name => extensionOf(name) in readers

export async function openModel(file) {
  const kind = extensionOf(file.name)
  const parts = (await readers[kind](await file.arrayBuffer())).map(g => (g.index ? g.toNonIndexed() : g))
  const length = parts.reduce((sum, g) => sum + (g.attributes.position?.array.length ?? 0), 0)
  if (!length) throw new Error('no surface in the file')
  const all = new Float32Array(length)
  let at = 0
  for (const g of parts) {
    all.set(g.attributes.position.array, at)
    at += g.attributes.position.array.length
    g.dispose()
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(all, 3))
  if (new Box3().setFromBufferAttribute(geometry.attributes.position).isEmpty()) throw new Error('empty model')
  geometry.computeVertexNormals()
  if (zUp.includes(kind)) geometry.rotateX(-Math.PI / 2)
  return settle(geometry)
}

// A quarter turn, for files that come in lying on their side.
export const layOver = (geometry, axis) =>
  settle(geometry.clone()[axis === 'x' ? 'rotateX' : 'rotateZ'](Math.PI / 2))
