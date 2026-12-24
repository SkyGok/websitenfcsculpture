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
            <a href="#tasarimlar" className="btn btn-primary">Tasarımları incele</a>
            <a href="/tasarla/" className="btn btn-quiet">Kendi heykelinizi tasarlayın</a>
            <a href="#nasil-calisir" className="btn btn-quiet">Nasıl çalışır?</a>
          </div>
        </div>
        <HeroShowcase />
      </div>
    </section>
  )
}
