import { liraFrom, sizes } from '../tasarla/options'
import HeroShowcase from './HeroShowcase'

export default function Hero() {
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div>
          <h1>Telefonu dokundurun, Google yorum sayfanız açılsın.</h1>
          <p className="lead">
            İşletmenizin konseptine özel, 3D yazıcıyla ürettiğimiz NFC
            heykeller. Kasada ya da masada dekor gibi durur; müşteriniz
            telefonunu dokundurunca Google yorum sayfanız, menünüz veya
            dilediğiniz sayfa açılır.
          </p>
          <div className="actions">
            <a href="/tasarla/" className="btn btn-primary">Tasarlayın, sipariş verin</a>
            <a href="#tasarimlar" className="btn btn-quiet">Tasarımları incele</a>
          </div>
          <p className="hero-price">{liraFrom(Math.min(...sizes.map(s => s.price)))} başlayan fiyatlarla</p>
        </div>
        <HeroShowcase />
      </div>
    </section>
  )
}
