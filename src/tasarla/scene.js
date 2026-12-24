// The 3D view. It draws only when something changes, so an open page stays idle.
import {
  ACESFilmicToneMapping, CanvasTexture, CircleGeometry, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { baseGeometry, builders } from './models'
import { BASE, drawLogo, drawName, drawNfcMark, NAME_ARC, NAME_BAND } from './art'
import { colorOf, diameterOf, heightOf } from './options'
import { createPatch, cutOut, plastic } from './relief'

const RELIEF = 1.5 // mm the name and logo stand out or go in, whatever the size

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

  // Every material that shows a colour the customer picks, by part
  const painted = { main: [plastic()], detail: [plastic()], base: [] }
  const materials = {
    main: painted.main[0],
    detail: painted.detail[0],
    dark: new MeshStandardMaterial({ color: '#2a1509', roughness: 0.25 }),
  }
  const solid = (geometry, material) => {
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    return mesh
  }

  const base = solid(baseGeometry())
  const cutName = cutOut(base, [
    BASE.radius * Math.sin(NAME_ARC / 2), BASE.bevel, BASE.height - BASE.bevel, 0,
  ])
  const nameplate = createPatch(NAME_ARC * BASE.radius, NAME_BAND, (u, v) => {
    const angle = (u - 0.5) * NAME_ARC
    const normal = [Math.sin(angle), 0, Math.cos(angle)]
    return { at: [normal[0] * BASE.radius, BASE.bevel + v * NAME_BAND, normal[2] * BASE.radius], normal }
  })
  painted.base.push(base.material, nameplate.mesh.material)
  scene.add(base, nameplate.mesh)
  const nfc = new Mesh(new PlaneGeometry(11, 11).rotateX(-Math.PI / 2), sticker(texture(drawNfcMark())))
  nfc.position.set(0, BASE.height + 0.05, 40)
  nfc.receiveShadow = true
  scene.add(nfc)

  // Each sculpture is built the first time it is chosen, then kept.
  const sculptures = {}
  function sculpture(id) {
    if (!sculptures[id]) {
      const { parts, logo } = builders[id]()
      const group = new Group()
      let carrier
      for (const part of parts) {
        const mesh = solid(part.geometry, materials[part.role])
        if (part.carrier) carrier = mesh
        group.add(mesh)
      }
      const { y: middle, size, depthAt } = logo
      const cutLogo = cutOut(carrier, [size / 2, middle - size / 2, middle + size / 2, 0])
      const patch = createPatch(size, size, (u, v) => {
        const [x, y, e] = [(u - 0.5) * size, middle + (v - 0.5) * size, 0.2]
        const slope = [
          (depthAt(x - e, y) - depthAt(x + e, y)) / (2 * e), (depthAt(x, y - e) - depthAt(x, y + e)) / (2 * e), 1,
        ]
        const length = Math.hypot(...slope)
        return { at: [x, y, depthAt(x, y)], normal: slope.map(n => n / length) }
      })
      painted.main.push(carrier.material, patch.mesh.material)
      group.add(patch.mesh)
      const showLogo = on => {
        cutLogo(on)
        patch.mesh.visible = on
        if (logo.badge) carrier.visible = on
      }
      group.position.y = BASE.height
      scene.add(group)
      sculptures[id] = { group, patch, showLogo }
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
  let fill = 0.9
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
    const distance = Math.max(76 / half, 62 / (half * camera.aspect)) / (zoom * fill)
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

  let shown = {}

  return {
    update(design, logo) {
      const current = sculpture(design.model)
      for (const s of Object.values(sculptures)) s.group.visible = s === current

      const { main, detail } = design.colors[design.model]
      for (const [part, id] of Object.entries({ main, detail, base: design.base })) {
        for (const material of painted[part]) material.color.set(colorOf(id).hex)
      }
      nameplate.ink.set(colorOf(design.text).hex)
      nfc.material.color.set(colorOf(design.text).hex)
      // One-colour logos take the detail colour, so they need no extra filament.
      current.patch.ink.set(logo.oneColor ? colorOf(detail).hex : '#fff')

      // The sculpture keeps its own units, so a bigger one gets a finer relief.
      const diameter = diameterOf(design)
      const depth = RELIEF * (2 * BASE.radius) / (diameter * 10)
      const signed = relief => (relief === 'oyma' ? -depth : depth)

      const name = design.name.trim()
      const nameDepth = signed(design.nameRelief)
      if (name && (name !== shown.name || nameDepth !== shown.nameDepth)) {
        if (name !== shown.name) nameplate.setArt(drawName(name))
        nameplate.setDepth(nameDepth)
        shown.name = name
        shown.nameDepth = nameDepth
      }
      nameplate.mesh.visible = !!name
      cutName(!!name)

      current.showLogo(!!logo.image)
      if (logo.image) {
        const logoDepth = signed(design.logoRelief)
        const changed = current.logo?.image !== logo.image || current.logo.oneColor !== logo.oneColor
        if (changed) current.patch.setArt(drawLogo(logo.image, logo.oneColor))
        if (changed || logoDepth !== current.logoDepth) current.patch.setDepth(logoDepth)
        Object.assign(current, { logo, logoDepth })
      }

      // Bigger sizes fill more of the view, though not in full proportion.
      const nextFill = Math.min(1, 0.9 * (heightOf(design) / 12) ** 0.25)
      if (nextFill !== fill) {
        fill = nextFill
        place(direction())
      }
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
      nameplate.dispose()
      for (const s of Object.values(sculptures)) s.patch.dispose()
      controls.dispose()
      scene.traverse(o => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.dispose()
        o.customDepthMaterial?.dispose()
      })
      environment.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
