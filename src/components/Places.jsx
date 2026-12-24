import { useState } from 'react'
import { places } from '../content'

// The sculptures where they will stand, one place at a time.
export default function Places() {
  const [index, setIndex] = useState(0)
  const place = places[index]
  return (
    <section id="mekaninizda" className="section section-raised">
      <div className="wrap">
        <div className="section-head">
          <h2>Mekânınızda nasıl durur?</h2>
        </div>
        <div className="places-pick" role="group" aria-label="Mekân seçin">
          {places.map((p, i) => (
            <button key={p.tab} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{p.tab}</button>
          ))}
        </div>
        <figure className="place">
          <img key={place.src} src={place.src} alt={place.alt} width="1200" height="900" loading="lazy" />
          <figcaption aria-live="polite">
            <h3>{place.title}</h3>
            <p>{place.text}</p>
            <a className="btn btn-primary" href={place.href}>{place.action}</a>
            <p className="place-note">Temsili görsel. Ölçüler birebir değildir.</p>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
