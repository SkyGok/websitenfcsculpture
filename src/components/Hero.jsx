import TapDemo from './TapDemo'

export default function Hero() {
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div>
          <h1>Telefonu dokundurun, Google yorum sayfanız açılsın.</h1>
          <p className="lead">
            İşletmeler için 3D yazıcıyla ürettiğimiz NFC heykeller. Masada dekor
            gibi durur, müşterinizi tek dokunuşla yorum sayfanıza götürür.
          </p>
          <div className="actions">
            <a href="/tasarla/" className="btn btn-primary">Kendi heykelinizi tasarlayın</a>
            <a href="#tasarimlar" className="btn btn-quiet">Tasarımları incele</a>
            <a href="#nasil-calisir" className="btn btn-quiet">Nasıl çalışır?</a>
          </div>
        </div>
        <TapDemo />
      </div>
    </section>
  )
}
