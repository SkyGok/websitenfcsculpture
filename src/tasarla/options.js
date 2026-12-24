// Everything the customer can choose, and the message a quote request sends.

// TODO: the WhatsApp number quote requests go to, with country code and digits
// only, for example '905321234567'. While it is empty, WhatsApp opens with the
// message ready and asks the visitor who to send it to.
export const WHATSAPP_NUMBER = ''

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

// main and detail are the two coloured parts of a sculpture. Their shapes are
// in models.js under the same id; `shape` is the drawing on the picker button.
export const models = [
  { id: 'fincan', shape: 'cup', name: 'Fincan', sector: 'Kafe', main: 'Fincan', detail: 'Buhar', colors: { main: 'mor', detail: 'beyaz' } },
  { id: 'makas', shape: 'scissors', name: 'Makas', sector: 'Berber ve kuaför', main: 'Sap', detail: 'Bıçak', colors: { main: 'mavi', detail: 'beyaz' } },
  { id: 'dis', shape: 'tooth', name: 'Diş', sector: 'Diş kliniği', main: 'Diş', detail: 'Halka', colors: { main: 'beyaz', detail: 'mor' } },
]

export const targets = [
  { id: 'google', name: 'Google yorum', opens: 'Google yorum sayfanız', placeholder: 'https://g.page/r/…' },
  { id: 'menu', name: 'Menü', opens: 'menünüz', placeholder: 'https://…/menu' },
  { id: 'instagram', name: 'Instagram', opens: 'Instagram profiliniz', placeholder: 'https://instagram.com/…' },
  { id: 'rezervasyon', name: 'Rezervasyon', opens: 'rezervasyon sayfanız', placeholder: 'https://…' },
  { id: 'diger', name: 'Başka bir sayfa', opens: 'seçtiğiniz sayfa', placeholder: 'https://…' },
]

export const NAME_MAX = 28

export const initialDesign = {
  model: 'fincan',
  colors: Object.fromEntries(models.map(m => [m.id, m.colors])),
  base: 'antrasit',
  text: 'beyaz',
  name: 'İşletme Adı',
  target: 'google',
  link: '',
  count: 1,
}

export function quoteMessage(design, hasLogo) {
  const model = models.find(m => m.id === design.model)
  const target = targets.find(t => t.id === design.target)
  const { main, detail } = design.colors[model.id]
  const color = id => colorOf(id).name.toLocaleLowerCase('tr')
  const name = design.name.trim()
  const link = design.link.trim()
  return [
    'Merhaba, sitenizde bir NFC heykel tasarladım:',
    '',
    `Model: ${model.name} (${model.sector})`,
    `Renkler: ${model.main} ${color(main)}, ${model.detail.toLocaleLowerCase('tr')} ${color(detail)}, taban ${color(design.base)}${name ? `, yazı ${color(design.text)}` : ''}`,
    `Tabandaki yazı: ${name || 'yok'}`,
    `Logo: ${hasLogo ? 'var, dosyayı bu sohbetten gönderiyorum' : 'yok'}`,
    `Dokununca açılacak sayfa: ${target.name}${link ? ` (${link})` : ''}`,
    `Adet: ${design.count || 1}`,
    '',
    'Fiyat ve teslim süresi hakkında bilgi alabilir miyim?',
  ].join('\n')
}

export const whatsappUrl = message =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
