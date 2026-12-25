import { useEffect, useState } from 'react';

const OFFSET = 200;

/** Id of the section currently in view; `ids` must be a stable reference. */
export function useScrollSpy(ids) {
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    if (!ids) return undefined;
    const update = () => {
      const position = window.scrollY + OFFSET;
      const current = ids.findLast((id) => {
        const section = document.getElementById(id);
        return (
          section &&
          position >= section.offsetTop &&
          position <= section.offsetTop + section.offsetHeight
        );
      });
      setActiveId(current ?? null);
    };
    update();
    window.addEventListener('scroll', update);
    window.addEventListener('load', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('load', update);
    };
  }, [ids]);

  return activeId;
}
