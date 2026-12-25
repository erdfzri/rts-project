import { useEffect, useState } from 'react';

export default function ScrollTopButton({ label }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 600);
    update();
    document.addEventListener('scroll', update);
    return () => document.removeEventListener('scroll', update);
  }, []);

  // Smoothness comes from CSS, which respects reduced-motion settings.
  const scrollToTop = () => window.scrollTo({ top: 0 });

  return (
    <button
      type="button"
      className={`scroll-top${visible ? ' active' : ''}`}
      aria-label={label}
      onClick={scrollToTop}
    >
      <i className="fas fa-arrow-up" />
    </button>
  );
}
