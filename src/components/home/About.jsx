/** Characters stand for kinds of work in the studio, not for real team members. */
const ROLES = ['creator', 'editor', 'developer'];

export default function About({ t }) {
  return (
    <section id="about" className="section">
      <div className="container about">
        <div className="about-copy reveal">
          <h2>{t['about-heading']}</h2>
          <p className="lead">{t['about-lead']}</p>
          <p>{t['about-desc']}</p>
        </div>
        <div className="bubble reveal">
          <h3>{t['about-bubble-title']}</h3>
          <p>{t['about-bubble']}</p>
        </div>
        <ul className="roles">
          {ROLES.map((role) => (
            <li key={role} className="role reveal">
              <span className="role-avatar">
                <img src={`img/3d/${role}.webp`} alt="" width="640" height="720" loading="lazy" />
              </span>
              <div>
                <h3>{t[`role-${role}`]}</h3>
                <p>{t[`role-${role}-desc`]}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
