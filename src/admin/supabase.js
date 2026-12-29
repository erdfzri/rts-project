import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

/** Null until .env.local is filled in. */
export const supabase = url && key ? createClient(url, key) : null;

/** Waits for a Supabase call and returns its result, or throws its error. */
export async function run(query) {
  const result = await query;
  if (result.error) throw result.error;
  return result;
}

/** Like run(), for changes: access rules skip rows silently, so check for one. */
export async function runChange(query) {
  const { data } = await run(query.select('id'));
  if (data.length === 0) throw new Error('Data tidak ditemukan atau Anda tidak punya akses.');
}

export function errorText(error) {
  if (error.code === '23505') return 'Nama klien ini sudah dipakai.';
  if (error.code === 'PGRST205') {
    return 'Tabel database belum dibuat. Jalankan supabase/02-jobs.sql di SQL Editor Supabase, lalu muat ulang halaman ini.';
  }
  if (error.message === 'Failed to fetch') return 'Tidak bisa terhubung ke server. Periksa koneksi internet Anda.';
  return `Terjadi kesalahan: ${error.message}`;
}
