import { navLinks } from '../content'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <div>
          <Logo />
          <p>İşletmeler için 3D baskı NFC heykeller. Bu site bir tanıtım sayfasıdır; şu anda sipariş alınmamaktadır.</p>
        </div>
        <nav aria-label="Alt menü">
          {navLinks.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
      </div>
      <p className="wrap footer-note">
        © NFC Sculpture. Google, Google LLC şirketinin ticari markasıdır; bu sitenin Google ile bir bağlantısı yoktur.
      </p>
    </footer>
  )
}
