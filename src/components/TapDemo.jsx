import { useState } from 'react'
import Sculpture from './Sculpture'

// A simulation of the product: the phone moves to the sculpture and the
// review page opens. All movement is in index.css (.demo.is-tapped).
export default function TapDemo() {
  const [tapped, setTapped] = useState(false)

  return (
    <div className={tapped ? 'demo is-tapped' : 'demo'}>
      <div className="demo-stage">
        <div className="demo-sculpture">
          <span className="demo-wave" />
          <span className="demo-wave" />
          <Sculpture shape="cup" title="Fincan biçiminde NFC heykel, konsept çizim" />
        </div>
        <div className="phone" aria-hidden="true">
          <div className="phone-screen phone-idle">
            <span className="phone-clock">14:32</span>
            <span>Heykele yaklaştırın</span>
          </div>
          <div className="phone-screen phone-review">
            <span className="phone-avatar">Ö</span>
            <strong>Örnek Kafe</strong>
            <span>Deneyiminizi puanlayın</span>
            <span className="phone-stars">☆☆☆☆☆</span>
            <span className="phone-field">Yorumunuzu yazın</span>
            <span className="phone-post">Yayınla</span>
          </div>
        </div>
      </div>
      <div className="demo-bar">
        <p role="status">
          {tapped ? 'Yorum sayfası açıldı. Uygulama gerekmedi.' : 'Nasıl çalıştığını deneyin.'}
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setTapped(!tapped)}>
          {tapped ? 'Baştan al' : 'Telefonu dokundur'}
        </button>
      </div>
    </div>
  )
}
