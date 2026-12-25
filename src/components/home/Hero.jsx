export default function Hero({ t }) {
  return (
    <section id="home" className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <h1>
            {t['hero-lines'].map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h1>
          <p className="lead">{t['hero-text']}</p>
          <a href="#services" className="btn btn-primary">
            {t['hero-cta']}
          </a>
        </div>
        <img
          className="hero-art"
          src="img/3d/hero.webp"
          alt=""
          width="1260"
          height="1170"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
