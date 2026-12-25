import { useEffect, useState } from 'react';

// Holds a language only once the visitor has chosen one. Earlier keys
// ('language', 'site-language') also held defaults, so they are ignored.
const STORAGE_KEY = 'chosen-language';
const DEFAULT_LANGUAGE = 'en';
const SUPPORTED = ['id', 'en'];

function readLanguage(syncUrl) {
  const fromUrl = syncUrl && new URLSearchParams(window.location.search).get('lang');
  const lang = fromUrl || localStorage.getItem(STORAGE_KEY);
  return SUPPORTED.includes(lang) ? lang : DEFAULT_LANGUAGE;
}

/**
 * Current language; the visitor's choice is remembered in localStorage.
 * With `syncUrl`, the `?lang=` parameter is also read and kept up to date.
 */
export function useLanguage({ syncUrl = false } = {}) {
  const [lang, setLang] = useState(() => readLanguage(syncUrl));

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!syncUrl) return undefined;
    // A link with ?lang= counts as a choice, so the other page follows it.
    if (new URLSearchParams(window.location.search).has('lang')) {
      localStorage.setItem(STORAGE_KEY, readLanguage(true));
    }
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
    localStorage.setItem(STORAGE_KEY, next);
    setLang(next);
  };

  return [lang, changeLanguage];
}
