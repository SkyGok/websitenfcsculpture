import { useEffect, useRef, useState } from 'react'
import { fontReady } from './art'

export default function Stage({ design, logo, own, label, picture, view, place }) {
  const box = useRef(null)
  const [scene, setScene] = useState(null)
  const [failed, setFailed] = useState(false)
  const [inPlace, setInPlace] = useState(false)
  const [photo, setPhoto] = useState(null) // the venue's picture, once loaded

  useEffect(() => {
    let current = null
    let gone = false
    Promise.all([import('./scene'), fontReady().catch(() => {})]).then(([{ createScene }]) => {
      if (gone) return
      current = createScene(box.current)
      setScene(current)
      picture.current = current.picture
    }).catch(error => {
      console.error(error)
      setFailed(true)
    })
    return () => {
      gone = true
      current?.dispose()
      picture.current = null
      setScene(null)
    }
  }, [picture])

  useEffect(() => { scene?.update(design, logo, own) }, [scene, design, logo, own])

  // The venue stays until the visitor leaves it, whatever they choose meanwhile.
  const seen = inPlace ? 'whole' : view
  const showPlace = inPlace && photo?.dataset.place === place.src
  useEffect(() => { scene?.enter(showPlace ? place : null, photo) }, [scene, showPlace, place, photo])
  useEffect(() => { scene?.focus(seen) }, [scene, seen])

  return (
    <>
      <div className={showPlace ? 'stage in-place' : 'stage'}>
        {inPlace && <img key={place.src} data-place={place.src} className="stage-place" src={place.src} alt="" onLoad={e => setPhoto(e.currentTarget)} />}
        <div ref={box} className="stage-view" role="img" aria-label={label} />
        {!scene && (
          <p className="stage-note">
            {failed ? 'Tarayıcınız 3D görüntüyü açamadı. Seçimlerinizi yine de yapıp sepete ekleyebilirsiniz.' : 'Heykel hazırlanıyor…'}
          </p>
        )}
        {scene && (
          <button type="button" className="stage-switch" onClick={() => setInPlace(!inPlace)}>{inPlace ? 'Sade görünüm' : place.label}</button>
        )}
      {scene && (
        <div className="stage-tools">
          <button type="button" aria-label="Sola çevir" onClick={() => scene.turn(-Math.PI / 4)}>↺</button>
          <button type="button" aria-label="Sağa çevir" onClick={() => scene.turn(Math.PI / 4)}>↻</button>
          <button type="button" className="stage-zoom" aria-label="Uzaklaş" onClick={() => scene.zoom(1 / 1.3)}>−</button>
          <button type="button" className="stage-zoom" aria-label="Yakınlaş" onClick={() => scene.zoom(1.3)}>+</button>
        </div>
      )}
      {scene && <button type="button" className="stage-reset" onClick={() => scene.reset()}>Önden gör</button>}
      </div>
    </>
  )
}
