/** Service ids (used in URLs), in display order; the texts live in locales/. */
export const SERVICE_IDS = ['video-editor', 'web-app'];

/** The 3D figure that closes each service page (public/img/3d). */
export const SERVICE_CHARACTERS = { 'video-editor': 'editor', 'web-app': 'developer' };

export const DEFAULT_SERVICE = SERVICE_IDS[0];

/** Retired ids, so that links shared earlier still open the right service. */
export const SERVICE_ALIASES = { website: 'web-app' };
