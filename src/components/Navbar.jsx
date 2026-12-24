import { useState } from 'react'
import { navLinks } from '../content'
import Cart from './Cart'
import Logo from './Logo'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="navbar">
      <div className="wrap navbar-row">
        <Logo />
        <Cart />
        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Kapat' : 'Menü'}
        </button>
        <nav id="menu" className={open ? 'menu is-open' : 'menu'} aria-label="Ana menü">
          {navLinks.map(link => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
          ))}
        </nav>
      </div>
    </header>
  )
}
