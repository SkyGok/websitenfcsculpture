import { comparison } from '../content'

export default function Comparison() {
  return (
    <section id="karsilastirma" className="section">
      <div className="wrap">
        <div className="section-head">
          <h2>QR kart mı, NFC heykel mi?</h2>
          <p>İkisi de aynı sayfayı açabilir. Fark, müşterinin ne gördüğü ve ne yaptığıdır.</p>
        </div>
        <table className="compare">
          <thead>
            <tr>
              <td />
              <th scope="col">QR kart</th>
              <th scope="col">NFC heykel</th>
            </tr>
          </thead>
          <tbody>
            {comparison.map(([label, qr, nfc]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td data-label="QR kart">{qr}</td>
                <td data-label="NFC heykel">{nfc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
