/** The PNG has wide empty margins, so CSS crops it to the monogram. */
export default function Logo({ href }) {
  return (
    <a className="logo" href={href}>
      <span className="logo-mark">
        <img src="img/logo.png" alt="" />
      </span>
      RTSPROJECTS
    </a>
  );
}
