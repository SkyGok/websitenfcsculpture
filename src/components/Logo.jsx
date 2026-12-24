export default function Logo({ href = '#' }) {
  return (
    <a href={href} className="logo">
      <img src="/favicon.svg" alt="" width="34" height="34" />
      <span>NFC <b>Sculpture</b></span>
    </a>
  )
}
