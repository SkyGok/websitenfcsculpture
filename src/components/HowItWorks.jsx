import { steps } from '../content'
import TapDemo from './TapDemo'

export default function HowItWorks() {
  return (
    <section id="nasil-calisir" className="section section-raised">
      <div className="wrap">
        <div className="section-head">
          <h2>NFC heykel nasıl çalışır?</h2>
        </div>
        <ol className="steps">
          {steps.map((step, i) => (
            <li key={step.title}>
              <span className="step-number" aria-hidden="true">{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="how-demo">
          <TapDemo />
        </div>
      </div>
    </section>
  )
}
