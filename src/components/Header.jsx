import { useEffect, useState } from 'react';
import common from '../locales/common.json';
import { useScrollSpy } from '../hooks/useScrollSpy';
import LanguageSwitcher from './LanguageSwitcher';
import Logo from './Logo';

const SECTIONS = ['services', 'about', 'clients', 'contact'];

/** `homeUrl` is empty on the home page itself, where links are plain anchors. */
export default function Header({ lang, onLanguageChange, homeUrl = '' }) {
  const t = common[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const activeSection = useScrollSpy(homeUrl ? null : SECTIONS);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  return (
    <>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <header className="header">
        <div className="container header-inner">
          <Logo href={homeUrl || '#home'} />
          <button
            type="button"
            className="menu-toggle"
            aria-label={t.menu}
            aria-expanded={menuOpen}
            aria-controls="nav"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <i className={`fas ${menuOpen ? 'fa-xmark' : 'fa-bars'}`} />
          </button>
          <nav id="nav" className={`navmenu${menuOpen ? ' open' : ''}`}>
            <ul>
              {SECTIONS.map((id) => (
                <li key={id}>
                  <a
                    href={`${homeUrl}#${id}`}
                    aria-current={activeSection === id ? 'true' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {t[`nav-${id}`]}
                  </a>
                </li>
              ))}
            </ul>
            <LanguageSwitcher lang={lang} label={t.language} onChange={onLanguageChange} />
            <a
              href={`${homeUrl}#contact`}
              className="btn btn-small btn-primary"
              onClick={() => setMenuOpen(false)}
            >
              {t.cta}
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
