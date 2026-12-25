import FaqItem from './FaqItem';

const HIGHLIGHTS = [
  { key: 'highlight-fast-delivery', icon: 'fa-calendar-check' },
  { key: 'highlight-unlimited-revisions', icon: 'fa-rotate' },
  { key: 'highlight-support', icon: 'fa-headset' },
];

/** `character` is the 3D figure in the closing card. */
export default function ServiceDetail({ t, service, character, homeUrl }) {
  return (
    <>
      <section className="section service-features">
        <div className="container">
          <h2 className="divider">
            <span>{t['features-title']}</span>
          </h2>
          <ul className="feature-groups">
            {service.features.map(({ title, icon, items }) => (
              <li key={title} className="feature-group glass reveal">
                <span className="icon-disc">
                  <i className={`fas ${icon}`} />
                </span>
                <h3>{title}</h3>
                <ul>
                  {items.map((item) => (
                    <li key={item}>
                      <i className="fas fa-check" />
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <dl className="highlights">
            {HIGHLIGHTS.map(({ key, icon }) => (
              <div key={key}>
                <dt>
                  <i className={`fas ${icon}`} />
                  {t[key]}
                </dt>
                <dd>{t[`${key}-desc`]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container service-more">
          <div className="reveal">
            <h2>{t['tools-title']}</h2>
            <ul className="tools">
              {service.tools.map(({ name, icon }) => (
                <li key={name}>
                  {icon && <img src={icon} alt="" width="24" height="24" loading="lazy" />}
                  {name}
                </li>
              ))}
            </ul>
          </div>
          <div className="faq glass reveal">
            <h2>{t['faq-title']}</h2>
            {service.faqs.map((faq) => (
              <FaqItem key={faq.question} {...faq} />
            ))}
          </div>
        </div>
      </section>

      <section className="contact">
        <div className="container">
          <div className="cta-card">
            <img src={`img/3d/${character}.webp`} alt="" width="640" height="720" loading="lazy" />
            <div>
              <h2>{t['cta-title']}</h2>
              <p>{t['cta-description']}</p>
            </div>
            <a href={`${homeUrl}#contact`} className="btn btn-navy">
              {t['cta-button']}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
