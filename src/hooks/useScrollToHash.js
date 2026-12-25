import { useEffect } from 'react';
import { onPageLoad } from '../lib/onPageLoad';

/**
 * The browser looks for the #hash target before React has rendered it,
 * so jump there ourselves once the page (and its images) has loaded.
 */
export function useScrollToHash() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    return onPageLoad(() => document.getElementById(id)?.scrollIntoView());
  }, []);
}
