/**
 * What the chat assistant recognises, in both languages.
 *
 * Groups are tried in order (questions, subjects, small talk), so "harga
 * website" is about price, and "halo, mau bikin website" about websites.
 * Within a group the topic with the most matching words wins.
 * A trailing * matches any ending: "revisi*" also finds "revisinya".
 *
 * Answers come from locales/chatbot.json, or from the entry with the same
 * `topic` in locales/serviceDetails.json.
 */
export const CHAT_TOPICS = [
  {
    // Not stated anywhere on the site, so the assistant passes these on.
    'ask-team': [
      'foto', 'fotografi', 'photo', 'photos', 'photography', 'drone', 'live streaming', 'livestream*',
      'alamat*', 'lokasi*', 'kantor*', 'address', 'location', 'located', 'office',
      'jam buka', 'jam kerja', 'opening hours', 'working hours',
      'dp', 'cicil*', 'pembayaran*', 'bayar*', 'payment*', 'installment*', 'refund*', 'diskon*', 'discount*',
      'lowongan*', 'magang*', 'karir', 'career*', 'internship*', 'hiring',
    ],
    revisions: ['revisi*', 'revision*', 'revise*', 'direvisi'],
    'raw-files': ['file mentah*', 'mentahan*', 'raw', 'project file*', 'file proyek*', 'source file*'],
    formats: ['format*', 'mp4', 'mov', 'avi', 'prores', 'dnxhd'],
    maintenance: ['maintenance', 'pemeliharaan*', 'perawatan*', 'garansi*', 'warranty'],
    difference: ['beda*', 'perbedaan*', 'difference*', 'different'],
    price: [
      'harga*', 'hrga', 'biaya*', 'tarif*', 'ongkos*', 'budget*', 'bujet*', 'mahal*', 'murah*', 'berapaan',
      'berapa bikin', 'berapa buat', 'pricelist', 'price*', 'pricing', 'cost*', 'how much', 'rate card',
      'quote', 'quotation', 'penawaran*', 'fee*', 'expensive', 'cheap*', 'paket*', 'package*',
    ],
    duration: [
      'berapa lama', 'brp lama', 'waktu*', 'lamanya', 'how fast', 'time', 'lama pengerjaan*', 'waktu pengerjaan*', 'berapa hari', 'berapa minggu',
      'berapa bulan', 'kapan selesai*', 'kapan jadi*', 'deadline*', 'durasi pengerjaan*', 'how long',
      'how many days', 'how many weeks', 'timeline*', 'turnaround', 'estimasi waktu*', 'jadwal*', 'schedule*',
    ],
    tools: ['tool*', 'teknologi*', 'technolog*', 'software*', 'framework*', 'bahasa pemrograman', 'tech stack', 'stack'],
    clients: ['klien*', 'client*', 'portofolio*', 'portfolio*', 'pengalaman*', 'experience*', 'pernah*', 'past work'],
    support: ['24 jam', '24 7', 'support', 'dukungan*'],
    start: [
      'mulai*', 'memulai*', 'pesan*', 'order*', 'cara pesan', 'cara order', 'how to order', 'start*', 'begin', 'hire',
      'konsultasi*', 'consult*', 'kerja sama', 'kerjasama', 'bekerja sama', 'collaborat*', 'kolaborasi*',
    ],
    contact: [
      'kontak*', 'contact*', 'hubungi*', 'menghubungi*', 'dihubungi*', 'whatsapp*', 'wa', 'telepon*', 'telpon*',
      'nomor*', 'phone number', 'email*', 'admin', 'customer service', 'cs', 'human', 'orang asli', 'instagram',
      'sosmed kalian', 'talk to',
    ],
  },
  {
    mobile: ['mobile*', 'android', 'ios', 'iphone', 'flutter', 'kotlin', 'aplikasi hp', 'aplikasi ponsel', 'playstore', 'app store'],
    website: ['website*', 'web', 'situs*', 'landing page*', 'company profile', 'compro', 'seo', 'toko online', 'online shop'],
    system: [
      'sistem*', 'system*', 'digitalisasi*', 'digitali*', 'dashboard*', 'database*', 'aplikasi*', 'app', 'apps',
      'web app*', 'aplikasi web', 'api', 'erp', 'crm', 'kasir*', 'inventory', 'inventaris*',
    ],
    content: [
      'konten*', 'content*', 'ide', 'idea*', 'konsep*', 'concept*', 'storyboard*', 'syuting*', 'shooting*',
      'shoot', 'filming', 'film', 'rekam*', 'pengambilan video', 'ambil video', 'take video', 'reels', 'tiktok',
      'media sosial', 'social media', 'sosmed', 'produksi*', 'production*', 'videografi*', 'videographer*',
    ],
    editing: ['edit*', 'ngedit', 'diedit', 'video*', 'color grading', 'grading', 'sound design', 'youtube'],
    visuals: ['motion*', 'animasi*', 'animation*', 'visual*', 'vfx', 'efek*', 'effect*', '4k', 'led', 'konser*', 'concert*'],
    services: [
      'layanan*', 'service*', 'jasa*', 'bisa apa', 'bisa bantu', 'buat apa', 'offer*', 'what do you do',
      'what can you do', 'menyediakan*', 'mengerjakan apa',
    ],
    about: [
      'siapa*', 'who are you', 'who is', 'tentang*', 'about', 'rts', 'rtsprojects', 'studio*', 'profil*', 'perusahaan*',
    ],
  },
  {
    thanks: ['terima kasih', 'terimakasih', 'makasih*', 'thanks', 'thank you', 'thx', 'nuhun', 'suwun'],
    ack: ['ya', 'iya', 'yap', 'oke', 'ok', 'okay', 'boleh', 'sip', 'siap', 'baik', 'yes', 'sure', 'tidak', 'nggak', 'gak', 'no'],
    greeting: [
      'halo*', 'hallo*', 'hai', 'hi', 'hello', 'hey', 'pagi', 'siang', 'sore', 'malam', 'assalamualaikum*',
      'permisi*', 'good morning', 'good afternoon', 'good evening', 'tes', 'test', 'ping', 'p',
    ],
  },
];

/** Questions to suggest after a topic; the wording is in locales/chatbot.json. */
export const FOLLOW_UPS = {
  services: ['website', 'mobile', 'content', 'start'],
  content: ['price', 'duration', 'editing', 'start'],
  editing: ['price', 'revisions', 'formats', 'start'],
  visuals: ['price', 'duration', 'revisions', 'start'],
  website: ['price', 'duration', 'maintenance', 'start'],
  mobile: ['price', 'duration', 'tools', 'start'],
  system: ['price', 'duration', 'maintenance', 'start'],
  difference: ['website', 'mobile', 'start'],
  price: ['start', 'duration', 'revisions'],
  duration: ['start', 'price', 'clients'],
  default: ['services', 'price', 'duration', 'clients', 'start'],
};

/** First suggestions on each service page. */
export const PAGE_SUGGESTIONS = {
  'video-editor': ['content', 'formats', 'revisions', 'price', 'start'],
  'web-app': ['website', 'mobile', 'maintenance', 'price', 'start'],
};

/** Everyday words that show which language a visitor writes in. */
export const LANGUAGE_WORDS = {
  id: [
    'apa', 'apakah', 'berapa*', 'brp', 'bagaimana', 'gimana', 'gmn', 'bisa', 'saya', 'aku', 'mau', 'ingin', 'untuk',
    'yang', 'dan', 'di', 'ada', 'buat', 'bikin', 'kalau', 'kalo', 'dengan', 'ini', 'itu', 'tidak', 'ga', 'gak',
    'nggak', 'dong', 'ya', 'iya', 'kalian', 'anda', 'siapa', 'kapan', 'dimana', 'mana', 'butuh', 'halo', 'makasih',
    'terima', 'kasih', 'lama', 'harga*', 'biaya*', 'cara', 'layanan', 'jasa', 'aplikasi*', 'sistem', 'konten',
    'klien', 'beda*', 'minta', 'boleh', 'tolong', 'selamat', 'proyek', 'pesan', 'waktu*', 'revisi*', 'batal',
  ],
  en: [
    'what', 'how', 'do', 'does', 'you', 'your', 'is', 'are', 'the', 'a', 'an', 'can', 'i', 'we', 'my', 'want', 'need',
    'to', 'for', 'much', 'long', 'who', 'where', 'when', 'which', 'with', 'of', 'and', 'have', 'would', 'like',
    'please', 'hello', 'thanks', 'thank', 'price*', 'cost*', 'service*', 'app', 'apps', 'content', 'client*', 'make',
    'build', 'it', 'there', 'good', 'project', 'yes', 'sure', 'about', 'tell', 'me', 'cancel',
  ],
};
