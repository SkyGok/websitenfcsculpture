// Everything the customer can choose, the prices, and the order message.

// The WhatsApp number orders go to, with country code and digits only.
export const WHATSAPP_NUMBER = '905303518288'

// Sample colours: match these to the filaments in stock.
export const palette = [
  { id: 'beyaz', name: 'Beyaz', hex: '#f3f1ea' },
  { id: 'bej', name: 'Bej', hex: '#cfb48c' },
  { id: 'amber', name: 'Amber', hex: '#ee9a22' },
  { id: 'kirmizi', name: 'Kırmızı', hex: '#c22f2c' },
  { id: 'yesil', name: 'Yeşil', hex: '#2c7a4b' },
  { id: 'mavi', name: 'Mavi', hex: '#2488cc' },
  { id: 'mor', name: 'Mor', hex: '#6a39cf' },
  { id: 'antrasit', name: 'Antrasit', hex: '#43454d' },
  { id: 'siyah', name: 'Siyah', hex: '#18181c' },
]
export const colorOf = id => palette.find(c => c.id === id)

// How the name and the logo stand on the surface.
export const reliefs = [
  { id: 'oyma', name: 'Oyma', hint: 'yüzeye girintili' },
  { id: 'kabartma', name: 'Kabartma', hint: 'yüzeyden çıkıntılı' },
]

// Sizes go by the total height, in cm; the base follows from the model. Each is
// meant for a spot in the venue, and the largest is a hand span. price is where the
// price starts, in TL.
export const sizes = [
  { id: 'kucuk', name: 'Küçük', spot: 'masa üstü', height: 9, price: 1200 },
  { id: 'orta', name: 'Orta', spot: 'kasa yanı', height: 15, price: 1600 },
  { id: 'buyuk', name: 'Büyük', spot: 'resepsiyon, vitrin', height: 21, price: 2000 },
]
export const CUSTOM_SIZE = { min: 7, max: 30 }
// Taller than this may not fit a common 25.6 cm print volume in one piece.
// TODO: set it to the height our own printer can reach.
export const ONE_PIECE_MAX = 25

// The shapes of the base. Sizes are in the units of models.js, where the round base
// is 96 mm across; room is the length of text that fits on the front, and reach is
// half the width the picture needs. The outlines are in models.js, under the same id.
export const bases = [
  { id: 'daire', name: 'Daire', width: 96, depth: 96, room: 91, reach: 62 },
  { id: 'kare', name: 'Kare', width: 96, depth: 96, room: 88, reach: 70 },
  { id: 'dikdortgen', name: 'Dikdörtgen', width: 126, depth: 96, room: 118, reach: 86 },
  { id: 'ucgen', name: 'Üçgen', width: 129, depth: 114, room: 100, reach: 84 },
]
// Carts from before the choice existed had a round base.
export const baseOf = design => bases.find(b => b.id === design.baseShape) ?? bases[0]

const clampSize = value => Math.min(CUSTOM_SIZE.max, Math.max(CUSTOM_SIZE.min, +value || CUSTOM_SIZE.min))
export const heightOf = design =>
  sizes.find(s => s.id === design.size)?.height ?? clampSize(design.customSize)
// cm in the real thing for each mm in models.js
export const scaleOf = design =>
  heightOf(design) / models.find(m => m.id === design.model).proportion / bases[0].width
export const longestOf = design =>
  Math.max(heightOf(design), baseOf(design).width * scaleOf(design), baseOf(design).depth * scaleOf(design))

const cm = value => value.toLocaleString('tr', { maximumFractionDigits: 1 })
export const measures = design => {
  const tall = `yükseklik ${cm(heightOf(design))} cm`
  if (modelOf(design).own) return tall
  const base = baseOf(design)
  const [width, depth] = [base.width, base.depth].map(side => cm(side * scaleOf(design)))
  return `${tall}, taban ${base.id === 'daire' ? `çapı yaklaşık ${width}` : `yaklaşık ${width} x ${depth}`} cm`
}

// main and detail are the two coloured parts of a sculpture. Their shapes are
// in models.js under the same id; proportion is the total height divided by the
// diameter of the base; `shape` is the drawing on the picker button.
export const models = [
  { id: 'fincan', shape: 'cup', name: 'Fincan', sector: 'Kafe', main: 'Fincan', detail: 'Buhar', proportion: 1.2, colors: { main: 'mor', detail: 'beyaz' } },
  { id: 'makas', shape: 'scissors', name: 'Makas', sector: 'Berber ve kuaför', main: 'Sap', detail: 'Bıçak', proportion: 1.23, colors: { main: 'mavi', detail: 'beyaz' } },
  { id: 'dis', shape: 'tooth', name: 'Diş', sector: 'Diş kliniği', main: 'Diş', detail: 'Halka', proportion: 1.08, colors: { main: 'beyaz', detail: 'mor' } },
  { id: 'sef-sapkasi', shape: 'hat', name: 'Şef Şapkası', sector: 'Restoran', main: 'Şapka', detail: 'Bant', proportion: 1.02, colors: { main: 'beyaz', detail: 'mor' } },
  { id: 'zil', shape: 'bell', name: 'Resepsiyon Zili', sector: 'Otel', main: 'Zil', detail: 'Alt halka', proportion: 0.89, colors: { main: 'amber', detail: 'mor' } },
  // sample: shows the word LOGO until the customer adds their own
  { id: 'logo', shape: 'logo', name: 'Logo Heykeli', sector: 'Markaya özel', main: 'Levha', detail: 'Logo', sample: true, proportion: 0.89, colors: { main: 'mor', detail: 'beyaz' } },
  // own: the customer describes it or brings a 3D file; always priced by quote
  { id: 'kendi', name: 'Kendi tasarımım', sector: 'Size özel', main: 'Heykel', own: true, sample: true, proportion: 1.1, colors: { main: 'mor', detail: 'beyaz' } },
]
export const OWN_FILES = ['.stl', '.obj', '.3mf', '.step', '.stp']
export const OWN_TEXT_MAX = 500

export const targets = [
  { id: 'google', name: 'Google yorum', opens: 'Google yorum sayfanız', placeholder: 'https://g.page/r/…' },
  { id: 'menu', name: 'Menü', opens: 'menünüz', placeholder: 'https://…/menu' },
  { id: 'instagram', name: 'Instagram', opens: 'Instagram profiliniz', placeholder: 'https://instagram.com/…' },
  { id: 'rezervasyon', name: 'Rezervasyon', opens: 'rezervasyon sayfanız', placeholder: 'https://…' },
  { id: 'diger', name: 'Başka bir sayfa', opens: 'seçtiğiniz sayfa', placeholder: 'https://…' },
]

export const NAME_MAX = 28
// Shown on the base until the customer types; never sent as the text to print.
const SAMPLE_NAME = 'İşletme Adı'

// The venue photos, square, and how the sculpture stands in each as if it had been
// photographed there. at: the middle of the base on the counter, and width: a round
// base's width there, both as shares of the picture. pitch: how far the camera looks
// down, and turn: the sculpture's angle at first, in degrees. light: exposure.
const venues = {
  kafe: { label: 'Kafede gör', at: [0.5, 0.8], width: 0.44, pitch: 18, turn: 24, light: 1 },
  berber: { label: 'Berberde gör', at: [0.5, 0.805], width: 0.42, pitch: 13, turn: 20, light: 1 },
  klinik: { label: 'Klinikte gör', at: [0.5, 0.745], width: 0.42, pitch: 18, turn: 22, light: 1.05 },
  restoran: { label: 'Restoranda gör', at: [0.5, 0.77], width: 0.4, pitch: 17, turn: 20, light: 0.95 },
  otel: { label: 'Otelde gör', at: [0.5, 0.76], width: 0.5, pitch: 15.5, turn: 20, light: 1 },
  kasa: { label: 'Kasada gör', at: [0.51, 0.785], width: 0.45, pitch: 13.5, turn: 22, light: 1.05 },
}
const venueOf = { fincan: 'kafe', makas: 'berber', dis: 'klinik', 'sef-sapkasi': 'restoran', zil: 'otel', logo: 'kasa' }
const backdrops = {
  kafe: '/urunler/ortam-kafe.webp', berber: '/urunler/ortam-berber.webp', klinik: '/urunler/ortam-klinik.webp',
  restoran: '/urunler/ortam-restoran.webp', otel: '/urunler/ortam-otel.webp', kasa: '/urunler/ortam-kasa.webp',
}
const places = Object.fromEntries(Object.keys(venues).map(id => [id, { ...venues[id], src: backdrops[id] }]))
export const placeOf = id => places[venueOf[id] ?? 'kasa']

export const initialDesign = {
  model: 'fincan',
  colors: Object.fromEntries(models.map(m => [m.id, m.colors])),
  baseShape: 'kare', // as on the base we already print
  base: 'antrasit',
  text: 'beyaz',
  name: SAMPLE_NAME,
  nameRelief: 'oyma',
  logoRelief: 'oyma',
  size: 'orta',
  customSize: 18,
  target: 'google',
  link: '',
  ownText: '',
}

// Every price on the site is where it starts, never the final one, so it is always written this way.
export const liraFrom = value => `${value.toLocaleString('tr')} TL’den`
export const modelOf = design => models.find(m => m.id === design.model)
export const sizeName = design => sizes.find(s => s.id === design.size)?.name ?? 'Özel'
// Where the price starts, in TL. Custom sizes and own designs get a quote instead.
export const priceOf = design => (modelOf(design).own ? null : sizes.find(s => s.id === design.size)?.price ?? null)

// What a cart line keeps of a design: only the colours of its own model.
export const forCart = design => ({
  ...design,
  colors: design.colors[design.model],
  name: design.name.trim() === SAMPLE_NAME ? '' : design.name.trim(),
  nameLater: design.name.trim() === SAMPLE_NAME,
  link: design.link.trim(),
  ownText: modelOf(design).own ? design.ownText.trim() : '',
})

export function orderMessage(cart) {
  const color = id => colorOf(id).name.toLocaleLowerCase('tr')
  const relief = id => reliefs.find(r => r.id === id).name.toLocaleLowerCase('tr')
  const lines = cart.map(({ design, logoName, fileName, count }, i) => {
    const model = modelOf(design)
    const price = priceOf(design)
    const { main, detail } = design.colors
    return [
      `${i + 1}) ${count} adet ${model.name}, ${sizeName(design)} boy (${measures(design)})`,
      ...(model.own ? [
        `Anlatım: ${design.ownText || 'dosyadaki gibi'}`,
        `3D dosya: ${fileName ? `${fileName}, bu sohbetten gönderiyorum` : 'yok'}`,
        'Bu tasarımı kullanma hakkım var.',
      ] : []),
      `Taban: ${baseOf(design).name.toLocaleLowerCase('tr')}`,
      `Renkler: ${model.main} ${color(main)}, ${model.own ? '' : `${model.detail.toLocaleLowerCase('tr')} ${color(detail)}, `}taban ${color(design.base)}${design.name || design.nameLater ? `, yazı ${color(design.text)}` : ''}`,
      `Yazı: ${design.name || design.nameLater ? `${design.name || 'sonra bildireceğim'} (${relief(design.nameRelief)})` : 'yok'}`,
      !model.own && `Logo: ${logoName ? `${logoName} (${relief(design.logoRelief)}), dosyayı bu sohbetten gönderiyorum` : model.sample ? 'sonra göndereceğim' : 'yok'}`,
      `Dokununca: ${targets.find(t => t.id === design.target).name}${design.link ? ` (${design.link})` : ''}`,
      `Fiyat: ${price ? `${liraFrom(price * count)} başlayan` : 'teklif istiyorum'}`,
    ].filter(Boolean).join('\n')
  })
  const total = cart.reduce((sum, i) => sum + (priceOf(i.design) ?? 0) * i.count, 0)
  return [
    'Merhaba, sitenizden sipariş vermek istiyorum:',
    ...lines,
    `${total ? `Toplam: ${liraFrom(total)} başlayan\n` : ''}Net fiyatı ve teslim süresini iletir misiniz?`,
  ].join('\n\n')
}

export const bulkMessage = 'Merhaba, NFC heykellerden toplu almak istiyorum. Fiyat bilgisi alabilir miyim?'

export const whatsappUrl = message =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
