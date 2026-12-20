import { faqs } from '../content'

export default function FAQ() {
  return (
    <section id="sss" className="section section-raised">
      <div className="wrap faq-grid">
        <div className="section-head">
          <h2>Sık sorulan sorular</h2>
        </div>
        <div>
          {faqs.map(({ q, a }, i) => (
            <details key={q} className="faq" open={i === 0}>
              <summary><h3>{q}</h3></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
