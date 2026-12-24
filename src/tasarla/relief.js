// Raised and engraved artwork. A patch is a fine piece of skin laid exactly over
// a part of the sculpture; the artwork pushes it out or in. The surface below the
// patch is cut away, so that an engraving is not hidden behind it.
import {
  BufferGeometry, CanvasTexture, Color, DataTexture, Float32BufferAttribute, LinearFilter, Mesh,
  MeshDepthMaterial, MeshStandardMaterial, RedFormat, RGBADepthPacking, SRGBColorSpace, Vector2, Vector4,
} from 'three'
import { heightMap } from './art'

const LAYER = 0.9 // mm between the visible print lines (coarser than a real print)
const CELL = 0.2 // mm between the points of a patch

const replace = (source, ...pairs) => pairs.reduce((s, [from, to]) => s.replace(from, `${from}\n${to}`), source)

const cutVertex = shader => {
  shader.vertexShader = replace(shader.vertexShader,
    ['#include <common>', 'varying vec3 vPlace;'],
    ['#include <begin_vertex>', 'vPlace = position;'])
}
const CUT_PARS = 'varying vec3 vPlace; uniform vec4 uCut; uniform bool uCutOn;'
const CUT = 'if (uCutOn && vPlace.z > uCut.w && abs(vPlace.x) < uCut.x && vPlace.y > uCut.y && vPlace.y < uCut.z) discard;'

// Plastic with the fine horizontal lines a 3D printer leaves. The lines fade out
// where they would be too small to draw cleanly.
export function plastic({ cut, art } = {}) {
  const material = new MeshStandardMaterial({ roughness: 0.56 })
  if (art) material.defines.USE_UV = ''
  material.customProgramCacheKey = () => `plastic ${!!cut} ${!!art}`
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, cut, art)
    shader.vertexShader = replace(shader.vertexShader,
      ['#include <common>', 'varying float vPrintY;'],
      ['#include <begin_vertex>', 'vPrintY = (modelMatrix * vec4(position, 1.0)).y;'])
    if (cut) cutVertex(shader)
    shader.fragmentShader = replace(shader.fragmentShader,
      ['#include <common>', `varying float vPrintY;
        ${cut ? CUT_PARS : ''}
        ${art ? 'uniform sampler2D uArt; uniform sampler2D uHeight; uniform vec3 uInk; uniform float uDepth; uniform vec2 uSize; uniform vec2 uTexel;' : ''}`],
      ['#include <color_fragment>', `${cut ? CUT : ''}
        ${art ? 'vec4 art = texture2D(uArt, vUv); diffuseColor.rgb = diffuseColor.rgb * (1.0 - art.a) + art.rgb * uInk;' : ''}`],
      ['#include <normal_fragment_maps>', `
        vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        ${art ? `vec2 slope = uDepth / (2.0 * uTexel * uSize) * vec2(
          texture2D(uHeight, vUv + vec2(uTexel.x, 0.0)).r - texture2D(uHeight, vUv - vec2(uTexel.x, 0.0)).r,
          texture2D(uHeight, vUv + vec2(0.0, uTexel.y)).r - texture2D(uHeight, vUv - vec2(0.0, uTexel.y)).r);
        vec3 across = normalize(cross(up, normal));
        normal = normalize(normal - across * slope.x - cross(normal, across) * slope.y);` : ''}
        float line = vPrintY * ${(2 * Math.PI / LAYER).toFixed(4)};
        float fade = 1.0 - smoothstep(0.8, 2.4, fwidth(line));
        normal = normalize(normal + up * cos(line) * 0.1 * fade * (1.0 - abs(dot(normal, up))));`])
  }
  return material
}

// Leaves a hole for a patch in the front of a mesh, in the picture and in its shadow.
// box: half the width, lowest and highest y, and the z it starts from.
export function cutOut(mesh, [halfWidth, bottom, top, back]) {
  const overlap = 0.1
  const cut = { uCut: { value: new Vector4(halfWidth - overlap, bottom + overlap, top - overlap, back) }, uCutOn: { value: false } }
  mesh.material = plastic({ cut })
  mesh.customDepthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking })
  mesh.customDepthMaterial.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, cut)
    cutVertex(shader)
    shader.fragmentShader = replace(shader.fragmentShader,
      ['#include <common>', CUT_PARS],
      ['#include <clipping_planes_fragment>', CUT])
  }
  return on => { cut.uCutOn.value = on }
}

// pointAt(u, v) -> { at, normal }, for u and v from 0 to 1. Size in mm.
export function createPatch(width, height, pointAt) {
  const [nx, ny] = [Math.round(width / CELL), Math.round(height / CELL)]
  const rest = []
  const normals = []
  const uvs = []
  const index = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const { at, normal } = pointAt(i / nx, j / ny)
    rest.push(...at)
    normals.push(...normal)
    uvs.push(i / nx, j / ny)
    if (i < nx && j < ny) {
      const a = j * (nx + 1) + i
      index.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(rest, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setIndex(index)

  const art = {
    uArt: { value: null }, uHeight: { value: null }, uInk: { value: new Color() },
    uDepth: { value: 0 }, uSize: { value: new Vector2(width, height) }, uTexel: { value: new Vector2(1, 1) },
  }
  const material = plastic({ art })
  Object.assign(material, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  const mesh = new Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.frustumCulled = false

  let map = null
  const clear = () => {
    art.uArt.value?.dispose()
    art.uHeight.value?.dispose()
  }
  return {
    mesh,
    ink: art.uInk.value,
    setArt(el) {
      clear()
      map = heightMap(el, Math.round(width / 0.11))
      const picture = new CanvasTexture(el)
      Object.assign(picture, { colorSpace: SRGBColorSpace, anisotropy: 8, premultiplyAlpha: true })
      const heights = new DataTexture(map.data, map.width, map.height, RedFormat)
      Object.assign(heights, { flipY: true, unpackAlignment: 1, minFilter: LinearFilter, magFilter: LinearFilter, needsUpdate: true })
      art.uArt.value = picture
      art.uHeight.value = heights
      art.uTexel.value.set(1 / map.width, 1 / map.height)
    },
    // depth in mm: above zero stands out, below zero is engraved
    setDepth(depth) {
      art.uDepth.value = depth
      const position = geometry.attributes.position
      for (let k = 0; k < position.count; k++) {
        const x = Math.min(map.width - 1, Math.floor(uvs[2 * k] * map.width))
        const y = Math.min(map.height - 1, Math.floor((1 - uvs[2 * k + 1]) * map.height))
        const h = depth * map.data[y * map.width + x] / 255
        position.setXYZ(k, rest[3 * k] + normals[3 * k] * h, rest[3 * k + 1] + normals[3 * k + 1] * h, rest[3 * k + 2] + normals[3 * k + 2] * h)
      }
      position.needsUpdate = true
    },
    dispose: clear,
  }
}
