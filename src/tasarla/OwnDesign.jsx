import { useState } from 'react'
import { canUpload } from '../upload'
import { OWN_FILES, OWN_TEXT_MAX } from './options'

const LARGEST = 60 * 1024 * 1024

// The customer's own design: describe it, choose a 3D file, or both.
export default function OwnDesign({ text, onText, file, onFile, rights, onRights, missing }) {
  const [state, setState] = useState('')

  async function pick(event) {
    const chosen = event.target.files[0]
    event.target.value = ''
    if (!chosen) return
    const extension = `.${chosen.name.split('.').pop().toLowerCase()}`
    if (!OWN_FILES.includes(extension)) return setState(`Bu dosya türü olmuyor. ${OWN_FILES.join(', ')} seçebilirsiniz.`)
    if (chosen.size > LARGEST) return setState('Dosya 60 MB’den büyük. Burada seçmeden doğrudan WhatsApp’tan gönderebilirsiniz.')
    setState('Dosya açılıyor…')
    const { canShow, openModel } = await import('./ownModel')
    if (!canShow(chosen.name)) {
      onFile({ file: chosen, name: chosen.name, geometry: null })
      return setState(`Bu tür burada 3D gösterilemiyor. Sorun değil, ${canUpload ? 'dosyanız yine de bize ulaşır' : 'dosyayı WhatsApp sohbetinden gönderirsiniz'}.`)
    }
    try {
      onFile({ file: chosen, name: chosen.name, geometry: await openModel(chosen) })
      setState('')
    } catch (error) {
      console.warn(error)
      setState('Bu dosya açılamadı. Başka bir dosya deneyin ya da tasarımınızı yazıyla anlatın.')
    }
  }

  async function turn(axis) {
    const { layOver } = await import('./ownModel')
    onFile({ ...file, geometry: layOver(file.geometry, axis) })
  }

  return (
    <section className="own">
      <h2>Tasarımınızı anlatın</h2>
      <label className="field" htmlFor="anlatim">Nasıl bir heykel istiyorsunuz?</label>
      <textarea id="anlatim" rows="5" maxLength={OWN_TEXT_MAX} value={text} onChange={e => onText(e.target.value)}
        placeholder="Örneğin: Pastanemiz için üç katlı bir pasta, üstünde tek mum. Tabanda adımız yazsın." />

      <label className="field" htmlFor="model-dosyasi">3D dosyanız varsa seçin (isteğe bağlı)</label>
      <input id="model-dosyasi" type="file" accept={OWN_FILES.join(',')} onChange={pick} />
      {file && (
        <div className="logo-row">
          <span>{file.name}</span>
          <button type="button" onClick={() => {
            onFile(null)
            setState('')
          }}>Kaldır</button>
        </div>
      )}
      {file?.geometry && (
        <div className="chips">
          <button type="button" className="turn" onClick={() => turn('x')}>Öne yatır</button>
          <button type="button" className="turn" onClick={() => turn('z')}>Yana yatır</button>
        </div>
      )}
      <p className="hint" role="status">{state || `${OWN_FILES.join(', ')} olabilir.`}</p>
      <p className="own-note">
        {canUpload
          ? <>Sepete eklediğinizde dosya bize gönderilir. <a href="/gizlilik/" target="_blank">Dosyanızı nasıl kullanıyoruz?</a></>
          : 'Dosya şimdi bize gönderilmez, yalnızca sizin ekranınızda açılır. Siparişinizi yollarken WhatsApp sohbetine siz eklersiniz.'}
      </p>

      <label className="check">
        <input type="checkbox" checked={rights} onChange={e => onRights(e.target.checked)} id="hak" />
        Bu tasarımı kullanma hakkım var.
      </label>
      <p className="hint warn" role="alert">{missing}</p>
    </section>
  )
}
