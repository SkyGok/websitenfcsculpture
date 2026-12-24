export default function Logo({ href = '#' }) {
  return (
    <a href={href} className="logo">
      <img src="/logo.svg" alt="NFC Sculpture" width="198" height="36" />
    </a>
  )
}
