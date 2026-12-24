import { designs } from '../content'
import Sculpture from './Sculpture'

function Design({ item }) {
  const title = `${item.name}: ${item.sector} için NFC heykel`
  return (
    <li className="design">
      <div className="design-image">
        {item.photo
          ? <img src={item.photo} alt={title} width="800" height="800" loading="lazy" />
          : <Sculpture shape={item.shape} title={`${title}, konsept çizim`} />}
        {!item.photo && <span className="tag">Konsept</span>}
      </div>
      <p className="design-sector">{item.sector}</p>
      <h3>{item.name}</h3>
      <p>{item.text}</p>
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
            Kafe, berber, restoran, otel ve klinikler için tasarım
            fikirleri. “Konsept” etiketi olanlar çizimdir, ürün fotoğrafı değildir.
          </p>
        </div>
        <ul className="designs">
          {designs.map(item => <Design key={item.name} item={item} />)}
        </ul>
        <div className="designs-more">
          <p>Modeli, boyutu, rengi ve yazıyı seçin, heykelinizi 3D görün.</p>
          <a href="/tasarla/" className="btn btn-primary">Kendi heykelinizi tasarlayın</a>
        </div>
      </div>
    </section>
  )
}
