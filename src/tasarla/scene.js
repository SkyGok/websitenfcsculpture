// The 3D view. It draws only when something changes, so an open page stays idle.
import {
  ACESFilmicToneMapping, BufferGeometry, CanvasTexture, CircleGeometry, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { baseBuilders, builders } from './models'
import { BASE, drawLogo, drawName, drawNfcMark, NAME_ARC, NAME_BAND, sampleLogo } from './art'
import { baseOf, colorOf, heightOf, modelOf, scaleOf } from './options'
import { createPatch, cutOut, plastic } from './relief'

// Where the camera looks: at the whole sculpture, at the name, or at the tap point
const VIEWS = {
  whole: { target: [0, 53, 0], from: [-0.24, 0.27, 1], near: 1 },
  base: { target: [0, 14, 0], from: [-0.3, 0.95, 1], near: 1.1 },
  name: { target: [0, 24, 0], from: [0, 0.3, 1], near: 1.45 },
  nfc: { target: [0, 22, 18], from: [0.1, 0.75, 1], near: 1.55 },
}
const GLIDE = 380 // ms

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

  // Each base has its front at the same distance, so the name and the NFC mark keep
  // their place. Like the sculptures, a base is built once and kept.
  const stands = {}
  function stand(id) {
    if (!stands[id]) {
      const round = id === 'daire'
      const { room } = baseOf({ baseShape: id })
      const mesh = solid(baseBuilders[id]())
      const cutName = cutOut(mesh, [
        round ? BASE.radius * Math.sin(NAME_ARC / 2) : room / 2, BASE.bevel, BASE.height - BASE.bevel, round ? 0 : BASE.radius - 1,
      ])
      const nameplate = createPatch(round ? NAME_ARC * BASE.radius : room, NAME_BAND, (u, v) => {
        const y = BASE.bevel + v * NAME_BAND
        if (!round) return { at: [(u - 0.5) * room, y, BASE.radius], normal: [0, 0, 1] }
        const angle = (u - 0.5) * NAME_ARC
        const normal = [Math.sin(angle), 0, Math.cos(angle)]
        return { at: [normal[0] * BASE.radius, y, normal[2] * BASE.radius], normal }
      })
      painted.base.push(mesh.material, nameplate.mesh.material)
      const group = new Group()
      group.add(mesh, nameplate.mesh)
      group.visible = false
      scene.add(group)
      stands[id] = { group, nameplate, cutName, room }
    }
    return stands[id]
  }
  const nfc = new Mesh(new PlaneGeometry(12, 12).rotateX(-Math.PI / 2), sticker(texture(drawNfcMark())))
  nfc.position.set(0, BASE.height + 0.05, 40.5)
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
      group.visible = false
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
  let view = VIEWS.whole
  let glide = null // the camera on its way to another view
  controls.target.set(...view.target)
  canvas.style.touchAction = 'pan-y' // sideways turns the sculpture, up and down scrolls the page

  let zoom = 1
  let fill = 0.9
  let reach = 62 // half the width that has to fit in the view
  let turn = 0 // radians still to turn after a button press
  let frame = 0
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')

  function draw() {
    frame = 0
    if (glide) {
      const t = Math.min(1, (performance.now() - glide.start) / GLIDE)
      const eased = 1 - (1 - t) ** 3
      controls.target.lerpVectors(glide.from.target, glide.to.target, eased)
      camera.position.lerpVectors(glide.from.position, glide.to.position, eased)
      if (t === 1) glide = null
    }
    if (turn) {
      const step = calm.matches || Math.abs(turn) < 0.004 ? turn : turn * 0.16
      turn -= step
      camera.position.sub(controls.target).applyAxisAngle(new Vector3(0, 1, 0), step).add(controls.target)
    }
    const moving = controls.update()
    renderer.render(scene, camera)
    if (moving || turn || glide) request()
  }
  function request() {
    frame ||= requestAnimationFrame(draw)
  }
  controls.addEventListener('change', request)
  controls.addEventListener('start', () => {
    if (glide) controls.target.copy(glide.to.target)
    glide = null
    request()
  })

  function place(direction) {
    const half = Math.tan((camera.fov / 2) * Math.PI / 180)
    const distance = Math.max(76 / half, reach / (half * camera.aspect)) / (zoom * fill * view.near)
    camera.position.copy(controls.target).addScaledVector(direction.normalize(), distance)
    camera.updateProjectionMatrix()
    request()
  }
  const front = () => new Vector3(...view.from)
  function arrive() { // at once, wherever the camera is
    glide = null
    controls.target.set(...view.target)
  }
  const direction = () => camera.position.clone().sub(controls.target)

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    if (glide) {
      arrive()
      return place(front())
    }
    place(direction().lengthSq() > 1 && camera.position.lengthSq() ? direction() : front())
  })
  resize.observe(container)

  // Builds the other sculptures while the page is idle, one at a time, so that
  // choosing one later shows it at once.
  let waiting = 0
  const idle = window.requestIdleCallback ?? (run => setTimeout(run, 300))
  const stopIdle = window.cancelIdleCallback ?? clearTimeout
  function buildAhead() {
    const next = Object.keys(builders).find(id => !sculptures[id])
    const base = Object.keys(baseBuilders).find(id => !stands[id])
    if (!next && !base) return
    waiting = idle(() => {
      if (base) stand(base)
      else sculpture(next)
      buildAhead()
    })
  }

  const samples = {}

  // The customer's own 3D file, in place of a sculpture
  const own = solid(new BufferGeometry(), materials.main)
  own.position.y = BASE.height
  own.visible = false
  scene.add(own)

  return {
    update(design, chosenLogo, ownGeometry) {
      let logo = chosenLogo
      const model = modelOf(design)
      if (model.own || (!logo.image && model.sample)) {
        logo = { image: samples[model.id] ??= sampleLogo(model.own ? '?' : 'LOGO'), oneColor: true }
      }
      own.visible = !!(model.own && ownGeometry)
      if (ownGeometry && own.geometry !== ownGeometry) {
        own.geometry.dispose()
        own.geometry = ownGeometry
      }
      const current = sculpture(design.model)
      for (const s of Object.values(sculptures)) s.group.visible = s === current && !own.visible

      const { id: baseId, reach: nextReach } = baseOf(design)
      const under = stand(baseId)
      for (const s of Object.values(stands)) s.group.visible = s === under

      const { main, detail } = design.colors[design.model]
      for (const [part, id] of Object.entries({ main, detail, base: design.base })) {
        for (const material of painted[part]) material.color.set(colorOf(id).hex)
      }
      under.nameplate.ink.set(colorOf(design.text).hex)
      // One-colour logos take the detail colour, so they need no extra filament.
      current.patch.ink.set(logo.oneColor ? colorOf(detail).hex : '#fff')

      // The sculpture keeps its own units, so a bigger one gets a finer relief.
      const depth = RELIEF / (scaleOf(design) * 10)
      const signed = relief => (relief === 'oyma' ? -depth : depth)

      const name = design.name.trim()
      const nameDepth = signed(design.nameRelief)
      if (name && (name !== under.name || nameDepth !== under.nameDepth)) {
        if (name !== under.name) under.nameplate.setArt(drawName(name, under.room))
        under.nameplate.setDepth(nameDepth)
        Object.assign(under, { name, nameDepth })
      }
      under.nameplate.mesh.visible = !!name
      under.cutName(!!name)

      current.showLogo(!!logo.image)
      if (logo.image) {
        const logoDepth = signed(design.logoRelief)
        const changed = current.logo?.image !== logo.image || current.logo.oneColor !== logo.oneColor
        if (changed) current.patch.setArt(drawLogo(logo.image, logo.oneColor))
        if (changed || logoDepth !== current.logoDepth) current.patch.setDepth(logoDepth)
        Object.assign(current, { logo, logoDepth })
      }

      // Bigger sizes fill more of the view, though not in full proportion.
      const nextFill = Math.min(1, 0.9 * (heightOf(design) / 15) ** 0.3)
      if (nextFill !== fill || nextReach !== reach) {
        fill = nextFill
        reach = nextReach
        if (glide) {
          arrive()
          place(front())
        } else place(direction())
      }
      request()
      if (!waiting) buildAhead()
    },
    // A small square picture of the sculpture from the front, for the cart
    picture() {
      const seen = camera.position.clone()
      const lookedAt = controls.target.clone()
      const [aspect, wasZoom, wasView] = [camera.aspect, zoom, view]
      zoom = 1
      view = VIEWS.whole
      controls.target.set(...view.target)
      camera.aspect = 1
      place(front())
      camera.lookAt(controls.target)
      const size = renderer.getSize(new Vector2())
      const ratio = renderer.getPixelRatio()
      renderer.setPixelRatio(1)
      renderer.setSize(256, 256, false)
      renderer.render(scene, camera)
      const small = document.createElement('canvas')
      small.width = small.height = 256
      const ctx = small.getContext('2d')
      ctx.fillStyle = '#2f2b4c'
      ctx.fillRect(0, 0, 256, 256)
      ctx.drawImage(canvas, 0, 0, 256, 256)
      renderer.setPixelRatio(ratio)
      renderer.setSize(size.x, size.y)
      zoom = wasZoom
      view = wasView
      controls.target.copy(lookedAt)
      camera.aspect = aspect
      camera.position.copy(seen)
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
      request()
      return small.toDataURL('image/jpeg', 0.85)
    },
    focus(id) {
      if (view === VIEWS[id]) return
      const from = { target: controls.target.clone(), position: camera.position.clone() }
      view = VIEWS[id]
      zoom = 1
      turn = 0
      arrive()
      place(front())
      if (calm.matches || !container.clientWidth) return
      glide = { from, to: { target: controls.target.clone(), position: camera.position.clone() }, start: performance.now() }
      controls.target.copy(from.target)
      camera.position.copy(from.position)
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
      arrive()
      place(front())
    },
    dispose() {
      stopIdle(waiting)
      cancelAnimationFrame(frame)
      resize.disconnect()
      for (const s of Object.values(stands)) s.nameplate.dispose()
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
