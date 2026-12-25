/** Runs `callback` once the page has fully loaded. Returns a cleanup function. */
export function onPageLoad(callback) {
  if (document.readyState === 'complete') {
    callback();
    return () => {};
  }
  window.addEventListener('load', callback, { once: true });
  return () => window.removeEventListener('load', callback);
}
