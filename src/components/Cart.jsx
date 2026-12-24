import { useRef, useState } from 'react'
import { cartTotal, setCount, useCart } from '../cart'
import { baseOf, colorOf, liraFrom, measures, modelOf, orderMessage, priceOf, sizeName, whatsappUrl } from '../tasarla/options'
import { canRetry, retryUpload, useUploads } from '../upload'
import RollingPrice from './RollingPrice'
import Sculpture from './Sculpture'

function Item({ item }) {
  const { design, count } = item
  const model = modelOf(design)
  const price = priceOf(design)
  const { main, detail } = design.colors
  return (
    <li className="cart-item">
      <div className="cart-picture">
        {item.picture ? <img src={item.picture} alt="" width="96" height="96" /> : <Sculpture shape={model.shape} title="" />}
      </div>
      <div className="cart-text">
        <h3>{model.name}, {sizeName(design).toLocaleLowerCase('tr')} boy</h3>
        <p>
          {measures(design)}. {baseOf(design).name} taban. {[main, !model.own && detail, design.base].filter(Boolean).map(c => colorOf(c).name).join(', ')}.
          {design.name && ` “${design.name}”.`}{design.nameLater && ' Yazı sonra bildirilecek.'}{item.logoName && ' Logolu.'}{item.fileName && ` Dosya: ${item.fileName}.`}{design.ownText && ` ${design.ownText.slice(0, 80)}${design.ownText.length > 80 ? '…' : ''}`}
        </p>
        <div className="cart-line">
          <div className="stepper">
            <button type="button" aria-label={count === 1 ? `${model.name} ürününü sepetten çıkar` : 'Bir azalt'} onClick={() => setCount(item.id, count - 1)}>−</button>
            <output aria-label="Adet">{count}</output>
            <button type="button" aria-label="Bir artır" onClick={() => setCount(item.id, count + 1)}>+</button>
          </div>
          <button type="button" className="cart-remove" onClick={() => setCount(item.id, 0)}>Kaldır</button>
          <b>{price ? <>{liraFrom(price * count)} <small>başlayan</small></> : 'Teklifle'}</b>
        </div>
      </div>
    </li>
  )
}

// The cart button in the header, and the panel it opens.
export default function Cart({ dialog, added }) {
  const own = useRef(null)
  const panel = dialog ?? own
  const cart = useCart()
  const [copied, setCopied] = useState('')
  const count = cart.reduce((sum, i) => sum + i.count, 0)
  const custom = cart.some(i => !priceOf(i.design))
  const total = cartTotal(cart)
  const uploads = useUploads()
  const stateOf = code => uploads[code]?.state
  const files = [...new Map(cart.map(i => [i.fileCode || i.fileName || i.logoName, { code: i.fileCode, name: i.fileName || i.logoName }])).values()].filter(f => f.name)
  const sending = files.filter(f => stateOf(f.code) === 'sending')
  const sent = files.filter(f => stateOf(f.code) === 'sent')
  const byHand = files.filter(f => !['sending', 'sent'].includes(stateOf(f.code)))
  const failed = byHand.some(f => stateOf(f.code) === 'failed')
  const retry = byHand.filter(f => stateOf(f.code) === 'failed' && canRetry(f.code))
  const names = list => list.map(f => f.name).join(', ')
  const message = orderMessage(cart, code => stateOf(code) === 'sent')

  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setCopied('Sipariş metni kopyalandı.')
    } catch {
      setCopied('Kopyalanamadı.')
    }
  }

  return (
    <>
      <button type="button" className="cart-button" onClick={() => {
        setCopied('')
        panel.current.showModal()
      }}>
        Sepet {count > 0 && <span className={added ? 'cart-count is-added' : 'cart-count'}>{count}</span>}
      </button>
      <dialog ref={panel} className="cart" aria-label="Sepet" onClick={e => e.target === panel.current && panel.current.close()}>
        <div className="cart-inner">
          <div className="cart-head">
            <h2>Sepetiniz</h2>
            <button type="button" onClick={() => panel.current.close()}>Kapat</button>
          </div>
          {!cart.length && (
            <div className="cart-empty">
              <p>Sepetiniz boş. Bir tasarım seçin, renklerini belirleyip ekleyin.</p>
              <a href="/tasarla/" className="btn btn-primary" onClick={() => panel.current.close()}>Heykelinizi tasarlayın</a>
            </div>
          )}
          {cart.length > 0 && (
            <>
              <ul className="cart-items">{cart.map(i => <Item key={i.id} item={i} />)}</ul>
              <div className="cart-foot">
                <p className="cart-total"><span>Toplam</span> <b>{total ? <><RollingPrice value={total} /> <small>başlayan</small></> : 'Teklifle'}</b></p>
                <p className="cart-note">
                  Net fiyatı tasarımınıza göre WhatsApp’tan iletiriz. Siz onaylamadan üretime başlamayız.
                  {custom && ' Özel boylar ve kendi tasarımınız için ayrıca teklif veririz.'}
                </p>
                <div role="status">
                  {sent.length > 0 && <p className="cart-files"><b>Dosyanız bize ulaştı.</b> {names(sent)}</p>}
                </div>
                {sending.map(f => (
                  <div key={f.code} className="cart-files">
                    <b>Dosyanız gönderiliyor.</b> {f.name}
                    <progress value={uploads[f.code].progress} aria-label={`${f.name} gönderiliyor`} />
                    Bitene kadar bu sayfayı açık tutun.
                  </div>
                ))}
                {byHand.length > 0 && (
                  <div className="cart-files" role="alert">
                    <b>{failed ? 'Dosyanız siteden gönderilemedi.' : 'Dosyanızı eklemeyi unutmayın.'}</b> WhatsApp açılınca mesajla birlikte şunu gönderin: {names(byHand)}
                    {retry.length > 0 && <button type="button" className="cart-retry" onClick={() => retry.forEach(f => retryUpload(f.code))}>Siteden yeniden dene</button>}
                  </div>
                )}
                {/* On a phone, opening WhatsApp puts this page to sleep, so the file goes first. */}
                {sending.length > 0
                  ? <button type="button" className="btn btn-primary" disabled>Dosya gidince sipariş açılır</button>
                  : <a className="btn btn-primary" href={whatsappUrl(message)} target="_blank" rel="noreferrer">Siparişi WhatsApp’tan gönder</a>}
                {sending.length > 0 && (
                  <a className="cart-skip" href={whatsappUrl(message)} target="_blank" rel="noreferrer">Beklemeyin, dosyayı WhatsApp’tan ekleyin</a>
                )}
                <button type="button" className="btn btn-quiet" onClick={copy}>Sipariş metnini kopyala</button>
                <p className="cart-note" role="status">{copied}</p>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  )
}
