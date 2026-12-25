import { SERVICE_IDS } from '../../data/services';

export default function ServiceIntro({ t, titles, service, serviceId, homeUrl }) {
  return (
    <section className="intro">
      <div className="container">
        <nav className="service-tabs" aria-label={t['switch-label']}>
          {SERVICE_IDS.map((id) => (
            <a
              key={id}
              href={`services.html?id=${id}`}
              aria-current={id === serviceId ? 'page' : undefined}
            >
              {titles[id].title}
            </a>
          ))}
        </nav>
        <div className="intro-body">
          <div>
            <h1>{service.title}</h1>
            <p className="lead">{service.description}</p>
            <a href={`${homeUrl}#contact`} className="btn btn-primary">
              {t['hero-order']}
            </a>
          </div>
          <img
            className="intro-art"
            src={`img/3d/${serviceId}.webp`}
            alt=""
            width="880"
            height="660"
          />
        </div>
      </div>
    </section>
  );
}
