import { useEffect, useRef, useState } from 'react'
import { fontReady } from './art'

export default function Stage({ design, logo, label }) {
  const box = useRef(null)
  const [scene, setScene] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let current = null
    let gone = false
    Promise.all([import('./scene'), fontReady().catch(() => {})]).then(([{ createScene }]) => {
      if (gone) return
      current = createScene(box.current)
      setScene(current)
    }).catch(error => {
      console.error(error)
      setFailed(true)
    })
    return () => {
      gone = true
      current?.dispose()
      setScene(null)
    }
  }, [])

  useEffect(() => { scene?.update(design, logo) }, [scene, design, logo])

  return (
    <>
      <div className="stage">
        <div ref={box} className="stage-view" role="img" aria-label={label} />
        {!scene && (
          <p className="stage-note">
            {failed ? 'Tarayıcınız 3D görüntüyü açamadı. Seçimlerinizi yine de yapıp teklif isteyebilirsiniz.' : 'Heykel hazırlanıyor…'}
          </p>
        )}
      </div>
      {scene && (
        <div className="stage-tools">
          <button type="button" aria-label="Sola çevir" onClick={() => scene.turn(-Math.PI / 4)}>↺</button>
          <button type="button" aria-label="Sağa çevir" onClick={() => scene.turn(Math.PI / 4)}>↻</button>
          <button type="button" aria-label="Uzaklaş" onClick={() => scene.zoom(1 / 1.3)}>−</button>
          <button type="button" aria-label="Yakınlaş" onClick={() => scene.zoom(1.3)}>+</button>
          <button type="button" className="stage-reset" onClick={() => scene.reset()}>Önden gör</button>
        </div>
      )}
    </>
  )
}
