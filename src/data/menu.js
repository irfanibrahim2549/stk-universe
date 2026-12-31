// Authentic Warkop STK (Sedulur Tunggal Kopi — Surabaya) menu catalog

export const WARUNG_MENU = [
  {
    id: 'kopi_hitam_stk',
    name: 'Kopi Hitam Racik STK',
    category: 'Minuman',
    price: 5000,
    hunger: 4,
    energy: 36,
    mood: 20,
    buff: { type: 'speed', label: 'Melek 24 Jam +25%', duration: 50 },
    desc: 'Kopi hitam khas Sedulur Tunggal Kopi — pekat, wangi, teman wajib nongkrong & mabar Playbox.',
    color: '#1c1917',
    accent: '#fef08a',
    tag: 'Signature STK',
  },
  {
    id: 'kopi_aren',
    name: 'Kopi Susu Warkop STK',
    category: 'Minuman',
    price: 7000,
    hunger: 6,
    energy: 34,
    mood: 22,
    buff: { type: 'speed', label: 'Semangat Nongkrong +20%', duration: 45 },
    desc: 'Racikan kopi tubruk warkop + susu kental manis hangat atau es. Ramah kantong mahasiswa!',
    color: '#78350f',
    accent: '#fde68a',
    tag: 'Best Seller',
  },
  {
    id: 'indomie_stk',
    name: 'Indomie Goreng Telur Kornet',
    category: 'Makanan Berat',
    price: 13000,
    hunger: 46,
    energy: 22,
    mood: 26,
    buff: null,
    desc: 'Menu penyelamat lapar khas Warkop STK Surabaya: telur ceplok, kornet gurih, sawi & bawang goreng.',
    color: '#dc2626',
    accent: '#fef3c7',
    tag: 'Wajib Coba',
  },
  {
    id: 'mie_nyemek',
    name: 'Indomie Kuah Spesial Pedas',
    category: 'Makanan Berat',
    price: 12000,
    hunger: 42,
    energy: 20,
    mood: 24,
    buff: { type: 'warmth', label: 'Hangat 24 Jam', duration: 55 },
    desc: 'Kuah kaldu pedas gurih dengan telur setengah matang & irisan rawit. Nikmat banget pas nobar!',
    color: '#ea580c',
    accent: '#ffedd5',
    tag: 'Favorit Malam',
  },
  {
    id: 'tahu_kocek',
    name: 'Tahu Kocek Viral STK',
    category: 'Camilan',
    price: 10000,
    hunger: 26,
    energy: 14,
    mood: 22,
    buff: null,
    desc: 'Tahu crispy digeprek sambal bawang pedas nampol — camilan viral andalan anak Warkop STK!',
    color: '#d97706',
    accent: '#fef9c3',
    tag: 'Viral',
  },
  {
    id: 'roti_bakar',
    name: 'Roti Bakar Cokelat Keju',
    category: 'Camilan',
    price: 10000,
    hunger: 24,
    energy: 16,
    mood: 24,
    buff: null,
    desc: 'Roti tebal panggang mentega dengan meses cokelat lumer & parutan keju melimpah.',
    color: '#b45309',
    accent: '#fde68a',
    tag: 'Teman Mabar',
  },
  {
    id: 'es_teh_jumbo',
    name: 'Es Teh Manis Jumbo',
    category: 'Minuman',
    price: 4000,
    hunger: 4,
    energy: 20,
    mood: 15,
    buff: null,
    desc: 'Teh warkop seduhan kental manis ukuran jumbo. Paling murah, paling segar di Surabaya!',
    color: '#92400e',
    accent: '#fde68a',
    tag: 'Hemat',
  },
  {
    id: 'es_milo',
    name: 'Es Milo Susu STK',
    category: 'Minuman',
    price: 8000,
    hunger: 10,
    energy: 28,
    mood: 22,
    buff: { type: 'mood', label: 'Mood Mabar +', duration: 50 },
    desc: 'Minuman cokelat malt dingin kental kesukaan anak kuliahan & pemain Playbox.',
    color: '#15803d',
    accent: '#dcfce7',
    tag: 'Favorit',
  },
  // === MINUMAN SACHET & RACIKAN KHAS WARKOP STK ===
  {
    id: 'goodday_capp',
    name: 'Good Day Cappuccino (Panas/Es)',
    category: 'Minuman',
    price: 5000,
    hunger: 4,
    energy: 32,
    mood: 24,
    buff: { type: 'speed', label: 'Fokus Nugas +20%', duration: 45 },
    desc: 'Sachet legendaris Warkop STK dengan taburan cokelat granule di atas foam lembut.',
    color: '#78350f',
    accent: '#fef3c7',
    tag: 'Sachet Favorit',
  },
  {
    id: 'goodday_freeze',
    name: 'Good Day Freeze Mocafrio',
    category: 'Minuman',
    price: 6000,
    hunger: 6,
    energy: 30,
    mood: 25,
    buff: null,
    desc: 'Kopi sachet rasa mocha dingin segar — wajib pesan bareng es batu jumbo!',
    color: '#451a03',
    accent: '#fed7aa',
    tag: 'Dingin Segar',
  },
  {
    id: 'pop_ice',
    name: 'Pop Ice Blender (Cokelat / Taro / Berry)',
    category: 'Minuman',
    price: 5000,
    hunger: 8,
    energy: 22,
    mood: 28,
    buff: { type: 'mood', label: 'Mood Adem +', duration: 40 },
    desc: 'Minuman sachet blender manis dingin favorit tongkrongan sore Warkop STK.',
    color: '#a21caf',
    accent: '#fae8ff',
    tag: 'Sachet Hits',
  },
  {
    id: 'extrajoss_susu',
    name: 'Extra Joss Susu (Jossu)',
    category: 'Minuman',
    price: 6000,
    hunger: 4,
    energy: 46,
    mood: 24,
    buff: { type: 'speed', label: 'Stamina Begadang +30%', duration: 55 },
    desc: 'Minuman energi sachet legendaris dicampur susu kental manis & es batu!',
    color: '#ca8a04',
    accent: '#fef08a',
    tag: 'Obat Begadang',
  },
  {
    id: 'nutrisari_jeruk',
    name: 'Nutrisari Jeruk Peras Es',
    category: 'Minuman',
    price: 4000,
    hunger: 3,
    energy: 24,
    mood: 20,
    buff: null,
    desc: 'Minuman sachet rasa jeruk peras segar penghilang dahaga siang bolong Surabaya.',
    color: '#ea580c',
    accent: '#ffedd5',
    tag: 'Segar Hemat',
  },
  {
    id: 'kapal_api_mix',
    name: 'Kopi Kapal Api Mix Panas',
    category: 'Minuman',
    price: 4000,
    hunger: 2,
    energy: 34,
    mood: 18,
    buff: null,
    desc: 'Kopi hitam sachet gula pas seduhan air mendidih — sederhana tapi mantap!',
    color: '#18181b',
    accent: '#fde68a',
    tag: 'Klasik Warkop',
  },
  // === MENU KHUSUS BAKUL MIE AYAM & PENYETAN (WARKOP STK CABANG KENJERAN) ===
  {
    id: 'mie_ayam_ori',
    name: 'Mie Ayam Pangsit Cak Slamet',
    category: 'Makanan Berat',
    price: 12000,
    hunger: 48,
    energy: 24,
    mood: 28,
    buff: { type: 'warmth', label: 'Kenyang Mie Ayam', duration: 60 },
    desc: 'Mie kuning kenyal dengan topping ayam kecap gurih, pangsit renyah, sawi & kuah kaldu hangat khas Kenjeran.',
    color: '#eab308',
    accent: '#fef9c3',
    tag: 'Bakul Mie Ayam',
  },
  {
    id: 'mie_ayam_bakso',
    name: 'Mie Ayam Bakso Jumbo',
    category: 'Makanan Berat',
    price: 16000,
    hunger: 58,
    energy: 28,
    mood: 32,
    buff: { type: 'speed', label: 'Tenaga Bakso +20%', duration: 60 },
    desc: 'Porsi puas Mie Ayam Cak Slamet lengkap dengan bakso daging sapi jumbo & ceker empuk!',
    color: '#ca8a04',
    accent: '#fef08a',
    tag: 'Best Seller Kenjeran',
  },
  {
    id: 'ayam_penyet',
    name: 'Ayam Goreng Penyet Sambal Bawang',
    category: 'Makanan Berat',
    price: 16000,
    hunger: 56,
    energy: 28,
    mood: 34,
    buff: { type: 'mood', label: 'Pedas Nampol +', duration: 65 },
    desc: 'Ayam goreng gurih dipenyet langsung di cobek sambal bawang pedas, lengkap nasi hangat, tahu, tempe & lalapan!',
    color: '#b91c1c',
    accent: '#fee2e2',
    tag: 'Penyetan Kenjeran',
  },
  {
    id: 'lele_penyet',
    name: 'Lele Penyet Lalapan Mbak Yuni',
    category: 'Makanan Berat',
    price: 13000,
    hunger: 50,
    energy: 24,
    mood: 28,
    buff: null,
    desc: 'Lele goreng garing kriuk dengan sambal terasi tomat segar & lalapan kemangi timun.',
    color: '#dc2626',
    accent: '#ffedd5',
    tag: 'Penyetan Hemat',
  },
  {
    id: 'tempe_penyet',
    name: 'Tempe & Tahu Penyet Pedas',
    category: 'Camilan',
    price: 10000,
    hunger: 34,
    energy: 18,
    mood: 24,
    buff: null,
    desc: 'Tempe & tahu goreng hangat dipenyet sambal cobek ekstra pedas — cocok buat lauk ngopi rame-rame!',
    color: '#ea580c',
    accent: '#fed7aa',
    tag: 'Lauk Nongkrong',
  },
];

export function getMenuItem(id) {
  return WARUNG_MENU.find((m) => m.id === id);
}

export function formatRupiah(amount) {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

export function getFoodIconSvg(id) {
  switch (id) {
    case 'indomie_stk':
    case 'mie_nyemek':
    case 'mie_ayam_ori':
    case 'mie_ayam_bakso':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M7 12c1-2.5 3-2.5 4 0s3 2.5 4 0"/><path d="M15 5l4-2M14 8l6-3"/><path d="M9 20h6"/></svg>`;
    case 'tahu_kocek':
    case 'roti_bakar':
    case 'ayam_penyet':
    case 'lele_penyet':
    case 'tempe_penyet':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="8" height="8" rx="2"/><rect x="11" y="7" width="9" height="9" rx="2.5"/><path d="M7 13h2M14 11h3"/></svg>`;
    case 'kopi_hitam_stk':
    case 'kopi_aren':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h11v7a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8Z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M8 4.5c.6-.8.6-1.5 0-2.2M12 4.5c.6-.8.6-1.5 0-2.2"/></svg>`;
    case 'es_teh_jumbo':
    case 'es_milo':
    case 'goodday_capp':
    case 'goodday_freeze':
    case 'pop_ice':
    case 'extrajoss_susu':
    case 'nutrisari_jeruk':
    case 'kapal_api_mix':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6h12l-1.5 14a1.5 1.5 0 0 1-1.5 1.3H9a1.5 1.5 0 0 1-1.5-1.3L6 6Z"/><path d="M13 6 15 2h3"/><rect x="9" y="10" width="3" height="3" rx="0.5"/><rect x="12.5" y="13.5" width="3" height="3" rx="0.5"/></svg>`;
    default:
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M9 5c0-1 1-1.5 1-2.5M13 5c0-1 1-1.5 1-2.5"/></svg>`;
  }
}
