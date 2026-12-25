import { SERVICE_IDS } from '../../data/services';

export default function Services({ t }) {
  return (
    <section id="services" className="section services">
      <div className="container">
        <h2 className="divider">
          <span>{t['services-title']}</span>
        </h2>
        <div className="service-cards">
          {SERVICE_IDS.map((id) => (
            <a key={id} href={`services.html?id=${id}`} className="service-card glass reveal">
              <span className="service-card-corner">
                <i className="fas fa-arrow-right" />
              </span>
              <img src={`img/3d/${id}.webp`} alt="" width="880" height="660" />
              <h3>{t[`service-${id}`]}</h3>
              <p>{t[`service-${id}-desc`]}</p>
              <span className="pill">{t['service-link']}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
