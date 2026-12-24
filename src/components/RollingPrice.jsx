import { liraFrom } from '../tasarla/options'

// A price whose digits roll to their new value. Screen readers get the plain text.
export default function RollingPrice({ value }) {
  const text = liraFrom(value)
  const characters = [...text]
  return (
    <span className="rolling">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {characters.map((c, i) => {
          const key = characters.length - i // counted from the end, so digits keep their place
          if (!/\d/.test(c)) return <span key={key}>{c}</span>
          return (
            <span key={key} className="rolling-digit" data-digit={c}>
              <span style={{ transform: `translateY(${-10 * c}%)` }}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <i key={n}>{n}</i>)}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
