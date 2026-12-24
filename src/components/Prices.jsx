import { bulkMessage, CUSTOM_SIZE, liraFrom, sizes, whatsappUrl } from '../tasarla/options'

export default function Prices() {
  return (
    <section id="fiyatlar" className="section">
      <div className="wrap">
        <div className="section-head">
          <h2>Boyutlar ve fiyatlar</h2>
          <p>Fiyatlar boya göre değişir, net fiyatı tasarımınıza göre iletiriz. Tasarımı, renkleri, yazıyı ve logoyu siz seçersiniz.</p>
        </div>
        <ul className="prices">
          {sizes.map(s => (
            <li key={s.id}>
              <a href={`/tasarla/#${s.id}`}>
                <h3>{s.name}</h3>
                <p className="price-size">{s.height} cm, {s.spot}</p>
                <p className="price"><b>{liraFrom(s.price)}</b> başlayan fiyatla</p>
                <span>Bu boyda tasarla</span>
              </a>
            </li>
          ))}
          <li>
            <a href="/tasarla/#ozel">
              <h3>Özel</h3>
              <p className="price-size">{CUSTOM_SIZE.min}-{CUSTOM_SIZE.max} cm arası</p>
              <p className="price"><b>Teklif alın</b> ölçüye göre</p>
              <span>Ölçüyü kendiniz verin</span>
            </a>
          </li>
        </ul>
        <p className="prices-bulk">
          Birden fazla şube veya masa için mi alıyorsunuz? Toplu alımlarda size özel fiyat sunuyoruz.{' '}
          <a href={whatsappUrl(bulkMessage)} target="_blank" rel="noreferrer">WhatsApp’tan yazın</a>
        </p>
      </div>
    </section>
  )
}
