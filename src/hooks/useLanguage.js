import { useEffect, useState } from 'react';

const STORAGE_KEY = 'language';
const DEFAULT_LANGUAGE = 'id';
const SUPPORTED = ['id', 'en'];

function readLanguage(syncUrl) {
  const fromUrl = syncUrl && new URLSearchParams(window.location.search).get('lang');
  const lang = fromUrl || localStorage.getItem(STORAGE_KEY);
  return SUPPORTED.includes(lang) ? lang : DEFAULT_LANGUAGE;
}

/**
 * Current language, remembered in localStorage.
 * With `syncUrl`, the `?lang=` parameter is also read and kept up to date.
 */
export function useLanguage({ syncUrl = false } = {}) {
  const [lang, setLang] = useState(() => readLanguage(syncUrl));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!syncUrl) return undefined;
    const onPopState = () => setLang(readLanguage(true));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [syncUrl]);

  const changeLanguage = (next) => {
    if (syncUrl && next !== lang) {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', next);
      window.history.pushState({}, '', url);
    }
    setLang(next);
  };

  return [lang, changeLanguage];
}
