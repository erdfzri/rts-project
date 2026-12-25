import { SERVICE_IDS } from '../data/services';
import common from '../locales/common.json';
import home from '../locales/home.json';
import Logo from './Logo';

const LINKS = ['about', 'clients', 'contact'];

export default function Footer({ lang, homeUrl = '' }) {
  const t = common[lang];

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-about">
          <Logo href={homeUrl || '#home'} />
          <p>{t['footer-about']}</p>
        </div>
        <div>
          <h2>{t['footer-services']}</h2>
          <ul>
            {SERVICE_IDS.map((id) => (
              <li key={id}>
                <a href={`services.html?id=${id}`}>{home[lang][`service-${id}`]}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{t['footer-explore']}</h2>
          <ul>
            {LINKS.map((id) => (
              <li key={id}>
                <a href={`${homeUrl}#${id}`}>{t[`nav-${id}`]}</a>
              </li>
            ))}
          </ul>
        </div>
        <p className="footer-copyright">{t['footer-copyright']}</p>
      </div>
    </footer>
  );
}
