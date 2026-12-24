import { designs } from '../content'
import { liraFrom, models, sizes } from '../tasarla/options'
import Sculpture from './Sculpture'

const cheapest = liraFrom(Math.min(...sizes.map(s => s.price)))

function Design({ item }) {
  const title = `${item.name}: ${item.sector} için NFC heykel`
  const model = models.find(m => m.shape === item.shape)
  const tag = item.photo ? null : 'Konsept'
  return (
    <li className="design">
      <a className="design-image" href={`/tasarla/#${model.id}`} tabIndex="-1" aria-hidden="true">
        {item.photo
          ? <img src={item.photo} alt={item.visual ? `${title}, temsili görsel` : title} width="800" height="800" loading="lazy" />
          : <Sculpture shape={item.shape} title={`${title}, konsept çizim`} />}
        {tag && <span className="tag">{tag}</span>}
      </a>
      <p className="design-sector">{item.sector}</p>
      <h3>{item.name}</h3>
      <p>{item.text}</p>
      <div className="design-buy">
        <p><b>{cheapest}</b> başlayan</p>
        <a href={`/tasarla/#${model.id}`} className="btn btn-primary" aria-label={`${item.name}: bunu tasarla`}>Bunu tasarla</a>
      </div>
    </li>
  )
}

export default function Gallery() {
  return (
    <section id="tasarimlar" className="section">
      <div className="wrap">
        <div className="section-head">
          <h2>Her mekânın kendi heykeli</h2>
          <p>
            Bir tasarım seçin, renklerini ve yazısını belirleyip sepete
            ekleyin. Görseller temsilidir.
          </p>
        </div>
        <ul className="designs">
          {designs.map(item => <Design key={item.name} item={item} />)}
        </ul>
        <div className="designs-more">
          <div>
            <h3>Aradığınız tasarım burada yok mu?</h3>
            <p>Aklınızdakini anlatın ya da 3D dosyanızı ekleyin, size teklif verelim.</p>
          </div>
          <a href="/tasarla/#kendi" className="btn btn-light">Kendi tasarımımı istiyorum</a>
        </div>
      </div>
    </section>
  )
}
