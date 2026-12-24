import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { addToCart } from '../cart'
import Cart from '../components/Cart'
import Logo from '../components/Logo'
import RollingPrice from '../components/RollingPrice'
import Sculpture, { SculptureDefs } from '../components/Sculpture'
import { canUpload, uploadFile } from '../upload'
import { capHeight, loadLogo } from './art'
import {
  baseOf, bases, colorOf, CUSTOM_SIZE, forCart, initialDesign, liraFrom, longestOf, measures, models, NAME_MAX, ONE_PIECE_MAX, palette,
  placeOf, priceOf, reliefs, scaleOf, sizes, targets,
} from './options'
import OwnDesign from './OwnDesign'
import Stage from './Stage'

const SAVED = 'nfc-tasarim-2'
const SMALLEST_LETTER = 4 // mm; an estimate, confirm it with a test print
const LARGEST_FILE = 10 * 1024 * 1024

// One decision at a time. view: what the 3D picture shows meanwhile.
const steps = [
  { name: 'Model', title: 'Bir model seçin', view: 'whole' },
  { name: 'Boyut', title: 'Boyutunu ve tabanını seçin', view: 'whole' },
  { name: 'Renk', title: 'Renklerini seçin', view: 'whole' },
  { name: 'Yazı', title: 'Yazınızı ve logonuzu ekleyin', view: 'name' },
  { name: 'Bağlantı', title: 'Dokununca ne açılsın?', view: 'nfc' },
]
const LAST = steps.length - 1
const [MODEL, SIZE] = [0, 1]
const outlines = {
  daire: 'M28 16a12 12 0 1 1-24 0a12 12 0 1 1 24 0z',
  kare: 'M5 5h22v22h-22z',
  dikdortgen: 'M1.5 7h29v18h-29z',
  ucgen: 'M16 4.5l13.5 23h-27z',
}
const CONFIRM = 1000 // ms the tick shows before the cart opens

// A saved design is used only if every choice in it still exists.
function savedDesign() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED))
    const d = { ...initialDesign, ...saved, colors: { ...initialDesign.colors, ...saved?.colors } }
    const valid = models.some(m => m.id === d.model) && targets.some(t => t.id === d.target)
      && models.every(m => colorOf(d.colors[m.id]?.main) && colorOf(d.colors[m.id]?.detail))
      && [d.nameRelief, d.logoRelief].every(id => reliefs.some(r => r.id === id))
      && bases.some(b => b.id === d.baseShape)
      && (d.size === 'ozel' || sizes.some(s => s.id === d.size))
      && colorOf(d.base) && colorOf(d.text) && typeof d.name === 'string' && typeof d.link === 'string'
      && typeof d.ownText === 'string'
    return valid ? d : initialDesign
  } catch {
    return initialDesign
  }
}

// A link can open the designer on a model or a size: /tasarla/#dis, /tasarla/#buyuk
function startDesign() {
  const wanted = window.location.hash.slice(1)
  const design = savedDesign()
  if (models.some(m => m.id === wanted)) return { ...design, model: wanted }
  if (wanted === 'ozel' || sizes.some(s => s.id === wanted)) return { ...design, size: wanted }
  return design
}

// A link that already chose the model goes straight to the size.
const startStep = () => (models.some(m => !m.own && m.id === window.location.hash.slice(1)) ? SIZE : MODEL)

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
  const [design, setDesign] = useState(startDesign)
  const [logo, setLogo] = useState({ image: null, name: '', oneColor: true })
  const [ownFile, setOwnFile] = useState(null) // { file, name, geometry }
  const [rights, setRights] = useState(false)
  const [missing, setMissing] = useState('')
  const [logoError, setLogoError] = useState('')
  const fileInput = useRef(null)
  const picture = useRef(null)
  const cart = useRef(null)
  const nav = useRef(null)
  const [step, setStep] = useState(startStep)
  const [view, setView] = useState('whole')
  const [added, setAdded] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(SAVED, JSON.stringify(design)) } catch { /* private mode: nothing to keep */ }
  }, [design])

  function goTo(next, field) {
    flushSync(() => {
      setStep(next)
      setView(steps[next].view)
    })
    // On a phone the options come right under the sculpture, which stays at the top.
    nav.current.scrollIntoView({ block: window.matchMedia('(max-width: 860px)').matches ? 'start' : 'nearest' })
    document.getElementById(field ?? `adim-${next}`).focus({ preventScroll: !field })
  }

  const set = change => {
    setMissing('')
    setDesign(d => ({ ...d, ...change }))
  }
  const setSize = size => {
    setView('whole')
    set({ size })
  }
  const model = models.find(m => m.id === design.model)
  const target = targets.find(t => t.id === design.target)
  const colors = design.colors[model.id]
  const setColor = (part, id) => set({ colors: { ...design.colors, [model.id]: { ...colors, [part]: id } } })

  const name = design.name.trim()
  const tooSmall = name && capHeight(name, baseOf(design).room) * scaleOf(design) * 10 < SMALLEST_LETTER
  const badSize = design.size === 'ozel' && !(design.customSize >= CUSTOM_SIZE.min && design.customSize <= CUSTOM_SIZE.max)
  const hidden = name && design.text === design.base
  const price = priceOf(design)

  async function pickLogo(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    if (file.size > LARGEST_FILE) return setLogoError('Dosya 10 MB’den büyük. Daha küçük bir dosya seçin.')
    try {
      const image = await loadLogo(file)
      setLogoError('')
      setView('whole')
      setLogo(l => {
        if (l.image) URL.revokeObjectURL(l.image.src)
        return { ...l, image, file, name: file.name }
      })
    } catch {
      setLogoError('Bu dosya açılamadı. PNG, JPG veya SVG deneyin.')
    }
  }

  function removeLogo() {
    URL.revokeObjectURL(logo.image.src)
    setLogo({ ...logo, image: null, file: null, name: '' })
    fileInput.current.focus()
  }

  function add() {
    if (added) return
    if (badSize) return goTo(SIZE, 'yukseklik')
    if (model.own) {
      const [problem, field] = !design.ownText.trim() && !ownFile
        ? ['Tasarımınızı birkaç cümleyle anlatın ya da bir 3D dosya seçin.', 'anlatim']
        : !rights ? ['Devam etmek için tasarımı kullanma hakkınız olduğunu onaylayın.', 'hak'] : []
      if (problem) {
        setMissing(problem)
        return goTo(MODEL, field)
      }
    }
    setAdded(true)
    // The picture takes a moment, so the tick is painted first.
    requestAnimationFrame(() => setTimeout(putInCart))
    setTimeout(() => {
      setAdded(false)
      cart.current?.showModal()
    }, CONFIRM)
  }

  function putInCart() {
    let image = null
    try { image = picture.current?.() } catch (error) { console.error(error) }
    const [file, kind] = model.own ? [ownFile, 'model'] : [logo.image && logo, 'logo']
    const fileCode = file ? uploadFile(file.file, kind) : ''
    addToCart({ design: forCart(design), logoName: kind === 'logo' && file ? file.name : '', fileName: kind === 'model' && file ? file.name : '', fileCode, picture: image })
  }

  return (
    <>
      <SculptureDefs />
      <header className="navbar">
        <div className="wrap navbar-row">
          <Logo href="/" />
          <Cart dialog={cart} added={added} />
        </div>
      </header>

      <main className="wrap designer">
        <h1>NFC heykelinizi tasarlayın</h1>
        <div className="designer-stage">
          <Stage design={design} logo={logo} own={ownFile?.geometry} label={`${model.name} heykelinin 3D önizlemesi`} picture={picture} view={view} place={placeOf(model.id)} />
          <div className="buybar">
            <p>{price ? <><b><RollingPrice value={price} /></b> başlayan fiyatla</> : <><b>Teklif alın</b> {model.own ? 'kendi tasarımınız' : 'özel boy'}</>}</p>
            <button type="button" className={`btn add ${step === LAST || added ? 'btn-primary' : 'btn-quiet'}${added ? ' is-added' : ''}`} onClick={add}>
              {added ? <><svg className="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 6.5" /></svg> Sepete eklendi</> : 'Sepete ekle'}
            </button>
            {step < LAST && <button type="button" className="btn btn-primary next-small" onClick={() => goTo(step + 1)}>Devam</button>}
            <span className="sr-only" role="status">{added ? 'Sepete eklendi' : ''}</span>
          </div>
        </div>

        <form className="panel" onSubmit={e => e.preventDefault()}>
          <nav ref={nav} className="steps-nav" aria-label="Tasarım adımları">
            {steps.map((s, i) => (
              <button key={s.name} type="button" className={i <= step ? 'is-reached' : ''} aria-current={i === step ? 'step' : undefined} onClick={() => goTo(i)}>{s.name}</button>
            ))}
          </nav>
          <h2 id={`adim-${step}`} tabIndex="-1">{steps[step].title}</h2>

          <div hidden={step !== 0}>
            <div className="models">
              {models.filter(m => !m.own).map(m => (
                <label key={m.id} className="model">
                  <input type="radio" name="model" checked={m.id === model.id} onChange={() => set({ model: m.id })} />
                  <Sculpture shape={m.shape} title="" />
                  <b>{m.name}</b>
                  <span>{m.sector}</span>
                </label>
              ))}
              <label className="model model-own">
                <input type="radio" name="model" checked={!!model.own} onChange={() => set({ model: 'kendi' })} />
                <b>Kendi tasarımımı istiyorum</b>
                <span>Anlatın ya da 3D dosyanızı ekleyin, size teklif verelim</span>
              </label>
            </div>

          {model.own && (
            <OwnDesign text={design.ownText} onText={ownText => set({ ownText })} missing={missing}
              file={ownFile} onFile={f => {
                setMissing('')
                setOwnFile(f)
              }}
              rights={rights} onRights={r => {
                setMissing('')
                setRights(r)
              }} />
          )}
          </div>

          <div hidden={step !== 1}>
            <div className="sizes">
              {sizes.map(s => (
                <label key={s.id} className="size">
                  <input type="radio" name="boyut" checked={design.size === s.id} onChange={() => setSize(s.id)} />
                  <b>{s.name}</b>
                  <span>{s.height} cm, {s.spot}</span>
                  <span className="size-price">{model.own ? 'teklifle' : `${liraFrom(s.price)} başlayan`}</span>
                </label>
              ))}
              <label className="size">
                <input type="radio" name="boyut" checked={design.size === 'ozel'} onChange={() => setSize('ozel')} />
                <b>Özel</b>
                <span>{CUSTOM_SIZE.min}-{CUSTOM_SIZE.max} cm arası</span>
                <span className="size-price">teklifle</span>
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
              {!badSize && longestOf(design) > ONE_PIECE_MAX && ' Bu boyda heykel parçalar hâlinde üretilebilir, siparişte netleştiririz.'}
            </p>
            <fieldset className="bases">
              <legend>Taban şekli</legend>
              {bases.map(b => (
                <label key={b.id} className="base">
                  <input type="radio" name="taban" checked={design.baseShape === b.id} onChange={() => {
                    setView('base') // from higher up, where the shape shows
                    set({ baseShape: b.id })
                  }} />
                  <svg viewBox="0 0 32 32" aria-hidden="true"><path d={outlines[b.id]} /></svg>
                  <span>{b.name}</span>
                </label>
              ))}
            </fieldset>
          </div>

          <div hidden={step !== 2}>
            <Colors label={model.main} value={colors.main} onChange={id => setColor('main', id)} />
            {!model.own && <Colors label={model.detail} value={colors.detail} onChange={id => setColor('detail', id)} />}
            <Colors label="Taban" value={design.base} onChange={id => set({ base: id })} />
            <Colors label="Yazı" value={design.text} onChange={id => set({ text: id })} />
          </div>

          <div hidden={step !== 3}>
            <label className="field" htmlFor="isim">Tabandaki yazı</label>
            <input id="isim" type="text" value={design.name} maxLength={NAME_MAX} autoComplete="organization"
              aria-describedby="isim-not" onFocus={() => setView('name')} onChange={e => set({ name: e.target.value })} />
            <p id="isim-not" className={tooSmall || hidden ? 'hint warn' : 'hint'} role="status">
              {tooSmall ? 'Bu boyutta harfler çok küçülüyor. Yazıyı kısaltın ya da daha büyük bir boyut seçin.'
                : hidden ? 'Yazı ile taban aynı renkte, yalnızca gölgesinden okunur.'
                  : `En fazla ${NAME_MAX} karakter. Boş bırakırsanız tabana yazı basılmaz.`}
            </p>
            {name && <Relief label="Yazı biçimi" value={design.nameRelief} onChange={id => set({ nameRelief: id })} />}

            {!model.own && (<>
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
            <p className="hint">
              {canUpload
                ? <>Sepete eklediğinizde logonuz bize gönderilir. <a href="/gizlilik/" target="_blank">Dosyanızı nasıl kullanıyoruz?</a></>
                : 'Dosya bir yere yüklenmez. Sipariş verirken WhatsApp sohbetinden gönderirsiniz.'}
            </p>
            </>)}
          </div>

          <div hidden={step !== 4}>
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
            <p className="opens">Telefon dokununca <b>{target.opens}</b> açılır.</p>
          </div>

          <div className="step-foot">
            {step > 0 && <button type="button" className="btn btn-quiet" onClick={() => goTo(step - 1)}>Geri</button>}
            {step < LAST && <button type="button" className="btn btn-primary next-large" onClick={() => goTo(step + 1)}>Devam: {steps[step + 1].name}</button>}
          </div>

          <button type="button" className="restart" onClick={() => {
            set(initialDesign)
            setOwnFile(null)
            setRights(false)
            if (logo.image) {
              URL.revokeObjectURL(logo.image.src)
              setLogo({ image: null, file: null, name: '', oneColor: true })
            }
            goTo(MODEL)
          }}>
            Baştan başla
          </button>
        </form>
        <p className="designer-note">3D görüntü ve arka plan temsilidir. Biçim, ölçü ve renkler baskıdan önce sizinle netleştirilir. Net fiyatı tasarımınıza göre WhatsApp’tan iletiriz.</p>
      </main>
    </>
  )
}
