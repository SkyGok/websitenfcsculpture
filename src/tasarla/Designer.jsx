import { useEffect, useRef, useState } from 'react'
import Logo from '../components/Logo'
import Sculpture, { SculptureDefs } from '../components/Sculpture'
import { BASE, capHeight, loadLogo } from './art'
import {
  colorOf, CUSTOM_SIZE, diameterOf, heightOf, initialDesign, measures, models, NAME_MAX, ONE_PIECE_MAX, palette, quoteMessage, reliefs, sizes, targets,
  WHATSAPP_NUMBER, whatsappUrl,
} from './options'
import Stage from './Stage'

const SAVED = 'nfc-tasarim-2'
const SMALLEST_LETTER = 4 // mm; an estimate, confirm it with a test print
const LARGEST_FILE = 10 * 1024 * 1024

// A saved design is used only if every choice in it still exists.
function savedDesign() {
  try {
    const d = { ...initialDesign, ...JSON.parse(localStorage.getItem(SAVED)) }
    const valid = models.some(m => m.id === d.model) && targets.some(t => t.id === d.target)
      && models.every(m => colorOf(d.colors[m.id]?.main) && colorOf(d.colors[m.id]?.detail))
      && [d.nameRelief, d.logoRelief].every(id => reliefs.some(r => r.id === id))
      && (d.size === 'ozel' || sizes.some(s => s.id === d.size))
      && colorOf(d.base) && colorOf(d.text) && typeof d.name === 'string' && typeof d.link === 'string'
    return valid ? d : initialDesign
  } catch {
    return initialDesign
  }
}

function Colors({ label, value, onChange }) {
  return (
    <fieldset className="colors">
      <legend>{label} <span>{colorOf(value).name}</span></legend>
      <div className="swatches">
        {palette.map(c => (
          <label key={c.id} className="swatch" title={c.name}>
            <input type="radio" name={`renk-${label}`} checked={value === c.id} onChange={() => onChange(c.id)} />
            <i style={{ background: c.hex }} />
            <span className="sr-only">{c.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Relief({ label, value, onChange }) {
  return (
    <fieldset className="relief">
      <legend className="sr-only">{label}</legend>
      <div className="chips">
        {reliefs.map(r => (
          <label key={r.id} className="chip">
            <input type="radio" name={label} checked={value === r.id} onChange={() => onChange(r.id)} />
            <span>{r.name} <small>{r.hint}</small></span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default function Designer() {
  const [design, setDesign] = useState(savedDesign)
  const [logo, setLogo] = useState({ image: null, name: '', oneColor: true })
  const [logoError, setLogoError] = useState('')
  const [copied, setCopied] = useState('')
  const fileInput = useRef(null)

  useEffect(() => {
    try { localStorage.setItem(SAVED, JSON.stringify(design)) } catch { /* private mode: nothing to keep */ }
  }, [design])

  const set = change => {
    setCopied('')
    setDesign(d => ({ ...d, ...change }))
  }
  const model = models.find(m => m.id === design.model)
  const target = targets.find(t => t.id === design.target)
  const colors = design.colors[model.id]
  const setColor = (part, id) => set({ colors: { ...design.colors, [model.id]: { ...colors, [part]: id } } })

  const name = design.name.trim()
  const tooSmall = name && capHeight(name) * diameterOf(design) * 10 / (2 * BASE.radius) < SMALLEST_LETTER
  const badSize = design.size === 'ozel' && !(design.customSize >= CUSTOM_SIZE.min && design.customSize <= CUSTOM_SIZE.max)
  const hidden = name && design.text === design.base
  const message = quoteMessage(design, !!logo.image)

  async function pickLogo(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setCopied('')
    if (file.size > LARGEST_FILE) return setLogoError('Dosya 10 MB’den büyük. Daha küçük bir dosya seçin.')
    try {
      const image = await loadLogo(file)
      setLogoError('')
      setLogo(l => {
        if (l.image) URL.revokeObjectURL(l.image.src)
        return { ...l, image, name: file.name }
      })
    } catch {
      setLogoError('Bu dosya açılamadı. PNG, JPG veya SVG deneyin.')
    }
  }

  function removeLogo() {
    URL.revokeObjectURL(logo.image.src)
    setLogo({ ...logo, image: null, name: '' })
    setCopied('')
    fileInput.current.focus()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setCopied('Mesaj kopyalandı.')
    } catch {
      setCopied('Kopyalanamadı. Mesajı aşağıdan seçip kopyalayın.')
    }
  }

  return (
    <>
      <SculptureDefs />
      <header className="navbar">
        <div className="wrap navbar-row">
          <Logo href="/" />
          <button type="button" className="restart" onClick={() => {
            set(initialDesign)
            if (logo.image) removeLogo()
          }}>
            Baştan başla
          </button>
        </div>
      </header>

      <main className="wrap designer">
        <h1>NFC heykelinizi tasarlayın</h1>
        <div className="designer-stage">
          <Stage design={design} logo={logo} label={`${model.name} heykelinin 3D önizlemesi`} />
          <p className="opens">Telefon dokununca <b>{target.opens}</b> açılır.</p>
        </div>

        <form className="panel" onSubmit={e => e.preventDefault()}>
          <section>
            <h2>Model</h2>
            <div className="models">
              {models.map(m => (
                <label key={m.id} className="model">
                  <input type="radio" name="model" checked={m.id === model.id} onChange={() => set({ model: m.id })} />
                  <Sculpture shape={m.shape} title="" />
                  <b>{m.name}</b>
                  <span>{m.sector}</span>
                </label>
              ))}
            </div>
          </section>

          <section>
            <h2>Boyut</h2>
            <div className="chips">
              {sizes.map(s => (
                <label key={s.id} className="chip">
                  <input type="radio" name="boyut" checked={design.size === s.id} onChange={() => set({ size: s.id })} />
                  <span>{s.name} <small>{s.spot}</small></span>
                </label>
              ))}
              <label className="chip">
                <input type="radio" name="boyut" checked={design.size === 'ozel'} onChange={() => set({ size: 'ozel' })} />
                <span>Özel</span>
              </label>
            </div>
            {design.size === 'ozel' && (
              <>
                <label className="field" htmlFor="yukseklik">Yükseklik (cm)</label>
                <input id="yukseklik" type="number" inputMode="decimal" min={CUSTOM_SIZE.min} max={CUSTOM_SIZE.max} step="0.5"
                  value={design.customSize} aria-describedby="boyut-not" onChange={e => set({ customSize: e.target.value })} />
              </>
            )}
            <p id="boyut-not" className={badSize ? 'hint warn' : 'hint'} role="status">
              {badSize ? `${CUSTOM_SIZE.min} ile ${CUSTOM_SIZE.max} cm arasında bir yükseklik girin.` : `Ölçüler: ${measures(design)}.`}
              {!badSize && heightOf(design) > ONE_PIECE_MAX && ' Bu boyda heykel parçalar hâlinde üretilebilir, teklifte netleştiririz.'}
            </p>
          </section>

          <section>
            <h2>Renkler</h2>
            <Colors label={model.main} value={colors.main} onChange={id => setColor('main', id)} />
            <Colors label={model.detail} value={colors.detail} onChange={id => setColor('detail', id)} />
            <Colors label="Taban" value={design.base} onChange={id => set({ base: id })} />
            <Colors label="Yazı" value={design.text} onChange={id => set({ text: id })} />
          </section>

          <section>
            <h2>İşletmeniz</h2>
            <label className="field" htmlFor="isim">Tabandaki yazı</label>
            <input id="isim" type="text" value={design.name} maxLength={NAME_MAX} autoComplete="organization"
              aria-describedby="isim-not" onChange={e => set({ name: e.target.value })} />
            <p id="isim-not" className={tooSmall || hidden ? 'hint warn' : 'hint'} role="status">
              {tooSmall ? 'Bu boyutta harfler çok küçülüyor. Yazıyı kısaltın ya da daha büyük bir boyut seçin.'
                : hidden ? 'Yazı ile taban aynı renkte, yalnızca gölgesinden okunur.'
                  : `En fazla ${NAME_MAX} karakter. Boş bırakırsanız tabana yazı basılmaz.`}
            </p>
            {name && <Relief label="Yazı biçimi" value={design.nameRelief} onChange={id => set({ nameRelief: id })} />}

            <label className="field" htmlFor="logo">Logo (isteğe bağlı)</label>
            <input ref={fileInput} id="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={pickLogo} />
            {logoError && <p className="hint warn" role="alert">{logoError}</p>}
            {logo.image && (
              <div className="logo-row">
                <span>{logo.name}</span>
                <button type="button" onClick={removeLogo}>Kaldır</button>
              </div>
            )}
            {logo.image && <Relief label="Logo biçimi" value={design.logoRelief} onChange={id => set({ logoRelief: id })} />}
            {logo.image && (
              <label className="check">
                <input type="checkbox" checked={logo.oneColor} onChange={e => setLogo({ ...logo, oneColor: e.target.checked })} />
                Tek renk göster ({model.detail.toLocaleLowerCase('tr')} rengi)
              </label>
            )}
            <p className="hint">Logo yalnızca bu ekranda gösterilir, bir yere yüklenmez.</p>
          </section>

          <section>
            <h2>Dokununca ne açılsın?</h2>
            <div className="chips">
              {targets.map(t => (
                <label key={t.id} className="chip">
                  <input type="radio" name="hedef" checked={t.id === target.id} onChange={() => set({ target: t.id })} />
                  <span>{t.name}</span>
                </label>
              ))}
            </div>
            <label className="field" htmlFor="baglanti">Bağlantı (sonra da gönderebilirsiniz)</label>
            <input id="baglanti" type="url" inputMode="url" value={design.link} placeholder={target.placeholder}
              onChange={e => set({ link: e.target.value })} />
          </section>

          <section className="quote">
            <h2>Teklif isteyin</h2>
            <label className="field" htmlFor="adet">Adet</label>
            <input id="adet" type="number" min="1" max="999" value={design.count}
              onChange={e => set({ count: e.target.value === '' ? '' : Math.min(999, Math.max(1, Math.round(+e.target.value))) })} />
            <div className="actions">
              <a className="btn btn-primary" href={whatsappUrl(message)} target="_blank" rel="noreferrer">WhatsApp’tan teklif iste</a>
              <button type="button" className="btn btn-quiet" onClick={copy}>Mesajı kopyala</button>
            </div>
            <p className="hint" role="status">{copied}</p>
            {!WHATSAPP_NUMBER && (
              <p className="placeholder">Önizleme: WhatsApp numarası henüz eklenmedi. Mesaj hazır açılır, kime gideceğini WhatsApp sorar.</p>
            )}
            <details>
              <summary>Gönderilecek mesaj</summary>
              <pre>{message}</pre>
            </details>
          </section>
        </form>
        <p className="designer-note">3D görüntü temsilidir. Biçim, ölçü ve renkler baskıdan önce sizinle netleştirilir.</p>
      </main>
    </>
  )
}
