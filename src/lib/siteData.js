import { useSyncExternalStore } from 'react';
import clients from '../data/clients.json';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_KEY;

// Shown until the database answers, and kept when it cannot be reached.
let data = { clients, settings: { whatsapp_number: '6285693381217' } };
const listeners = new Set();

// Plain fetch keeps the Supabase library out of the public pages.
async function request(path) {
  const response = await fetch(`${URL}/rest/v1/${path}`, { headers: { apikey: KEY } });
  if (!response.ok) throw new Error(`Supabase answered ${response.status} for ${path}`);
  return response.json();
}

async function load() {
  try {
    const [clientRows, settingRows] = await Promise.all(
      ['clients?select=name,image,darkLogo:dark_logo,inset&order=sort_order,id', 'site_settings?select=*'].map(request),
    );
    data = { clients: clientRows, settings: settingRows[0] ?? data.settings };
    listeners.forEach((listener) => listener());
  } catch (error) {
    console.error('Using the built-in site data.', error);
  }
}

if (URL && KEY) load();

export const getSiteData = () => data;

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Clients and settings from the admin page; re-renders when they arrive. */
export const useSiteData = () => useSyncExternalStore(subscribe, getSiteData);
