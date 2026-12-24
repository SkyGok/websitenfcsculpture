import { productPhoto, reviews } from '../content'

const newestFirst = [...reviews].sort((a, b) => b.date.localeCompare(a.date))

function ago(date) {
  const days = Math.floor((Date.now() - new Date(date)) / 86400000)
  if (days < 1) return 'bugün'
  if (days < 7) return `${days} gün önce`
  if (days < 30) return `${Math.floor(days / 7)} hafta önce`
  if (days < 365) return `${Math.floor(days / 30)} ay önce`
  return `${Math.floor(days / 365)} yıl önce`
}

const hasSamples = reviews.some(r => r.sample)

const avatars = ['#7c3aed', '#0f766e', '#b45309', '#be185d', '#1d4ed8']

function Review({ color, review: { name, business, product, stars, date, text, url, photo, sample } }) {
  return (
    <li className={photo ? 'review has-photo' : 'review'}>
      <div className="review-who">
        <span className="review-avatar" style={{ background: color }} aria-hidden="true">{name[0]}</span>
        <div>
          <h3>{name}</h3>
          <p>{business}</p>
        </div>
      </div>
      <p className="review-rating">
        <span className="review-stars" role="img" aria-label={`5 üzerinden ${stars} yıldız`}>{'★'.repeat(stars)}<i>{'★'.repeat(5 - stars)}</i></span>
        {/* The prerendered text may be a few days older than the visitor's */}
        <time dateTime={date} suppressHydrationWarning>{ago(date)}</time>
        {sample && <span className="review-sample">Örnek</span>}
      </p>
      <p className="review-product">Aldığı ürün: <b>{product}</b></p>
      <blockquote>{text}</blockquote>
      {url && <a href={url} target="_blank" rel="noreferrer">Yorumu Google’da aç</a>}
      {photo && <Photo photo={photo} />}
    </li>
  )
}

function Photo({ photo }) {
  return <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
}

export default function Reviews() {
  if (!reviews.length) return null
  return (
    // Search results would quote a sample without its label
    <section id="yorumlar" className="section" data-nosnippet={hasSamples || undefined}>
      <div className="wrap">
        <div className="section-head">
          <h2>İşletmeler ne diyor?</h2>
          {hasSamples && <p>“Örnek” etiketli yorumlar bizim yazdığımız örnek metinlerdir, gerçek müşteri yorumu değildir.</p>}
        </div>
        <ul className="reviews">
          {!reviews.some(r => r.photo) && (
            <li className="review product-photo">
              <h3>{productPhoto.title}</h3>
              <p>{productPhoto.product}</p>
              <Photo photo={productPhoto} />
            </li>
          )}
          {newestFirst.map((r, i) => <Review key={r.text} review={r} color={avatars[i % avatars.length]} />)}
        </ul>
      </div>
    </section>
  )
}
