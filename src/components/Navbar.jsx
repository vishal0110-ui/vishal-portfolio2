import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { IDENTITY, NAV_ITEMS } from '../data/portfolioData';

export default function Navbar({ activeSection, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="site-nav" role="banner">
      <div className="site-nav__inner">
        <a
          href="#home"
          className="site-nav__brand"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
        >
          {IDENTITY.brandWordmark}
        </a>

        <nav className="site-nav__links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`site-nav__link ${
                activeSection === item.id ? 'is-active' : ''
              }`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="site-nav__toggle"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="site-nav__drawer" role="dialog" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`site-nav__drawer-link ${
                activeSection === item.id ? 'is-active' : ''
              }`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
