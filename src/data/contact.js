import { getSiteData } from '../lib/siteData';

export const whatsappUrl = () => `https://wa.me/${getSiteData().settings.whatsapp_number}`;

/** WhatsApp chat with `text` already typed in. */
export const whatsappLink = (text) => `${whatsappUrl()}?text=${encodeURIComponent(text)}`;

/** Links are set on the admin page; `field` is the column in site_settings. */
export const SOCIALS = [
  { name: 'Instagram', icon: 'fa-instagram', field: 'instagram_url' },
  { name: 'YouTube', icon: 'fa-youtube', field: 'youtube_url' },
  { name: 'TikTok', icon: 'fa-tiktok', field: 'tiktok_url' },
  { name: 'LinkedIn', icon: 'fa-linkedin', field: 'linkedin_url' },
];
