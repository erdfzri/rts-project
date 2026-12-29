import { SOCIALS, whatsappLink, whatsappUrl } from '../../data/contact';
import { SERVICE_IDS } from '../../data/services';
import { useSiteData } from '../../lib/siteData';

export default function Contact({ t }) {
  const { settings } = useSiteData();
  const socials = [
    { name: 'WhatsApp', icon: 'fa-whatsapp', url: whatsappUrl() },
    ...SOCIALS.map((social) => ({ ...social, url: settings[social.field] })).filter(({ url }) => url),
  ];

  // The form only composes a WhatsApp message; nothing is stored.
  const openWhatsApp = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const greeting = t['form-greeting']
      .replace('{name}', () => data.get('name').trim())
      .replace('{service}', () => data.get('service'));
    const text = `${greeting}\n\n${data.get('message').trim()}`;
    window.open(whatsappLink(text), '_blank', 'noopener');
  };

  return (
    <section id="contact" className="contact">
      <div className="container contact-inner">
        <div className="contact-copy reveal">
          <h2>{t['contact-title']}</h2>
          <p className="lead">{t['contact-text']}</p>
        </div>
        <form className="contact-form reveal" onSubmit={openWhatsApp}>
          <h3>{t['form-title']}</h3>
          <label>
            <span>{t['form-name']}</span>
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            <span>{t['form-service']}</span>
            <select name="service">
              {SERVICE_IDS.map((id) => (
                <option key={id}>{t[`service-${id}`]}</option>
              ))}
            </select>
          </label>
          <label className="wide">
            <span>{t['form-message']}</span>
            <textarea name="message" rows="3" required />
          </label>
          <div className="contact-form-end wide">
            <button type="submit" className="btn btn-navy">
              {t['form-submit']} <i className="fas fa-arrow-right" />
            </button>
            <ul className="social-links" aria-label={t['contact-alt']}>
              {socials.map(({ name, icon, url }) => (
                <li key={name}>
                  <a href={url} aria-label={name} target="_blank" rel="noopener">
                    <i className={`fab ${icon}`} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="wide">{t['form-note']}</p>
        </form>
      </div>
    </section>
  );
}
