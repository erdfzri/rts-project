import { run, supabase } from './supabase';

const bucket = () => supabase.storage.from('logos');

export const LOGO_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
export const MAX_LOGO_SIZE = 2 * 1024 * 1024;

/** Uploads a logo and returns its public URL. */
export async function uploadLogo(file) {
  const path = `${crypto.randomUUID()}.${LOGO_TYPES[file.type]}`;
  await run(bucket().upload(path, file, { contentType: file.type, cacheControl: '31536000' }));
  return bucket().getPublicUrl(path).data.publicUrl;
}

/** Deletes an uploaded logo; logos that ship with the site (img/…) are kept. */
export async function removeLogo(url) {
  const base = bucket().getPublicUrl('').data.publicUrl;
  if (!url.startsWith(base)) return;
  const { error } = await bucket().remove([url.slice(base.length).replace(/^\//, '')]);
  // Only an unused file is left behind, so this does not fail the save.
  if (error) console.error('The old logo was not deleted.', error);
}
