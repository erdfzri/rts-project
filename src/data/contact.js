export const WHATSAPP_URL = 'https://wa.me/6285693381217';

/** WhatsApp chat with `text` already typed in. */
export const whatsappLink = (text) => `${WHATSAPP_URL}?text=${encodeURIComponent(text)}`;

/** Fill in a `url` to show that icon in the contact section. */
export const SOCIALS = [
  { name: 'Instagram', icon: 'fa-instagram', url: '' },
  { name: 'YouTube', icon: 'fa-youtube', url: '' },
  { name: 'TikTok', icon: 'fa-tiktok', url: '' },
  { name: 'LinkedIn', icon: 'fa-linkedin', url: '' },
];
