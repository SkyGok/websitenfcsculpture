// Pictures drawn in the browser and placed on the sculpture: the name on the
// base, the NFC mark and the customer's logo. The logo never leaves the browser.
// No three.js here, so the form can load before the 3D view.

export const BASE = { radius: 48, height: 18, bevel: 2 } // mm

const FONT = '"Inter Variable", system-ui, sans-serif'
const CAP = 0.727 // height of Inter's capitals, as a share of the font size

export const NAME_ARC = 1.9 // how far the name may run around the base, in radians
const BAND = BASE.height - 2 * BASE.bevel // the straight part of the base's side, mm
const CAP_MAX = 8 // mm

function canvas(width, height) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  return [el, el.getContext('2d')]
}

const measurer = typeof document === 'undefined' ? null : canvas(1, 1)[1]

// Height of the capital letters in mm once the name fits a base's front, which
// has room for `room` mm of text.
export function capHeight(name, room) {
  measurer.font = `750 100px ${FONT}`
  const width = measurer.measureText(name).width / 100 / CAP // for capitals 1 mm high
  return Math.min(CAP_MAX, (room - 4) / Math.max(width, 0.01))
}

export const NAME_BAND = BAND

export function drawName(name, room) {
  const px = 2048 / room
  const [el, ctx] = canvas(2048, Math.round(BAND * px))
  const cap = capHeight(name, room) * px
  ctx.font = `750 ${cap / CAP}px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff'
  ctx.fillText(name, el.width / 2, el.height / 2 + cap / 2)
  return el
}

// The mark is engraved in the base, in its colour, as on the bases we print.
export function drawNfcMark() {
  const [el, ctx] = canvas(256, 256)
  const mark = (color, down) => {
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.lineWidth = 21
    for (const r of [75, 120, 165]) {
      ctx.beginPath()
      ctx.arc(128, 205 + down, r, -Math.PI / 2 - 0.8, -Math.PI / 2 + 0.8)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.ellipse(128, 205 + down, 25, 20, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  mark('rgba(255, 255, 255, 0.5)', 5) // light on the near edge of the groove
  ctx.globalCompositeOperation = 'destination-out'
  mark('#000', 0)
  ctx.globalCompositeOperation = 'source-over'
  mark('rgba(0, 0, 0, 0.72)', 0)
  return el
}

// Fits the logo in a square and cuts its background away: what is transparent,
// or the colour of the corners. In one colour the rest becomes white, to be
// tinted. In its own colours only a near-white background is cut.
export function drawLogo(image, oneColor) {
  const scale = 1024 / Math.max(image.naturalWidth || 1024, image.naturalHeight || 1024)
  const width = Math.max(1, Math.round((image.naturalWidth || 1024) * scale))
  const height = Math.max(1, Math.round((image.naturalHeight || 1024) * scale))
  const [source, ctx] = canvas(width, height)
  ctx.drawImage(image, 0, 0, width, height)
  const pixels = ctx.getImageData(0, 0, width, height)
  const { data } = pixels

  const corners = [0, width - 1, (height - 1) * width, height * width - 1].map(i => [...data.slice(i * 4, i * 4 + 4)])
  const transparent = corners.some(c => c[3] < 128)
  const back = [0, 1, 2].map(i => corners.map(c => c[i]).sort((a, b) => a - b)[1])
  const cut = !transparent && (oneColor || Math.min(...back) > 235)
  let [left, top, right, bottom] = [width, height, -1, -1]
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i += 4) {
    if (cut) {
      const far = Math.max(Math.abs(data[i] - back[0]), Math.abs(data[i + 1] - back[1]), Math.abs(data[i + 2] - back[2]))
      data[i + 3] = Math.min(255, Math.max(0, (far - 24) * 4))
    }
    if (oneColor) data[i] = data[i + 1] = data[i + 2] = 255
    if (data[i + 3] > 40) {
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
  }
  ctx.putImageData(pixels, 0, 0)

  // Without the empty margin, so a small logo in a big file still shows large
  const [w, h] = [Math.max(1, right - left + 1), Math.max(1, bottom - top + 1)]
  const fit = 500 / Math.max(w, h)
  const [el, out] = canvas(512, 512)
  out.drawImage(source, Math.max(0, left), Math.max(0, top), w, h, (512 - w * fit) / 2, (512 - h * fit) / 2, w * fit, h * fit)
  return el
}

// The picture's opacity as a height map, softened so that edges get a small slope.
export function heightMap(el, width) {
  const height = Math.round(width * el.height / el.width)
  const [, ctx] = canvas(width, height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(el, 0, 0, width, height)
  const pixels = ctx.getImageData(0, 0, width, height).data
  let data = new Uint8Array(width * height)
  for (let i = 0; i < data.length; i++) data[i] = pixels[i * 4 + 3]
  for (const step of [1, width]) {
    const soft = new Uint8Array(data.length)
    for (let i = step; i < data.length - step; i++) soft[i] = (data[i - step] + 2 * data[i] + data[i + step]) / 4
    data = soft
  }
  return { data, width, height }
}

// Stands in for what the customer has not given yet: their logo, or their design.
export function sampleLogo(text) {
  const [el, ctx] = canvas(1024, 1024)
  ctx.font = `800 ${text.length > 1 ? 330 : 760}px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 512, 512)
  return el
}

export function loadLogo(file) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => {
      URL.revokeObjectURL(image.src)
      reject(new Error('unreadable image'))
    }
    image.src = URL.createObjectURL(file)
  })
}

export const fontReady = () => document.fonts.load(`750 100px ${FONT}`, 'AĞİŞÇÖÜğış')
