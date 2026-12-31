// 76x76 Expanded Isometric Open World: Warkop STK, Grand City, 3 SPBU, Markas PSHT & HUGE Pantai Selatan

export const WORLD_SIZE = 76;

export const TILE = {
  GRASS: 'grass',
  GRASS_DARK: 'grass_dark',
  ROAD: 'road',
  ROAD_LINE: 'road_line',
  ZEBRA: 'zebra',
  SIDEWALK: 'sidewalk',
  PAVING: 'paving',
  PATIO: 'patio',
  LESEHAN: 'lesehan',
  WATER: 'water',
  COURT: 'court',
  DIRT: 'dirt',
  PSHT_FLOOR: 'psht_floor',
  SPBU_FLOOR: 'spbu_floor',
  SAND: 'sand',
  OCEAN: 'ocean',
  PADEL: 'padel',
  FUTSAL: 'futsal',
};

export const ZONES = [
  { id: 'katedral_hky', name: 'Gereja Katedral HKY Surabaya', subtitle: 'Hati Kudus Yesus · Jl. Polisi Istimewa', x1: 61.5, y1: 45.5, x2: 71.5, y2: 55.5, color: '#eab308' },
  { id: 'tugu_pahlawan', name: 'Tugu Pahlawan Surabaya', subtitle: 'Monumen Ikonik & Taman Sejarah', x1: 61.5, y1: 9.5, x2: 71.0, y2: 19.0, color: '#ef4444' },
  { id: 'warung_stk_kenjeran', name: 'Warkop STK Cabang Kenjeran', subtitle: 'Jl. Kenjeran No. 329 Surabaya · Kopi, Mie Ayam, Penyetan & Playbox', x1: 35.5, y1: 41.0, x2: 47.0, y2: 53.0, color: '#facc15' },
  { id: 'gofood_hq', name: 'Basecamp Ojol / GoFood STK', subtitle: 'Antar Orderan Makanan & Dapat Uang!', x1: 60.5, y1: 37.5, x2: 69.0, y2: 46.5, color: '#16a34a' },
  { id: 'billiard_stk', name: 'Billiard Hall STK', subtitle: 'Meja Biliar 8-Ball · Seru Bareng Teman!', x1: 36.5, y1: 12.0, x2: 45.0, y2: 19.0, color: '#0f766e' },
  { id: 'futsal_stk', name: 'Arena Futsal STK', subtitle: 'Lapangan Rumput Sintetis · Match 5 vs 5!', x1: 4.5, y1: 42.0, x2: 13.5, y2: 52.5, color: '#22c55e' },
  { id: 'padel_club', name: 'Padel Club STK', subtitle: 'Lapangan Kaca Padel · POV Game Tennis!', x1: 49.5, y1: 24.0, x2: 59.0, y2: 36.5, color: '#0ea5e9' },
  { id: 'pantai', name: 'Pantai Selatan & Laut', subtitle: 'Pasir Luas, Dermaga, Surfing, Banana Boat & Voli!', x1: 0, y1: 56.5, x2: 76, y2: 76, color: '#0ea5e9' },
  { id: 'warung_stk', name: 'Warkop STK', subtitle: 'Sedulur Tunggal Kopi · 24 Jam & Playbox', x1: 12.5, y1: 11.5, x2: 23.2, y2: 19.2, color: '#facc15' },
  { id: 'spbu_pertamina', name: 'SPBU Pertamina Ngagel', subtitle: '54.601.100 · Jl. Raya Ngagel (Pertalite/Pertamax)', x1: 13.5, y1: 42.0, x2: 25.5, y2: 52.0, color: '#dc2626' },
  { id: 'spbu_shell', name: 'SPBU Shell Diponegoro', subtitle: 'Jl. Diponegoro · Shell Super / V-Power', x1: 4.5, y1: 25.0, x2: 13.0, y2: 34.5, color: '#facc15' },
  { id: 'spbu_bp', name: 'SPBU BP-AKR Gubeng Raya', subtitle: 'Jl. Raya Gubeng · BP 92 / BP Ultimate', x1: 49.0, y1: 11.0, x2: 60.0, y2: 20.0, color: '#16a34a' },
  { id: 'grand_city', name: 'Grand City Mall Surabaya', subtitle: 'Mall Besar · Bioskop XXI, Food Loft, Ice Skating & Arcade', x1: 15.0, y1: 24.0, x2: 32.0, y2: 37.0, color: '#38bdf8' },
  { id: 'markas_psht', name: 'Markas / Padepokan PSHT', subtitle: 'Persaudaraan Setia Hati Terate · Arena Fight!', x1: 35.5, y1: 25, x2: 47.5, y2: 36.5, color: '#f8fafc' },
  { id: 'bengkel', name: 'Bengkel Mas Agus', subtitle: 'Tambal Ban & Servis Cepat', x1: 3.5, y1: 12.5, x2: 11.5, y2: 19.2, color: '#3b82f6' },
  { id: 'pos_ronda', name: 'Pos Ronda RT 04', subtitle: 'Keamanan & Info Warga', x1: 12, y1: 1.5, x2: 19.0, y2: 7.5, color: '#eab308' },
  { id: 'mushola', name: 'Masjid Nasional Al-Akbar Surabaya', subtitle: 'Kubah Biru & Menara 99 Meter · Pagesangan', x1: 50.0, y1: 0.5, x2: 64.0, y2: 10.5, color: '#0d9488' },
  { id: 'taman', name: 'Taman Gang & Kolam Koi', subtitle: 'Santai Sore & Akustikan', x1: 23.5, y1: 11.8, x2: 32.5, y2: 19.2, color: '#22c55e' },
  { id: 'parkir_timur', name: 'Bundaran & Parkir Timur', subtitle: 'Koridor Jl. Raya Gubeng', x1: 36, y1: 11, x2: 47, y2: 19.5, color: '#38bdf8' },
  { id: 'jalan', name: 'Jalan Kenangan / Raya Ngagel', subtitle: 'Jalur Utama Surabaya — Motoran & Mobilan', x1: 0, y1: 19, x2: 64, y2: 24, color: '#64748b' },
  { id: 'gang_warga', name: 'Boulevard Surabaya STK', subtitle: 'Open World 76×76 · Kota, Mall, SPBU & Pantai!', x1: 0, y1: 0, x2: 76, y2: 76, color: '#84cc16' },
];

export function getZoneAt(x, y) {
  for (const z of ZONES) {
    if (x >= z.x1 && x <= z.x2 && y >= z.y1 && y <= z.y2) return z;
  }
  return ZONES[ZONES.length - 1];
}

export function buildWorldData() {
  const tiles = [];
  for (let y = 0; y < WORLD_SIZE; y++) {
    const row = [];
    for (let x = 0; x < WORLD_SIZE; x++) {
      let t = (x + y) % 2 === 0 ? TILE.GRASS : TILE.GRASS_DARK;

      // === WIDE 64x64 ROAD NETWORK ===
      // 1. Main East-West Avenue (Jl. Kenangan -> Jl. Raya Gubeng -> BP-AKR)
      if (y === 20 || y === 22) t = TILE.ROAD;
      if (y === 21) t = x % 2 === 0 ? TILE.ROAD_LINE : TILE.ROAD;
      if (y >= 20 && y <= 22 && x >= 16 && x <= 18) t = TILE.ZEBRA;

      // 2. South Ring Boulevard (Jl. Raya Ngagel — Pertamina)
      if (x >= 2 && x <= 60) {
        if (y === 38 || y === 40) t = TILE.ROAD;
        if (y === 39) t = x % 2 === 0 ? TILE.ROAD_LINE : TILE.ROAD;
      }

      // 3. Outer Far-South Ring Road (y = 54..56)
      if (x >= 2 && x <= 60) {
        if (y === 54 || y === 56) t = TILE.ROAD;
        if (y === 55) t = x % 2 === 0 ? TILE.ROAD_LINE : TILE.ROAD;
      }

      // 4. West Avenue (Jl. Diponegoro — Shell)
      if (y >= 6 && y <= 56 && x >= 2 && x <= 4) {
        t = x === 3 ? (y % 2 === 0 ? TILE.ROAD_LINE : TILE.ROAD) : TILE.ROAD;
      }

      // 5. East Avenue (Koridor Markas PSHT)
      if (y >= 6 && y <= 56 && x >= 33 && x <= 35) {
        t = x === 34 ? (y % 2 === 0 ? TILE.ROAD_LINE : TILE.ROAD) : TILE.ROAD;
      }

      // 6. Far East Avenue (Jl. Raya Gubeng / MERR -> BP-AKR)
      if (y >= 6 && y <= 56 && x >= 47 && x <= 49) {
        t = x === 48 ? (y % 2 === 0 ? TILE.ROAD_LINE : TILE.ROAD) : TILE.ROAD;
      }

      // 7. Outer East Loop (x = 59..61)
      if (y >= 20 && y <= 56 && x >= 59 && x <= 61) {
        t = x === 60 ? (y % 2 === 0 ? TILE.ROAD_LINE : TILE.ROAD) : TILE.ROAD;
      }

      // Clean asphalt at all road intersections (no stray dashed lines crossing junctions)
      const inEwRoad =
        (y >= 20 && y <= 22) ||
        (x >= 2 && x <= 60 && ((y >= 38 && y <= 40) || (y >= 54 && y <= 56)));
      const inNsRoad =
        (y >= 6 && y <= 56 && ((x >= 2 && x <= 4) || (x >= 33 && x <= 35) || (x >= 47 && x <= 49))) ||
        (y >= 20 && y <= 56 && x >= 59 && x <= 61);
      if (inEwRoad && inNsRoad) {
        t = TILE.ROAD;
      }

      // Sidewalks along main avenue (do NOT cut across N-S roads!)
      if ((y === 19 || y === 23) && t !== TILE.ROAD && t !== TILE.ROAD_LINE && t !== TILE.ZEBRA) t = TILE.SIDEWALK;

      // North gang paving extending up to relocated Pos Ronda
      if ((x === 12 || x === 13) && y >= 6 && y <= 18) t = TILE.PAVING;
      if ((x === 14 || x === 15) && y >= 6 && y <= 10) t = TILE.PAVING;
      if ((y === 10 || y === 11) && x >= 10 && x <= 23) t = TILE.PAVING;
      if ((y === 16 || y === 17) && x >= 22 && x <= 25) t = TILE.PAVING;
      if (
        (x >= 25 && x <= 30 && (y === 13 || y === 17)) ||
        (y >= 13 && y <= 17 && (x === 25 || x === 30))
      ) {
        t = TILE.PAVING;
      }

      // Koi pond in Taman
      if (x >= 26 && x <= 29 && y >= 14 && y <= 16) t = TILE.WATER;

      // Warkop STK Sidosermo full paving parking lot (no outdoor seating, matching STK Kenjeran!)
      if (x >= 13 && x <= 22 && y >= 12 && y <= 18) t = TILE.PAVING;

      // Bengkel concrete pad
      if (x >= 5 && x <= 10 && y >= 15 && y <= 18) t = TILE.DIRT;

      // Masjid Nasional Al-Akbar Surabaya grand plaza (far east-north, clear of STK & Tugu!)
      if (x >= 51 && x <= 62 && y >= 1 && y <= 9) t = TILE.PATIO;
      // Pos Ronda courtyard (shifted up-right away from Warung STK!)
      if (x >= 14 && x <= 17 && y >= 3 && y <= 6) t = TILE.PATIO;

      // === GRAND CITY MALL SURABAYA PLAZA (relocated to former Court + Taman Bungkul: x=16..31, y=25..36) ===
      if (x >= 16 && x <= 31 && y >= 25 && y <= 36) t = TILE.PATIO;

      // East Parking & Gathering Plaza
      if (x >= 37 && x <= 45 && y >= 13 && y <= 18) t = TILE.PAVING;

      // Markas / Padepokan PSHT Courtyard
      if (x >= 36 && x <= 45 && y >= 26 && y <= 35) t = TILE.PSHT_FLOOR;
      if (x >= 36 && x <= 37 && y >= 31 && y <= 33) t = TILE.PATIO;

      // === 3 SPBU CONCRETE APRONS ===
      // 1. SPBU Pertamina Ngagel (Jl. Raya Ngagel: x=14..24, y=42..51)
      if (x >= 14 && x <= 24 && y >= 42 && y <= 51) t = TILE.SPBU_FLOOR;
      if ((x === 16 || x === 17 || x === 21 || x === 22) && y === 41) t = TILE.SPBU_FLOOR;

      // 2. SPBU Shell Diponegoro (Jl. Diponegoro: x=5..12, y=25..34)
      if (x >= 5 && x <= 12 && y >= 25 && y <= 34) t = TILE.SPBU_FLOOR;
      if (x === 5 && (y === 27 || y === 31)) t = TILE.SPBU_FLOOR;

      // 3. SPBU BP-AKR Gubeng Raya (Jl. Raya Gubeng: x=50..58, y=11..19)
      if (x >= 50 && x <= 58 && y >= 11 && y <= 19) t = TILE.SPBU_FLOOR;

      // === WARKOP STK CABANG KENJERAN (Jl. Kenjeran No. 329 — former Grand City plot: x=36..46, y=42..52) ===
      if (x >= 36 && x <= 46 && y >= 42 && y <= 52) t = TILE.PAVING;

      // === PADEL CLUB STK: Blue Glass-Walled Court (x=51..57, y=25..34) ===
      if (x >= 50 && x <= 58 && y >= 24 && y <= 35) t = TILE.PATIO;
      if (x >= 51 && x <= 57 && y >= 25 && y <= 33) t = TILE.PADEL;

      // === ARENA FUTSAL STK: Synthetic Green 5v5 Court (x=6..12, y=43..51) ===
      if (x >= 5 && x <= 13 && y >= 42 && y <= 52) t = TILE.PATIO;
      if (x >= 6 && x <= 12 && y >= 43 && y <= 51) t = TILE.FUTSAL;

      // === TUGU PAHLAWAN SURABAYA (x=62..70, y=10..18, center 66.5, 14.5 — strictly off all roads!) ===
      if (x >= 62 && x <= 70 && y >= 10 && y <= 18) t = TILE.PATIO;

      // === BASECAMP OJOL / GOFOOD STK (x=62..69, y=39..45 — clear of East Loop!) ===
      if (x >= 62 && x <= 69 && y >= 39 && y <= 45) t = TILE.PAVING;

      // === GEREJA KATEDRAL HKY SURABAYA (x=62..70, y=46..54 — hits=0 clean plot!) ===
      if (x >= 62 && x <= 70 && y >= 46 && y <= 54) t = TILE.PATIO;

      // === PANTAI SELATAN & LAUT SAMUDRA (HUGE beach & deep ocean!) ===
      if (y >= 57 && y <= 62) t = TILE.SAND;
      if (y >= 63) t = TILE.OCEAN;
      // Wooden ocean pier extending deep into the sea (x = 40..42, y = 61..69)
      if (x >= 40 && x <= 42 && y >= 61 && y <= 69) t = TILE.PATIO;
      // Sandy beach volleyball court markings zone (x = 20..26, y = 58..61)
      if (x >= 20 && x <= 26 && y >= 58 && y <= 61) t = TILE.SAND;

      row.push(t);
    }
    tiles.push(row);
  }

  // Buildings
  const buildings = [
    {
      id: 'warung_stk_main',
      type: 'warung_stk',
      name: 'WARUNG STK',
      address: 'Jl. Sidosermo Airdas No. A 27 Surabaya • 24 JAM',
      x: 13.8,
      y: 12.2,
      w: 8.6,
      h: 3.1,
      zHeight: 76,
      wallColor: '#facc15',
      sideColor: '#eab308',
      roofColor: '#94a3b8',
      roofLight: '#cbd5e1',
      collidable: true,
    },
    {
      id: 'katedral_hky_bldg',
      type: 'katedral_hky',
      name: 'Katedral HKY',
      x: 64.0,
      y: 47.0,
      w: 5.0,
      h: 4.5,
      zHeight: 68,
      wallColor: '#f8fafc',
      sideColor: '#e2e8f0',
      roofDark: '#b45309',
      roofLight: '#ea580c',
    },
    {
      id: 'grand_city_mall',
      type: 'grand_city',
      name: 'GRAND CITY MALL',
      x: 19.0,
      y: 26.2,
      w: 9.2,
      h: 4.8,
      zHeight: 102,
      wallColor: '#e2e8f0',
      sideColor: '#cbd5e1',
      roofColor: '#0284c7',
      roofLight: '#38bdf8',
      collidable: true,
    },
    {
      id: 'warung_stk_kenjeran',
      type: 'warung_stk_kenjeran',
      name: 'WARKOP STK KENJERAN',
      x: 36.4,
      y: 42.4,
      w: 9.8,
      h: 4.4,
      zHeight: 74,
      wallColor: '#facc15',
      sideColor: '#eab308',
      roofColor: '#94a3b8',
      roofLight: '#cbd5e1',
      collidable: true,
    },
    {
      id: 'markas_psht_main',
      type: 'psht_hq',
      name: 'PADEPOKAN PSHT',
      x: 37.2,
      y: 26.2,
      w: 6.6,
      h: 3.1,
      zHeight: 82,
      wallColor: '#18181b',
      sideColor: '#09090b',
      roofColor: '#27272a',
      roofLight: '#3f3f46',
      collidable: true,
    },
    // === 3 ICONIC SURABAYA GAS STATIONS ===
    {
      id: 'spbu_pertamina',
      type: 'gas_station',
      brand: 'pertamina',
      name: 'PERTAMINA NGAGEL',
      sub: '54.601.100 • PASTI PAS',
      x: 15.2,
      y: 43.2,
      w: 7.8,
      h: 3.4,
      zHeight: 68,
      primary: '#dc2626',
      secondary: '#0284c7',
      accent: '#f8fafc',
      collidable: false, // Walk/drive under the canopy!
    },
    {
      id: 'spbu_shell',
      type: 'gas_station',
      brand: 'shell',
      name: 'SHELL DIPONEGORO',
      sub: 'V-POWER • SHELL SELECT',
      x: 5.5,
      y: 26.0,
      w: 6.8,
      h: 3.4,
      zHeight: 68,
      primary: '#facc15',
      secondary: '#dc2626',
      accent: '#fefce8',
      collidable: false, // Walk/drive under the canopy!
    },
    {
      id: 'spbu_bp',
      type: 'gas_station',
      brand: 'bp',
      name: 'BP-AKR GUBENG RAYA',
      sub: 'BP 92 • BP ULTIMATE',
      x: 50.8,
      y: 12.2,
      w: 7.0,
      h: 3.4,
      zHeight: 68,
      primary: '#16a34a',
      secondary: '#facc15',
      accent: '#f0fdf4',
      collidable: false, // Walk/drive under the canopy!
    },
    {
      id: 'bengkel_agus',
      type: 'bengkel',
      name: 'BENGKEL AGUS',
      x: 5.2,
      y: 13.5,
      w: 4.6,
      h: 2.5,
      zHeight: 62,
      wallColor: '#dbeafe',
      sideColor: '#bfdbfe',
      roofColor: '#1d4ed8',
      roofLight: '#2563eb',
      collidable: true,
    },
    {
      id: 'pos_ronda',
      type: 'pos_ronda',
      name: 'POS RONDA RT 04',
      x: 14.6,
      y: 3.4,
      w: 2.4,
      h: 2.2,
      zHeight: 54,
      wallColor: '#92400e',
      sideColor: '#78350f',
      roofColor: '#b45309',
      roofLight: '#d97706',
      collidable: true,
    },
    {
      id: 'mushola',
      type: 'mushola',
      name: 'MASJID NASIONAL AL-AKBAR SURABAYA',
      x: 52.5,
      y: 1.5,
      w: 8.6,
      h: 4.8,
      zHeight: 54,
      wallColor: '#fef9e7',
      sideColor: '#e5dcc5',
      roofColor: '#0284c7',
      roofLight: '#0d9488',
      collidable: true,
    },
    {
      id: 'rumah_pak_rt',
      type: 'house',
      name: 'Rumah Pak RT',
      x: 6.0,
      y: 6.5,
      w: 3.8,
      h: 3.0,
      zHeight: 62,
      wallColor: '#fef3c7',
      sideColor: '#fde68a',
      roofColor: '#b91c1c',
      roofLight: '#dc2626',
      trimColor: '#15803d',
      collidable: true,
    },
    {
      id: 'rumah_bu_dewi',
      type: 'house',
      name: 'Rumah Bu Dewi',
      x: 26.0,
      y: 6.5,
      w: 3.8,
      h: 3.0,
      zHeight: 60,
      wallColor: '#ffedd5',
      sideColor: '#fed7aa',
      roofColor: '#9a3412',
      roofLight: '#c2410c',
      trimColor: '#0f766e',
      collidable: true,
    },
    {
      id: 'rumah_timur',
      type: 'house',
      name: 'Rumah Timur',
      x: 38.5,
      y: 7.0,
      w: 4.2,
      h: 3.0,
      zHeight: 64,
      wallColor: '#fef9c3',
      sideColor: '#fef08a',
      roofColor: '#b45309',
      roofLight: '#d97706',
      trimColor: '#18181b',
      collidable: true,
    },
    {
      id: 'rumah_selatan_2',
      type: 'house',
      name: 'Rumah Ngagel',
      x: 27.5,
      y: 44.0,
      w: 4.2,
      h: 3.0,
      zHeight: 62,
      wallColor: '#e0f2fe',
      sideColor: '#bae6fd',
      roofColor: '#0369a1',
      roofLight: '#0284c7',
      trimColor: '#0f172a',
      collidable: true,
    },
    {
      id: 'rumah_tenggara',
      type: 'house',
      name: 'Rumah Gubeng',
      x: 64.0,
      y: 28.0,
      w: 4.4,
      h: 3.0,
      zHeight: 64,
      wallColor: '#fce7f3',
      sideColor: '#fbcfe8',
      roofColor: '#9d174d',
      roofLight: '#be185d',
      trimColor: '#1e293b',
      collidable: true,
    },
    {
      id: 'rumah_tenggara_2',
      type: 'house',
      name: 'Rumah Rungkut',
      x: 51.8,
      y: 44.0,
      w: 4.4,
      h: 3.0,
      zHeight: 62,
      wallColor: '#ecfdf5',
      sideColor: '#d1fae5',
      roofColor: '#065f46',
      roofLight: '#047857',
      trimColor: '#18181b',
      collidable: true,
    },
  ];

  // Drivable Vehicles (with live Fuel 0..100!)
  const vehicles = [
    {
      id: 'motor_stk_red',
      kind: 'motor',
      name: 'Motor Vario Merah',
      x: 16.0,
      y: 20.15,
      color: '#dc2626',
      accent: '#facc15',
      fuel: 86,
      maxSpeed: 10.2,
      facing: { x: 1, y: 0 },
    },
    {
      id: 'motor_stk_yellow',
      kind: 'motor',
      name: 'Motor NMAX Kuning STK',
      x: 22.8,
      y: 20.15,
      color: '#facc15',
      accent: '#18181b',
      fuel: 92,
      maxSpeed: 11.0,
      facing: { x: 1, y: 0 },
    },
    {
      id: 'car_white',
      kind: 'car',
      name: 'Mobil Sedan Putih',
      x: 10.8,
      y: 22.2,
      color: '#f8fafc',
      accent: '#334155',
      fuel: 78,
      maxSpeed: 13.0,
      facing: { x: 1, y: 0 },
    },
    {
      id: 'car_black_psht',
      kind: 'car',
      name: 'Mobil SUV Hitam PSHT',
      x: 34.0,
      y: 34.2,
      color: '#18181b',
      accent: '#facc15',
      fuel: 70,
      maxSpeed: 13.4,
      facing: { x: 0, y: -1 },
    },
  ];

  // Props & Interactive Objects
  const props = [
    // Warkop STK Counter, Barista Spot & Interior Door (cleanly spaced in front of building!)
    { id: 'stk_counter', type: 'etalase', x: 15.5, y: 16.3, radius: 0.45, collidable: false, interactable: true, label: 'Pesan di Warkop STK', action: 'open_menu' },
    { id: 'door_warung_stk', type: 'door_mat', x: 19.6, y: 16.35, radius: 0.4, collidable: false, interactable: true, label: 'Masuk Warkop STK (Rame & Playbox)', action: 'enter_interior', targetInterior: 'warung_stk', color: '#22c55e' },

    // Doorway Portals (clear of all building facades)
    { id: 'door_mushola', type: 'door_mat', x: 56.8, y: 7.4, radius: 0.45, collidable: false, interactable: true, label: 'Masuk Masjid Nasional Al-Akbar', action: 'enter_interior', targetInterior: 'mushola', color: '#22c55e' },
    { id: 'door_bengkel', type: 'door_mat', x: 7.4, y: 16.85, radius: 0.4, collidable: false, interactable: true, label: 'Masuk Bengkel Mas Agus', action: 'enter_interior', targetInterior: 'bengkel', color: '#22c55e' },
    { id: 'door_pos_ronda', type: 'door_mat', x: 15.8, y: 6.35, radius: 0.4, collidable: false, interactable: true, label: 'Masuk Pos Ronda RT 04', action: 'enter_interior', targetInterior: 'pos_ronda', color: '#22c55e' },

    // Markas PSHT Fight Trigger
    { id: 'psht_arena_mat', type: 'psht_arena_spot', x: 40.5, y: 31.8, radius: 0.45, collidable: false, interactable: true, label: 'Latih Tanding / Fight PSHT!', action: 'start_psht_fight' },

    // === NEW SURABAYA LANDMARKS & MINI-GAME SPOTS ===
    { id: 'door_katedral', type: 'door_mat', x: 66.5, y: 52.6, radius: 0.45, collidable: false, interactable: true, label: 'Masuk Gereja Katedral HKY', action: 'enter_interior', targetInterior: 'katedral_hky', color: '#facc15' },
    { id: 'tugu_pahlawan_monument', type: 'tugu_pahlawan', x: 66.5, y: 14.5, radius: 1.35, collidable: true, interactable: true, label: 'Foto di Tugu Pahlawan (+Rp 10.000)', action: 'visit_tugu' },
    { id: 'gofood_station', type: 'gofood_spot', x: 64.0, y: 41.5, radius: 0.5, collidable: false, interactable: true, label: 'Mulai Orderan GoFood STK! (+Rp 28.000)', action: 'start_gofood' },
    { id: 'billiard_table_spot', type: 'billiard_iso', x: 40.8, y: 15.6, radius: 0.55, collidable: true, interactable: true, label: 'Main Biliar 8-Ball! (+Rp 25.000)', action: 'start_billiard' },
    { id: 'drag_race_spot', type: 'race_spot', x: 22.0, y: 55.0, radius: 0.45, collidable: false, interactable: true, label: '🏁 Drag Race Boulevard! (+Rp 30.000)', action: 'start_race' },

    // === ARENA FUTSAL STK 5v5 INTERACTIVE SPOT ===
    { id: 'futsal_match_spot', type: 'futsal_court_spot', x: 9.0, y: 47.0, radius: 0.4, collidable: false, interactable: true, label: 'Main Futsal 5v5! (60d · +Rp 35rb)', action: 'start_futsal' },
    { id: 'lamp_futsal_1', type: 'streetlamp', x: 5.5, y: 43.0, radius: 0.22, collidable: true, light: { radius: 240, color: '#86efac' } },
    { id: 'lamp_futsal_2', type: 'streetlamp', x: 12.6, y: 51.4, radius: 0.22, collidable: true, light: { radius: 240, color: '#86efac' } },

    // === PADEL CLUB STK INTERACTIVE SPOT ===
    { id: 'padel_match_spot', type: 'padel_court_spot', x: 54.0, y: 29.5, radius: 0.4, collidable: false, interactable: true, label: 'Main Padel! (POV Game Tennis)', action: 'start_padel_menu' },
    { id: 'padel_net_iso', type: 'badminton_net', x: 54.0, y: 29.5, radius: 0.3, collidable: false },
    { id: 'lamp_padel_1', type: 'streetlamp', x: 50.6, y: 25.0, radius: 0.22, collidable: true, light: { radius: 240, color: '#7dd3fc' } },
    { id: 'lamp_padel_2', type: 'streetlamp', x: 57.6, y: 33.4, radius: 0.22, collidable: true, light: { radius: 240, color: '#7dd3fc' } },

    // === GRAND CITY MALL ENTRANCE PORTAL (relocated to x=23.6, y=32.0) ===
    { id: 'door_grand_city', type: 'door_mat', x: 23.6, y: 32.0, radius: 0.45, collidable: false, interactable: true, label: 'Masuk Grand City Mall (XXI, Belanja, Skating)', action: 'enter_interior', targetInterior: 'grand_city', color: '#22c55e' },

    // === WARKOP STK CABANG KENJERAN (Jl. Kenjeran No. 329 Surabaya) ===
    { id: 'door_warung_stk_kenjeran', type: 'door_mat', x: 40.6, y: 47.85, radius: 0.45, collidable: false, interactable: true, label: 'Masuk Warkop STK Kenjeran (Mie Ayam, Penyetan & Playbox)', action: 'enter_interior', targetInterior: 'warung_stk_kenjeran', color: '#22c55e' },
    { id: 'stk_kenjeran_counter', type: 'etalase', x: 45.0, y: 47.85, radius: 0.45, collidable: false, interactable: true, label: 'Pesan Menu Warkop STK Kenjeran', action: 'open_menu' },
    // STK Kenjeran outdoor motorcycle parking lot (no outdoor tables, matching STK Sidosermo!)
    { id: 'scooter_kenj_1', type: 'scooter', x: 37.3, y: 49.4, color: '#18181b', facing: 1, radius: 0.4, collidable: true },
    { id: 'scooter_kenj_2', type: 'scooter', x: 38.5, y: 49.4, color: '#dc2626', facing: 1, radius: 0.4, collidable: true },
    { id: 'scooter_kenj_3', type: 'scooter', x: 39.7, y: 49.4, color: '#0284c7', facing: 1, radius: 0.4, collidable: true },
    { id: 'scooter_kenj_4', type: 'scooter', x: 42.4, y: 49.4, color: '#16a34a', facing: -1, radius: 0.4, collidable: true },
    { id: 'scooter_kenj_5', type: 'scooter', x: 43.6, y: 49.4, color: '#facc15', facing: -1, radius: 0.4, collidable: true },
    { id: 'scooter_kenj_6', type: 'scooter', x: 44.8, y: 49.4, color: '#334155', facing: -1, radius: 0.4, collidable: true },
    { id: 'lamp_kenjeran_1', type: 'streetlamp', x: 36.4, y: 51.6, radius: 0.22, collidable: true, light: { radius: 260, color: '#fde047' } },
    { id: 'lamp_kenjeran_2', type: 'streetlamp', x: 45.6, y: 51.6, radius: 0.22, collidable: true, light: { radius: 260, color: '#fde047' } },

    // === 3 INTERACTIVE FUEL PUMP STATIONS ===
    { id: 'pump_pertamina', type: 'fuel_pump', brand: 'pertamina', color: '#dc2626', x: 19.1, y: 45.2, radius: 0.4, collidable: false, interactable: true, label: 'Isi Bensin Pertamina Ngagel', action: 'refuel', fuelName: 'Pertamax (Pertamina)', price: 15000 },
    { id: 'pump_shell', type: 'fuel_pump', brand: 'shell', color: '#facc15', x: 8.9, y: 27.9, radius: 0.4, collidable: false, interactable: true, label: 'Isi Bensin Shell Diponegoro', action: 'refuel', fuelName: 'Shell V-Power', price: 20000 },
    { id: 'pump_bp', type: 'fuel_pump', brand: 'bp', color: '#16a34a', x: 54.3, y: 14.2, radius: 0.4, collidable: false, interactable: true, label: 'Isi Bensin BP-AKR Gubeng', action: 'refuel', fuelName: 'BP Ultimate', price: 19000 },

    // Warung STK Sidosermo outdoor motorcycle parking lot (clear walkway in front of markers!)
    { id: 'scooter_stk', type: 'scooter', x: 13.8, y: 17.55, color: '#dc2626', facing: 1, radius: 0.4, collidable: true },
    { id: 'scooter_stk_2', type: 'scooter', x: 14.9, y: 17.55, color: '#0284c7', facing: 1, radius: 0.4, collidable: true },
    { id: 'scooter_stk_3', type: 'scooter', x: 16.0, y: 17.55, color: '#18181b', facing: 1, radius: 0.4, collidable: true },
    { id: 'scooter_stk_4', type: 'scooter', x: 17.1, y: 17.55, color: '#16a34a', facing: 1, radius: 0.4, collidable: true },
    { id: 'scooter_stk_5', type: 'scooter', x: 18.2, y: 17.55, color: '#facc15', facing: -1, radius: 0.4, collidable: true },
    { id: 'scooter_stk_6', type: 'scooter', x: 20.9, y: 17.55, color: '#dc2626', facing: -1, radius: 0.4, collidable: true },
    { id: 'scooter_stk_7', type: 'scooter', x: 22.0, y: 17.55, color: '#334155', facing: -1, radius: 0.4, collidable: true },
    { id: 'scooter_stk_8', type: 'scooter', x: 22.2, y: 16.3, color: '#0284c7', facing: -1, radius: 0.4, collidable: true },
    { id: 'galon_stk', type: 'galon', x: 13.6, y: 15.5, radius: 0.3, collidable: true },
    { id: 'trash_stk', type: 'trashbin', x: 22.3, y: 18.2, radius: 0.28, collidable: true },

    // Community Bulletin Board, Kentongan, Pos Ronda Lamp & Bedug
    { id: 'papan_info', type: 'bulletin_board', x: 11.4, y: 18.4, radius: 0.4, collidable: true, interactable: true, label: 'Baca Papan Kampung STK', action: 'bulletin' },
    { id: 'kentongan', type: 'kentongan', x: 17.85, y: 5.75, radius: 0.35, collidable: true, interactable: true, label: 'Pukul Kentongan Ronda', action: 'kentongan' },
    { id: 'lamp_pos_ronda', type: 'streetlamp', x: 14.15, y: 5.95, radius: 0.22, collidable: true, light: { radius: 260, color: '#fde047' } },
    { id: 'bedug', type: 'bedug', x: 52.0, y: 7.8, radius: 0.4, collidable: true, interactable: true, label: 'Lihat Bedug Masjid Al-Akbar', action: 'bedug' },

    // Bengkel props
    { id: 'tires_1', type: 'tires', x: 10.2, y: 16.2, radius: 0.4, collidable: true },
    { id: 'scooter_repair', type: 'scooter', x: 7.4, y: 17.3, color: '#16a34a', facing: 1, radius: 0.45, collidable: true },
    { id: 'compressor', type: 'compressor', x: 5.6, y: 16.8, radius: 0.35, collidable: true },

    // Gerobak Martabak & Taman Benches
    { id: 'gerobak_martabak', type: 'gerobak', x: 30.2, y: 25.4, radius: 0.65, collidable: true, interactable: true, label: 'Intip Gerobak Martabak', action: 'gerobak' },
    { id: 'bench_taman_1', type: 'park_bench', x: 26.5, y: 17.5, radius: 0.38, collidable: true, interactable: true, label: 'Duduk Santai di Taman', action: 'sit', seatOffset: { x: 0, y: 0.72 } },
    { id: 'bench_taman_2', type: 'park_bench', x: 28.5, y: 13.3, radius: 0.38, collidable: true, interactable: true, label: 'Duduk Tepi Kolam Koi', action: 'sit', seatOffset: { x: 0, y: 0.72 } },

    // Streetlamps across 64x64 world
    { id: 'lamp_1', type: 'streetlamp', x: 7.5, y: 19.1, radius: 0.22, collidable: true, light: { radius: 220, color: '#ffb84d' } },
    { id: 'lamp_2', type: 'streetlamp', x: 13.6, y: 19.1, radius: 0.22, collidable: true, light: { radius: 240, color: '#ffb84d' } },
    { id: 'lamp_3', type: 'streetlamp', x: 22.3, y: 19.1, radius: 0.22, collidable: true, light: { radius: 240, color: '#ffb84d' } },
    { id: 'lamp_4', type: 'streetlamp', x: 29.0, y: 19.1, radius: 0.22, collidable: true, light: { radius: 220, color: '#ffb84d' } },
    { id: 'lamp_psht_1', type: 'streetlamp', x: 36.6, y: 30.2, radius: 0.22, collidable: true, light: { radius: 250, color: '#fde047' } },
    { id: 'lamp_psht_2', type: 'streetlamp', x: 44.4, y: 30.2, radius: 0.22, collidable: true, light: { radius: 250, color: '#fde047' } },
    { id: 'lamp_pert', type: 'streetlamp', x: 14.5, y: 42.5, radius: 0.22, collidable: true, light: { radius: 260, color: '#f87171' } },
    { id: 'lamp_shell', type: 'streetlamp', x: 12.2, y: 26.2, radius: 0.22, collidable: true, light: { radius: 260, color: '#fde047' } },
    { id: 'lamp_bp', type: 'streetlamp', x: 50.4, y: 18.8, radius: 0.22, collidable: true, light: { radius: 260, color: '#4ade80' } },

    // === PANTAI SELATAN: 5 Lively Beach Activities & Props ===
    { id: 'surf_spot', type: 'surf_board_spot', x: 31.5, y: 62.2, radius: 0.45, collidable: false, interactable: true, label: 'Surfing di Ombak! (12d · Bonus Rp 15rb)', action: 'start_surfing' },
    { id: 'banana_boat_spot', type: 'banana_boat', x: 47.0, y: 63.4, radius: 0.5, collidable: false, interactable: true, label: 'Naik Banana Boat! (Rp 20.000 · 10d)', action: 'start_banana_boat' },
    { id: 'beach_volley_net', type: 'badminton_net', x: 23.0, y: 59.8, radius: 0.3, collidable: false, interactable: true, label: 'Main Voli Pantai! (10d · +Rp 18.000)', action: 'start_beach_volley' },
    { id: 'pier_fishing_spot', type: 'fishing_spot', x: 41.2, y: 69.2, radius: 0.4, collidable: false, interactable: true, label: 'Mancing di Dermaga! (10d · +Rp 22.000)', action: 'start_fishing' },
    { id: 'coconut_shack', type: 'gerobak', x: 36.2, y: 58.6, radius: 0.65, collidable: true, interactable: true, label: 'Minum Es Kelapa Muda (Rp 8.000 · 6d)', action: 'drink_coconut' },
    { id: 'bonfire_beach', type: 'bonfire', x: 14.5, y: 60.2, radius: 0.45, collidable: true, interactable: true, label: 'Santai Api Unggun Pantai (8d)', action: 'beach_bonfire' },

    // Decorative ocean sailboats & umbrellas lining the wide sandy shore
    { id: 'sailboat_1', type: 'sailboat', x: 22.0, y: 67.5, radius: 0.5, collidable: false },
    { id: 'sailboat_2', type: 'sailboat', x: 54.0, y: 69.0, radius: 0.5, collidable: false },
    { id: 'umbrella_1', type: 'beach_umbrella', color: '#ef4444', x: 16.5, y: 58.4, radius: 0.4, collidable: true },
    { id: 'umbrella_2', type: 'beach_umbrella', color: '#0ea5e9', x: 28.5, y: 58.4, radius: 0.4, collidable: true },
    { id: 'umbrella_3', type: 'beach_umbrella', color: '#facc15', x: 34.0, y: 60.2, radius: 0.4, collidable: true },
    { id: 'umbrella_4', type: 'beach_umbrella', color: '#ec4899', x: 44.5, y: 58.6, radius: 0.4, collidable: true },
    { id: 'umbrella_5', type: 'beach_umbrella', color: '#22c55e', x: 50.5, y: 59.0, radius: 0.4, collidable: true },
    { id: 'umbrella_6', type: 'beach_umbrella', color: '#f97316', x: 55.5, y: 58.6, radius: 0.4, collidable: true },
    { id: 'bench_pantai_1', type: 'park_bench', x: 28.5, y: 59.4, radius: 0.38, collidable: true, interactable: true, label: 'Santai di Kursi Pantai', action: 'sit', seatOffset: { x: 0, y: 0.72 } },
    { id: 'bench_pantai_2', type: 'park_bench', x: 44.5, y: 59.6, radius: 0.38, collidable: true, interactable: true, label: 'Santai Lihat Laut', action: 'sit', seatOffset: { x: 0, y: 0.72 } },

    // Collectible Kupon / Koin
    { id: 'coin_taman', type: 'collectible', x: 30.4, y: 13.6, radius: 0.3, collidable: false, interactable: true, label: 'Ambil Kupon STK', action: 'collect', reward: 12000, trivia: 'Kupon promo Warkop STK!' },
    { id: 'coin_lapangan', type: 'collectible', x: 17.2, y: 34.4, radius: 0.3, collidable: false, interactable: true, label: 'Ambil Koin Terjatuh', action: 'collect', reward: 10000, trivia: 'Koin kembalian ditemukan di plaza Grand City Mall!' },
    { id: 'coin_mushola', type: 'collectible', x: 61.2, y: 6.2, radius: 0.3, collidable: false, interactable: true, label: 'Ambil Voucher Hangat', action: 'collect', reward: 15000, trivia: 'Voucher berkah ditemukan dekat Masjid Nasional Al-Akbar Surabaya!' },
    { id: 'coin_psht', type: 'collectible', x: 44.2, y: 34.4, radius: 0.3, collidable: false, interactable: true, label: 'Ambil Bonus Latihan PSHT', action: 'collect', reward: 20000, trivia: 'Hadiah semangat latihan di Padepokan PSHT!' },
  ];

  // Tropical trees framing the 64x64 Surabaya open world
  const treeCoords = [
    [12.3, 12.4, 'banana'], [24.8, 13.2, 'mango'], [24.5, 11.4, 'banana'], [29.5, 11.8, 'mango'],
    [25.2, 18.2, 'bush'], [29.6, 18.0, 'bush'], [29.4, 24.4, 'banana'],
    [37.2, 24.8, 'mango'], [44.2, 24.8, 'mango'], [45.8, 35.8, 'banana'],
    [11, 58, 'mango'], [24, 58, 'banana'], [39, 58, 'mango'], [54, 58, 'banana'],
    [62, 34, 'banana'],
    [7, 45, 'mango'], [9, 50, 'banana'], [36.2, 47.2, 'banana'], [53, 35, 'banana'],
    [16, 57.6, 'banana'], [22, 57.6, 'banana'], [38, 57.6, 'banana'], [46, 57.6, 'banana'],
    [12, 57.8, 'banana'], [31, 57.6, 'banana'], [52, 57.8, 'banana'], [58, 57.6, 'banana'], [64, 58.0, 'banana'],
  ];

  treeCoords.forEach(([x, y, variant], i) => {
    props.push({
      id: `tree_${i}`,
      type: variant === 'banana' ? 'banana_tree' : variant === 'bush' ? 'bush' : 'mango_tree',
      x,
      y,
      radius: variant === 'bush' ? 0.35 : 0.42,
      collidable: true,
      swayOffset: i * 1.13,
      scale: 0.9 + ((i * 37) % 10) * 0.025,
    });
  });

  // Lighting sources
  const lights = [
    { x: 16.0, y: 15.8, radius: 240, color: '#fde047', intensity: 1.15 },
    { x: 19.2, y: 15.8, radius: 240, color: '#fbbf24', intensity: 1.1 },
    { x: 15.8, y: 4.7, radius: 270, color: '#fde047', intensity: 1.3 },
    { x: 40.5, y: 31.2, radius: 280, color: '#fde047', intensity: 1.15 },
    { x: 19.1, y: 45.0, radius: 300, color: '#fca5a5', intensity: 1.1 },
    { x: 8.9, y: 27.8, radius: 300, color: '#fef08a', intensity: 1.15 },
    { x: 54.3, y: 14.0, radius: 300, color: '#86efac', intensity: 1.1 },
    { x: 23.6, y: 32.0, radius: 340, color: '#7dd3fc', intensity: 1.2 },
    // === BRIGHT NIGHT ILLUMINATION: WARKOP STK CABANG KENJERAN ===
    { x: 40.8, y: 47.2, radius: 320, color: '#fef08a', intensity: 1.3 },
    { x: 44.2, y: 47.2, radius: 280, color: '#fbbf24', intensity: 1.2 },
    // === BRIGHT NIGHT ILLUMINATION: MASJID NASIONAL AL-AKBAR SURABAYA ===
    { x: 56.8, y: 4.5, radius: 420, color: '#2dd4bf', intensity: 1.45 },
    { x: 56.8, y: 7.2, radius: 380, color: '#fef08a', intensity: 1.35 },
    { x: 60.8, y: 3.2, radius: 300, color: '#7dd3fc', intensity: 1.3 },
    // === BRIGHT NIGHT ILLUMINATION: GEREJA KATEDRAL HKY SURABAYA ===
    { x: 66.5, y: 49.5, radius: 380, color: '#fef08a', intensity: 1.4 },
    { x: 66.5, y: 52.5, radius: 340, color: '#fde047', intensity: 1.3 },
    { x: 64.2, y: 48.5, radius: 260, color: '#93c5fd', intensity: 1.15 },
  ];

  for (const p of props) {
    if (p.light) {
      lights.push({ x: p.x, y: p.y, radius: p.light.radius, color: p.light.color, intensity: 0.95 });
    }
  }

  return { tiles, buildings, props, vehicles, lights };
}
