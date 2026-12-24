// The 3D view. It draws only when something changes, so an open page stays idle.
import {
  ACESFilmicToneMapping, CanvasTexture, CircleGeometry, CylinderGeometry, DirectionalLight, Euler, Group, Mesh,
  MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { baseGeometry, builders } from './models'
import { BASE, drawLogo, drawName, drawNfcMark, NAME_ARC, NAME_BAND } from './art'
import { colorOf } from './options'

const LAYER = 0.9 // mm between the visible print lines (coarser than a real print)

// Plastic with the fine horizontal lines a 3D printer leaves. The lines fade out
// where they would be too small to draw cleanly.
function plastic() {
  const material = new MeshStandardMaterial({ roughness: 0.56 })
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vPrintY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPrintY = (modelMatrix * vec4(position, 1.0)).y;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vPrintY;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float line = vPrintY * ${(2 * Math.PI / LAYER).toFixed(4)};
        float fade = 1.0 - smoothstep(0.8, 2.4, fwidth(line));
        vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        normal = normalize(normal + up * cos(line) * 0.1 * fade * (1.0 - abs(dot(normal, up))));`)
  }
  return material
}

function texture(el) {
  const t = new CanvasTexture(el)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

const sticker = map => new MeshStandardMaterial({
  map, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
})

export function createScene(container) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  const canvas = renderer.domElement
  container.append(canvas)

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04)
  pmrem.dispose()
  scene.environment = environment.texture
  scene.environmentIntensity = 0.55

  const sun = new DirectionalLight('#fff6ea', 2.3)
  sun.position.set(-70, 150, 110)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.4
  Object.assign(sun.shadow.camera, { left: -100, right: 100, top: 110, bottom: -90, near: 20, far: 380 })
  const rimLight = new DirectionalLight('#cfc4ff', 0.8)
  rimLight.position.set(90, 60, -110)
  scene.add(sun, rimLight)

  const floor = new Mesh(new CircleGeometry(300, 48).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.38 }))
  floor.receiveShadow = true
  scene.add(floor)

  const materials = {
    main: plastic(), detail: plastic(), base: plastic(),
    dark: new MeshStandardMaterial({ color: '#2a1509', roughness: 0.25 }),
  }
  const solid = (geometry, material) => {
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    return mesh
  }

  scene.add(solid(baseGeometry(), materials.base))
  const nfc = new Mesh(new PlaneGeometry(11, 11).rotateX(-Math.PI / 2), sticker(texture(drawNfcMark())))
  nfc.position.set(0, BASE.height + 0.05, 40)
  nfc.receiveShadow = true
  scene.add(nfc)

  const nameplate = new Mesh(
    new CylinderGeometry(BASE.radius + 0.06, BASE.radius + 0.06, NAME_BAND, 96, 1, true, -NAME_ARC / 2, NAME_ARC),
    sticker(null),
  )
  nameplate.position.y = BASE.height / 2
  scene.add(nameplate)

  // Each sculpture is built the first time it is chosen, then kept.
  const sculptures = {}
  function sculpture(id) {
    if (!sculptures[id]) {
      const { parts, logo } = builders[id]()
      const group = new Group()
      for (const { geometry, role } of parts) group.add(solid(geometry, materials[role]))
      const logoGroup = new Group()
      const logoMaterial = sticker(null)
      if (logo.badge) {
        const { radius, at } = logo.badge
        const plate = solid(new CylinderGeometry(radius, radius, 3, 64).rotateX(Math.PI / 2), materials.main)
        const face = new Mesh(new PlaneGeometry(radius * 1.36, radius * 1.36), logoMaterial)
        face.position.z = 1.56
        logoGroup.add(plate, face)
        logoGroup.position.set(...at)
      } else {
        const { target, at, size } = logo
        const surface = new Mesh(target)
        logoGroup.add(new Mesh(
          new DecalGeometry(surface, new Vector3(...at), new Euler(), new Vector3(size, size, 24)), logoMaterial,
        ))
      }
      group.add(logoGroup)
      group.position.y = BASE.height
      scene.add(group)
      sculptures[id] = { group, logoGroup, logoMaterial }
    }
    return sculptures[id]
  }

  const camera = new PerspectiveCamera(28, 1, 10, 2000)
  const controls = new OrbitControls(camera, canvas)
  Object.assign(controls, {
    enablePan: false, enableZoom: false, enableDamping: true, dampingFactor: 0.12,
    minPolarAngle: 0.7, maxPolarAngle: 1.52,
  })
  controls.target.set(0, 56, 0)
  canvas.style.touchAction = 'pan-y' // sideways turns the sculpture, up and down scrolls the page

  let zoom = 1
  let turn = 0 // radians still to turn after a button press
  let frame = 0
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')

  function draw() {
    frame = 0
    if (turn) {
      const step = calm.matches || Math.abs(turn) < 0.004 ? turn : turn * 0.16
      turn -= step
      camera.position.sub(controls.target).applyAxisAngle(new Vector3(0, 1, 0), step).add(controls.target)
    }
    const moving = controls.update()
    renderer.render(scene, camera)
    if (moving || turn) request()
  }
  function request() {
    frame ||= requestAnimationFrame(draw)
  }
  controls.addEventListener('change', request)
  controls.addEventListener('start', request)

  function place(direction) {
    const half = Math.tan((camera.fov / 2) * Math.PI / 180)
    const distance = Math.max(76 / half, 62 / (half * camera.aspect)) / zoom
    camera.position.copy(controls.target).addScaledVector(direction.normalize(), distance)
    camera.updateProjectionMatrix()
    request()
  }
  const front = () => new Vector3(-0.24, 0.27, 1)
  const direction = () => camera.position.clone().sub(controls.target)

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    place(direction().lengthSq() > 1 && camera.position.lengthSq() ? direction() : front())
  })
  resize.observe(container)

  const setMap = (material, el) => {
    material.map?.dispose()
    material.map = el && texture(el)
    material.needsUpdate = true
  }
  let shown = {}

  return {
    update(design, logo) {
      const { main, detail } = design.colors[design.model]
      materials.main.color.set(colorOf(main).hex)
      materials.detail.color.set(colorOf(detail).hex)
      materials.base.color.set(colorOf(design.base).hex)
      nameplate.material.color.set(colorOf(design.text).hex)
      nfc.material.color.set(colorOf(design.text).hex)

      const name = design.name.trim()
      if (name !== shown.name) setMap(nameplate.material, name && drawName(name))
      nameplate.visible = !!name

      const current = sculpture(design.model)
      for (const s of Object.values(sculptures)) s.group.visible = s === current
      current.logoGroup.visible = !!logo.image
      if (logo.image && (current.logo?.image !== logo.image || current.logo.oneColor !== logo.oneColor)) {
        setMap(current.logoMaterial, drawLogo(logo.image, logo.oneColor))
        current.logo = logo
      }
      // One-colour logos take the detail colour, so they need no extra filament.
      current.logoMaterial.color.set(logo.oneColor ? colorOf(detail).hex : '#fff')

      shown = { name }
      request()
    },
    turn(angle) {
      turn += angle
      request()
    },
    zoom(factor) {
      zoom = Math.min(2.2, Math.max(1, zoom * factor))
      place(direction())
    },
    reset() {
      zoom = 1
      turn = 0
      place(front())
    },
    dispose() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      controls.dispose()
      scene.traverse(o => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.dispose()
      })
      environment.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
