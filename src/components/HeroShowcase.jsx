import { useRef, useState } from 'react'
import { heroSlides } from '../content'

// Swipeable image showcase for the hero. Uses CSS scroll-snap, so it also
// works with touch, trackpad and keyboard; the buttons are a shortcut.
// No autoplay: visitors move it themselves.
export default function HeroShowcase() {
  const track = useRef(null)
  const [index, setIndex] = useState(0)

  const goTo = i => {
    const el = track.current
    if (!el) return
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  const onScroll = () => {
    const el = track.current
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <div className="showcase" aria-roledescription="carousel" aria-label="Ürün görselleri">
      <ul className="showcase-track" ref={track} onScroll={onScroll}>
        {heroSlides.map((slide, i) => (
          <li key={slide.src} className="showcase-slide" aria-label={`${i + 1} / ${heroSlides.length}`}>
            <figure>
              <img
                src={slide.src}
                alt={slide.alt}
                width="1360"
                height="765"
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : undefined}
              />
              <figcaption>
                {slide.caption}
                {slide.visual && <span className="showcase-note"> Temsili görsel.</span>}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="showcase-nav">
        <button type="button" className="showcase-arrow" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Önceki görsel">←</button>
        <div className="showcase-dots">
          {heroSlides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              className={i === index ? 'showcase-dot is-active' : 'showcase-dot'}
              onClick={() => goTo(i)}
              aria-label={`${i + 1}. görsel`}
              aria-current={i === index ? 'true' : undefined}
            />
          ))}
        </div>
        <button type="button" className="showcase-arrow" onClick={() => goTo(index + 1)} disabled={index === heroSlides.length - 1} aria-label="Sonraki görsel">→</button>
      </div>
    </div>
  )
}
