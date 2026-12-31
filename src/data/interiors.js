// 2.5D Isometric Interior Maps for Enterable Buildings in Kampung STK
import { TILE } from './worldData.js';

export const INTERIORS = {
  grand_city: {
    id: 'grand_city',
    name: 'Dalam Grand City Mall Surabaya',
    subtitle: 'Bioskop XXI · Food Loft · Ice Skating · Belanja & Fun World',
    width: 15,
    height: 12,
    wallHeight: 86,
    wallLeft: '#f1f5f9',
    wallRight: '#e2e8f0',
    wallTrim: '#0284c7',
    floorA: '#f8fafc',
    floorB: '#e2e8f0',
    ambientBg: '#0c1726',
    tint: { r: 10, g: 24, b: 48, a: 0.06, lamp: 0.85 },
    spawn: { x: 7.4, y: 10.2 },
    exitTo: { x: 23.6, y: 33.2 },
    decorations: [
      { kind: 'poster_ps', wall: 'left', pos: 3.4, z: 52, title: 'GRAND CITY XXI', sub: 'NOW SHOWING • STUDIO 1-6' },
      { kind: 'poster_stk', wall: 'left', pos: 10.5, z: 52, title: 'FOOD LOFT LT.4', sub: 'Solaria • Yoshinoya • J.CO' },
      { kind: 'poster_ps', wall: 'right', pos: 4.0, z: 52, title: 'GRAND CITY MALL', sub: 'SURABAYA • CONVEX ATRIUM' },
      { kind: 'clock_wall', wall: 'right', pos: 8.8, z: 54 },
    ],
    buildTiles() {
      const tiles = [];
      for (let y = 0; y < 12; y++) {
        const row = [];
        for (let x = 0; x < 15; x++) {
          // Center glittering Ice Skating Rink Atrium!
          if (x >= 5 && x <= 9 && y >= 4 && y <= 7) {
            row.push('ice_rink');
          } else if (x >= 1 && x <= 4 && y >= 1 && y <= 3) {
            row.push('carpet_ps'); // Cinema XXI lobby carpet
          } else if (x >= 10 && x <= 13 && y >= 1 && y <= 3) {
            row.push('wood_a'); // Food Loft
          } else {
            row.push((x + y) % 2 === 0 ? 'mall_a' : 'mall_b');
          }
        }
        tiles.push(row);
      }
      return tiles;
    },
    props: [
      // Exit doorway back to Surabaya STK Boulevard
      { id: 'exit_mall', type: 'door_mat', x: 7.4, y: 11.0, radius: 0.4, collidable: false, interactable: true, label: 'Keluar dari Grand City Mall', action: 'exit_interior', color: '#38bdf8' },

      // 1. GRAND CITY XXI (Bioskop)
      { id: 'mall_xxi', type: 'mall_booth', color: '#1e3a8a', accent: '#facc15', title: 'XXI', x: 2.6, y: 2.2, radius: 0.55, collidable: true, interactable: true, label: 'Nonton Bioskop XXI (Rp 25.000 · 12d)', action: 'mall_cinema', seatPos: { x: 2.6, y: 3.15 } },

      // 2. GRAND CITY FOOD LOFT (Food Court)
      { id: 'mall_foodloft', type: 'mall_booth', color: '#ea580c', accent: '#fef08a', title: 'FOOD', x: 11.8, y: 2.2, radius: 0.55, collidable: true, interactable: true, label: 'Makan di Food Loft (Rp 18.000 · 8d)', action: 'mall_foodcourt', seatPos: { x: 11.8, y: 3.15 } },

      // 3. ATRIUM ICE SKATING RINK!
      { id: 'mall_ice_rink', type: 'ice_spot', x: 7.4, y: 5.9, radius: 0.4, collidable: false, interactable: true, label: 'Main Ice Skating! (Rp 20.000 · 10d)', action: 'mall_skate', seatPos: { x: 7.4, y: 5.9 } },

      // 4. FASHION / MINISO SHOPPING
      { id: 'mall_shop', type: 'mall_booth', color: '#ec4899', accent: '#ffffff', title: 'SHOP', x: 2.2, y: 6.4, radius: 0.55, collidable: true, interactable: true, label: 'Belanja di Miniso & Fashion (Rp 30.000 · 8d)', action: 'mall_shop', seatPos: { x: 2.95, y: 6.4 } },

      // 5. FUN WORLD ARCADE (Playable TETRIS!)
      { id: 'mall_arcade', type: 'arcade_machine', x: 12.6, y: 6.4, radius: 0.48, collidable: true, interactable: true, label: 'Main TETRIS di Fun World (Rp 10.000)', action: 'mall_arcade', seatPos: { x: 11.8, y: 6.4 } },

      // 6. MALL CAFE (Kopi / J.CO)
      { id: 'mall_cafe', type: 'mall_booth', color: '#15803d', accent: '#fef08a', title: 'CAFE', x: 12.2, y: 9.2, radius: 0.5, collidable: true, interactable: true, label: 'Ngopi & Donat di Kafe Mall (Rp 12.000 · 6d)', action: 'mall_cafe', seatPos: { x: 11.4, y: 9.2 } },

      // Mall decorative plants & seating benches
      { id: 'mall_plant_1', type: 'potted_plant', x: 1.2, y: 9.8, radius: 0.3, collidable: true },
      { id: 'mall_plant_2', type: 'potted_plant', x: 13.7, y: 9.8, radius: 0.3, collidable: true },
      { id: 'mall_bench_1', type: 'park_bench', x: 4.5, y: 9.1, radius: 0.38, collidable: true, interactable: true, label: 'Duduk Santai di Atrium Mall', action: 'sit', seatOffset: { x: 0, y: 0.7 } },
    ],
    npcs: [
      {
        id: 'mall_maya',
        name: 'Maya',
        role: 'Pengunjung Mall',
        x: 3.8,
        y: 6.8,
        homeX: 3.8,
        homeY: 6.8,
        facing: { x: -0.7, y: 0.3 },
        shirt: '#ec4899',
        pants: '#1e293b',
        skin: '#e0b08a',
        hair: '#292524',
        stationary: true,
        avatarColor: '#ec4899',
        ambientLines: ['Diskon gede di Miniso nih!', 'Habis belanja enak nonton XXI~'],
        getDialogue() {
          return {
            text: 'Grand City Mall adem banget! Aku abis borong di Miniso, bentar lagi mau ke Grand City XXI nonton film terbaru.',
            choices: [{ label: 'Asyik banget, selamat belanja!', action: 'close', primary: true }],
          };
        },
      },
      {
        id: 'mall_kevin',
        name: 'Kevin',
        role: 'Skater Atrium',
        x: 6.1,
        y: 6.2,
        homeX: 6.1,
        homeY: 6.2,
        facing: { x: 0.9, y: 0.1 },
        shirt: '#0284c7',
        pants: '#0f172a',
        skin: '#d9a47e',
        hair: '#1c1917',
        stationary: true,
        avatarColor: '#0284c7',
        ambientLines: ['Arena ice skating-nya licin tapi seru!', 'Awas kepeleset woi~'],
        getDialogue() {
          return {
            text: 'Cobain arena Ice Skating di tengah atrium Grand City Mall! Tinggal klik tengah es-nya atau tekan E, cuma Rp 20.000!',
            choices: [{ label: 'Gas meluncur!', action: 'close', primary: true }],
          };
        },
      },
      {
        id: 'mall_dinda',
        name: 'Dinda',
        role: 'Staff Grand City XXI',
        x: 3.7,
        y: 2.9,
        homeX: 3.7,
        homeY: 2.9,
        facing: { x: 0, y: 1 },
        shirt: '#1e3a8a',
        pants: '#0f172a',
        skin: '#deb089',
        hair: '#1c1917',
        stationary: true,
        avatarColor: '#1e3a8a',
        ambientLines: ['Tiket Grand City XXI tersedia!', 'Popcorn caramel masih hangat~'],
        getDialogue() {
          return {
            text: 'Selamat datang di Grand City XXI! Studio sudah siap, tiket Rp 25.000 langsung bikin mood naik drastis!',
            choices: [{ label: 'Siap, mau nonton!', action: 'close', primary: true }],
          };
        },
      },
      {
        id: 'mall_surya',
        name: 'Pak Surya',
        role: 'Pengunjung Food Loft',
        x: 10.6,
        y: 3.2,
        homeX: 10.6,
        homeY: 3.2,
        facing: { x: 0.5, y: 0.5 },
        shirt: '#ea580c',
        pants: '#334155',
        skin: '#c68d65',
        hair: '#475569',
        stationary: true,
        avatarColor: '#ea580c',
        ambientLines: ['Food Loft Lt.4 lengkap banget!', 'Makan enak abis jalan-jalan di mall.'],
        getDialogue() {
          return {
            text: 'Food Loft Grand City emang luas dan bersih. Kalau masih lapar setelah ngopi di Warkop STK, makan di sini mantap!',
            choices: [{ label: 'Terima kasih rekomendasinya Pak!', action: 'close', primary: true }],
          };
        },
      },
    ],
    lights: [
      { x: 7.4, y: 5.9, radius: 340, color: '#bae6fd', intensity: 1.0 },
      { x: 2.6, y: 2.8, radius: 220, color: '#fde047', intensity: 0.9 },
      { x: 11.8, y: 2.8, radius: 220, color: '#ffedd5', intensity: 0.9 },
      { x: 12.6, y: 6.4, radius: 200, color: '#c4b5fd', intensity: 0.9 },
    ],
  },

  warung_stk: {
    id: 'warung_stk',
    name: '"STK" (Sedulur Tunggal Kopi)',
    subtitle: 'Jl. Sidosermo Airdas No. A 27 Surabaya · 24 Jam & Playbox',
    width: 16,
    height: 13,
    wallHeight: 84,
    wallLeft: '#facc15',
    wallRight: '#eab308',
    wallTrim: '#dc2626',
    wallBlackStripe: true,
    floorA: '#9ca3af',
    floorB: '#9098a5',
    ambientBg: '#161412',
    tint: { r: 22, g: 18, b: 14, a: 0.08, lamp: 0.9 },
    spawn: { x: 8.0, y: 11.2 },
    exitTo: { x: 19.6, y: 16.5 },
    decorations: [
      { kind: 'poster_stk_real', wall: 'left', pos: 8.2, z: 54, title: '"STK" (Sedulur Tunggal Kopi)', sub: 'Jl. Sidosermo Airdas No. A 27 Surabaya' },
      { kind: 'poster_stk_warn', wall: 'left', pos: 2.3, z: 48, title: 'STOP • DILARANG', sub: 'SELAIN KARYAWAN MASUK BAR!' },
      { kind: 'poster_stk_warn', wall: 'left', pos: 13.6, z: 48, title: 'INFO ...!!!', sub: 'PESEN SISAN MBAYAR' },
      { kind: 'poster_stk_warn', wall: 'right', pos: 4.0, z: 50, title: 'PERHATIAN', sub: 'AREA CCTV 24 JAM' },
      { kind: 'poster_stk_real', wall: 'right', pos: 9.2, z: 52, title: 'STK PLAYBOX', sub: 'Main PS Langsung di Meja!' },
    ],
    buildTiles() {
      const tiles = [];
      for (let y = 0; y < 13; y++) {
        const row = [];
        for (let x = 0; x < 16; x++) {
          // Authentic full grey paving block floor (like Sidosermo STK!)
          if (x >= 4 && x <= 11 && y >= 1 && y <= 2) {
            row.push('kitchen_tile');
          } else {
            row.push((x + y) % 2 === 0 ? 'stk_paving_a' : 'stk_paving_b');
          }
        }
        tiles.push(row);
      }
      return tiles;
    },
    props: [
      // Exit doorway mat back to Kampung STK
      { id: 'exit_warung', type: 'door_mat', x: 8.0, y: 12.1, radius: 0.35, collidable: false, interactable: true, label: 'Keluar ke Kampung STK', action: 'exit_interior', color: '#facc15' },

      // Long Iconic Warkop STK Bar + Order Hint + Barista Duty Spot + Kopi Rentengan Wall + Kulkas + Speaker
      { id: 'indoor_counter', type: 'indoor_counter', x: 7.8, y: 2.35, radius: 0.55, collidable: true, interactable: true, label: 'Pesan Menu Warkop STK (Pesen Sisan Mbayar!)', action: 'open_menu' },
      { id: 'order_spot_stk', type: 'order_spot', x: 7.8, y: 3.75, radius: 0.45, collidable: false, interactable: true, label: 'Pesan Menu Warkop STK (Pesen Sisan Mbayar!)', action: 'open_menu' },
      { id: 'barista_spot_indoor', type: 'barista_spot', x: 10.35, y: 2.35, radius: 0.4, collidable: false, interactable: true, label: 'Masuk Shift Barista STK (Layani Pembeli!)', action: 'start_barista' },
      { id: 'stk_sachet_wall', type: 'sachet_wall', x: 7.8, y: 0.85, radius: 0.3, collidable: false },
      { id: 'indoor_fridge', type: 'fridge', x: 3.6, y: 1.5, radius: 0.45, collidable: true },
      { id: 'stk_speaker', type: 'stk_speaker', x: 4.5, y: 1.5, radius: 0.35, collidable: true },
      { id: 'indoor_galon', type: 'galon', x: 11.4, y: 1.6, radius: 0.3, collidable: true },

      // Big Nobar TV mounted on right yellow wall
      { id: 'nobar_tv', type: 'nobar_tv', x: 13.6, y: 1.0, radius: 0.45, collidable: true },

      // Authentic Yellow-Black-Red Steel Support Pillars (matching real STK photos!)
      { id: 'pillar_1', type: 'stk_pillar', x: 5.2, y: 5.2, radius: 0.18, collidable: true },
      { id: 'pillar_2', type: 'stk_pillar', x: 10.6, y: 5.2, radius: 0.18, collidable: true },
      { id: 'pillar_3', type: 'stk_pillar', x: 5.2, y: 8.8, radius: 0.18, collidable: true },
      { id: 'pillar_4', type: 'stk_pillar', x: 10.6, y: 8.8, radius: 0.18, collidable: true },

      // === BUANYAK MEJA & BANGKU PANJANG RANGKA MERAH KHAS STK ===
      // Row 1 (front of bar — center kept open for Order Hint!)
      { id: 'stk_t1', type: 'stk_table', basket: '#2563eb', x: 2.3, y: 4.4, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'stk_t2', type: 'stk_table', basket: '#ec4899', x: 5.2, y: 4.2, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      // Row 2
      { id: 'stk_t4', type: 'stk_table', basket: '#dc2626', x: 2.3, y: 6.8, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'stk_t5', type: 'stk_table', basket: '#2563eb', x: 5.2, y: 6.8, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'stk_t6', type: 'stk_table', basket: '#ec4899', x: 8.0, y: 6.8, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      // Row 3
      { id: 'stk_t7', type: 'stk_table', basket: '#16a34a', x: 2.3, y: 9.2, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'stk_t8', type: 'stk_table', basket: '#dc2626', x: 5.2, y: 9.8, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'stk_t9', type: 'stk_table', basket: '#2563eb', x: 8.0, y: 9.4, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      // Right side extra tables
      { id: 'stk_t10', type: 'stk_table', basket: '#ec4899', x: 13.4, y: 9.4, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'stk_t11', type: 'stk_table', basket: '#16a34a', x: 10.9, y: 10.4, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'stk_t12', type: 'stk_table', basket: '#dc2626', x: 2.3, y: 11.2, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },

      // === 2 AUTHENTIC STK PLAYBOX ON WARKOP TABLES ===
      {
        id: 'ps_tv_1',
        type: 'playbox_table',
        x: 12.6,
        y: 4.3,
        radius: 0.5,
        collidable: true,
        interactable: true,
        label: 'Main STK Playbox — Meja A (Solo / Mabar 2P)',
        action: 'ps_menu',
        seatPos: { x: 11.95, y: 5.05 },
        partnerSeatPos: { x: 13.15, y: 5.05 },
        faceTarget: { x: 12.6, y: 4.3 },
        stationNum: 1,
      },
      {
        id: 'ps_tv_2',
        type: 'playbox_table',
        x: 12.6,
        y: 7.2,
        radius: 0.5,
        collidable: true,
        interactable: true,
        label: 'Main STK Playbox — Meja B (Solo / Mabar 2P)',
        action: 'ps_menu',
        seatPos: { x: 11.95, y: 7.95 },
        partnerSeatPos: { x: 13.15, y: 7.95 },
        faceTarget: { x: 12.6, y: 7.2 },
        stationNum: 2,
      },
    ],
    npcs: [
      {
        id: 'dimas_indoor',
        name: 'Bang Dimas',
        role: 'Barista "STK" Sidosermo',
        x: 7.8,
        y: 1.45,
        homeX: 7.8,
        homeY: 1.45,
        facing: { x: 0, y: 1 },
        shirt: '#18181b',
        pants: '#1e293b',
        skin: '#d6a17a',
        hair: '#1c1917',
        apron: '#facc15',
        stationary: true,
        avatarColor: '#eab308',
        ambientLines: ['Pesen sisan mbayar ya lur!', 'Kopi hitam, Indomie & Tahu Kocek siap!', 'Selain karyawan dilarang masuk bar~'],
        getDialogue() {
          return {
            text: 'Sugeng rawuh di "STK" (Sedulur Tunggal Kopi) Jl. Sidosermo Airdas No. A 27! Pesen sisan mbayar ya lur — meja rangka merah buanyak, colokan tiap meja, Playbox A & B siap mabar!',
            choices: [
              { label: 'Buka Menu Warkop STK', action: 'open_menu', primary: true },
              { label: 'Sip Bang, nongkrong dulu!', action: 'close' },
            ],
          };
        },
      },
      {
        id: 'bimo_ps',
        name: 'Bimo',
        role: 'Anak Mabar Playbox STK',
        x: 11.2,
        y: 5.5,
        homeX: 11.2,
        homeY: 5.5,
        facing: { x: 0.8, y: -0.4 },
        shirt: '#6366f1',
        pants: '#1e293b',
        skin: '#d8a37c',
        hair: '#0f172a',
        stationary: true,
        avatarColor: '#6366f1',
        ambientLines: ['Gas mabar Playbox Meja A!', 'Pesen kopi dulu baru tanding~'],
        getDialogue() {
          return {
            text: 'Ayo mabar bola di STK Playbox langsung di meja warkop! Sewa Rp 5.000, kalau kamu menang aku traktir Rp 10.000!',
            choices: [
              { label: 'Gas Mabar Playbox Bareng Bimo! (Rp 5.000 · 14d)', action: 'mabar_bimo', primary: true },
              { label: 'Bentar ya Bim', action: 'close' },
            ],
          };
        },
      },
      {
        id: 'dika_ps',
        name: 'Dika',
        role: 'Jagoan Playbox STK',
        x: 14.2,
        y: 8.2,
        homeX: 14.2,
        homeY: 8.2,
        facing: { x: -0.8, y: -0.4 },
        shirt: '#dc2626',
        pants: '#0f172a',
        skin: '#c9936d',
        hair: '#1c1917',
        stationary: true,
        avatarColor: '#dc2626',
        ambientLines: ['Belum ada yang menang di Playbox Meja B!', 'Mode pro siap!'],
        getDialogue() {
          return {
            text: 'Berani tantang aku mabar 2P di Playbox Meja B? Biaya Rp 6.000, hadiah menang Rp 15.000!',
            choices: [
              { label: 'Tantang Mabar Dika! (Rp 6.000 · 15d)', action: 'mabar_dika', primary: true },
              { label: 'Pemanasan dulu deh', action: 'close' },
            ],
          };
        },
      },
      // Bustling crowd seated across the many red-frame STK tables!
      {
        id: 'patron_nisa',
        name: 'Nisa',
        role: 'Mahasiswa Nugas',
        x: 2.3, y: 3.7, homeX: 2.3, homeY: 3.7, facing: { x: 0, y: 1 },
        shirt: '#ec4899', pants: '#334155', skin: '#e0b08a', hair: '#292524', sitting: true, stationary: true, avatarColor: '#ec4899',
        ambientLines: ['Colokan di tiap meja STK juara!', 'Wi-Fi kenceng banget buat nugas.'],
        getDialogue() { return { text: 'Tiap meja ada colokan & asbak, paving-nya luas, kopinya murah meriah!', choices: [{ label: 'Semangat nugas!', action: 'close', primary: true }] }; },
      },
      {
        id: 'patron_yanto',
        name: 'Mas Yanto',
        role: 'Driver Ojol',
        x: 5.2, y: 3.5, homeX: 5.2, homeY: 3.5, facing: { x: 0, y: 1 },
        shirt: '#16a34a', pants: '#1e293b', skin: '#c68d65', hair: '#171717', sitting: true, stationary: true, avatarColor: '#16a34a',
        ambientLines: ['Lagi nunggu orderan sambil ngopi.', 'Kopi rentengan di bar lengkap pol!'],
        getDialogue() { return { text: 'Persis kayak STK Sidosermo — rame, adem, murah, dan semua jadi sedulur!', choices: [{ label: 'Salam satu aspal!', action: 'close', primary: true }] }; },
      },
      {
        id: 'patron_fajar',
        name: 'Fajar',
        role: 'Anak Nobar STK',
        x: 8.0, y: 8.7, homeX: 8.0, homeY: 8.7, facing: { x: 0, y: 1 },
        shirt: '#0284c7', pants: '#1e293b', skin: '#d9a47e', hair: '#1c1917', sitting: true, stationary: true, avatarColor: '#0284c7',
        ambientLines: ['Pesen sisan mbayar rek!', 'Nobar nanti malam pasti full!'],
        getDialogue() { return { text: 'Meja panjang rangka merahnya muat satu tongkrongan penuh!', choices: [{ label: 'Mantap!', action: 'close', primary: true }] }; },
      },
      {
        id: 'patron_sari',
        name: 'Sari',
        role: 'Pengunjung Tetap',
        x: 5.2, y: 6.1, homeX: 5.2, homeY: 6.1, facing: { x: 0, y: 1 },
        shirt: '#f59e0b', pants: '#334155', skin: '#e0b08a', hair: '#292524', sitting: true, stationary: true, avatarColor: '#f59e0b',
        ambientLines: ['Roti Bakar & Tahu Kocek paling enak!', 'Suasananya beneran rame banget!'],
        getDialogue() { return { text: 'Suka banget sama suasana STK — lampu gantungnya banyak & meja kursinya lega!', choices: [{ label: 'Setuju!', action: 'close', primary: true }] }; },
      },
      {
        id: 'patron_agus2',
        name: 'Mas Budi',
        role: 'Karyawan',
        x: 2.3, y: 6.1, homeX: 2.3, homeY: 6.1, facing: { x: 0, y: 1 },
        shirt: '#7dd3fc', pants: '#18181b', skin: '#d4a078', hair: '#171717', sitting: true, stationary: true, avatarColor: '#0284c7',
        ambientLines: ['Pulang kerja wajib ngopi di STK.', 'Info...!!! Pesen sisan mbayar!'],
        getDialogue() { return { text: 'Habis lembur paling enak nongkrong rame-rame sama temen kantor di sini!', choices: [{ label: 'Mantap Mas Budi!', action: 'close', primary: true }] }; },
      },
      {
        id: 'patron_dian',
        name: 'Dian',
        role: 'Warga Sidosermo',
        x: 8.0, y: 6.1, homeX: 8.0, homeY: 6.1, facing: { x: 0, y: 1 },
        shirt: '#a855f7', pants: '#1e293b', skin: '#deb089', hair: '#292524', sitting: true, stationary: true, avatarColor: '#a855f7',
        ambientLines: ['Keranjang sampahnya warna-warni haha!', 'Kipas anginnya kenceng adem~'],
        getDialogue() { return { text: 'Suka banget nongkrong di meja belakang deket bar, deket speaker lagu!', choices: [{ label: 'Sip!', action: 'close', primary: true }] }; },
      },
      {
        id: 'patron_bagas',
        name: 'Bagas',
        role: 'Mahasiswa',
        x: 5.2, y: 9.1, homeX: 5.2, homeY: 9.1, facing: { x: 0, y: 1 },
        shirt: '#14b8a6', pants: '#0f172a', skin: '#c68d65', hair: '#1c1917', sitting: true, stationary: true, avatarColor: '#14b8a6',
        ambientLines: ['Indomie Telur Kornet juara!', 'Buka 24 jam penyelamat malam.'],
        getDialogue() { return { text: 'Malam jam 2 pun STK Sidosermo masih rame kayak gini!', choices: [{ label: 'Legendaris!', action: 'close', primary: true }] }; },
      },
      {
        id: 'patron_rendi',
        name: 'Rendi',
        role: 'Penonton Mabar',
        x: 14.3, y: 4.9, homeX: 14.3, homeY: 4.9, facing: { x: -0.9, y: 0.2 },
        shirt: '#7c3aed', pants: '#1e293b', skin: '#d4a078', hair: '#171717', stationary: true, avatarColor: '#7c3aed',
        ambientLines: ['Woi yang menang traktir kopi!', 'Seru banget nonton Playbox!'],
        getDialogue() { return { text: 'Main Playbox di meja STK berasa turnamen Sidosermo!', choices: [{ label: 'Gas!', action: 'close', primary: true }] }; },
      },
      {
        id: 'patron_tika',
        name: 'Tika',
        role: 'Pengunjung',
        x: 13.4, y: 8.7, homeX: 13.4, homeY: 8.7, facing: { x: 0, y: 1 },
        shirt: '#fb7185', pants: '#1e293b', skin: '#e0b08a', hair: '#292524', sitting: true, stationary: true, avatarColor: '#fb7185',
        ambientLines: ['Es Milo STK dingin banget!', 'Tempat paling nyaman buat ngumpul.'],
        getDialogue() { return { text: 'Ajak semua temenmu ke sini, meja kosongnya masih banyak!', choices: [{ label: 'Siap Tika!', action: 'close', primary: true }] }; },
      },
    ],
    lights: [
      { x: 4.0, y: 4.0, radius: 240, color: '#fef9c3', intensity: 0.9 },
      { x: 8.0, y: 4.0, radius: 260, color: '#fde047', intensity: 0.95 },
      { x: 12.2, y: 4.5, radius: 240, color: '#fef9c3', intensity: 0.9 },
      { x: 4.5, y: 8.5, radius: 240, color: '#fef08a', intensity: 0.85 },
      { x: 8.8, y: 9.0, radius: 250, color: '#fef9c3', intensity: 0.9 },
      { x: 12.8, y: 8.0, radius: 230, color: '#fde68a', intensity: 0.88 },
    ],
  },

  warung_stk_kenjeran: {
    id: 'warung_stk_kenjeran',
    name: '"STK" Cabang Kenjeran',
    subtitle: 'Jl. Kenjeran No. 329 Surabaya · Kopi, Mie Ayam, Penyetan & Playbox',
    width: 18,
    height: 12,
    wallHeight: 84,
    wallLeft: '#facc15',
    wallRight: '#eab308',
    wallTrim: '#dc2626',
    wallBlackStripe: true,
    floorA: '#9ca3af',
    floorB: '#9098a5',
    ambientBg: '#161412',
    tint: { r: 20, g: 18, b: 14, a: 0.07, lamp: 0.92 },
    spawn: { x: 8.8, y: 10.5 },
    exitTo: { x: 41.0, y: 48.6 },
    decorations: [
      { kind: 'poster_stk_real', wall: 'left', pos: 9.0, z: 54, title: '"STK" (Sedulur Tunggal Kopi)', sub: 'Jl. Kenjeran No. 329 Surabaya' },
      { kind: 'poster_stk_warn', wall: 'left', pos: 2.2, z: 48, title: 'PARKIR', sub: 'MOTOR YANG RAPI • DIKUNCI GANDA' },
      { kind: 'poster_stk_warn', wall: 'left', pos: 15.2, z: 48, title: 'TOILET', sub: 'BERSIH & NYAMAN 24 JAM' },
      { kind: 'poster_stk_warn', wall: 'right', pos: 8.2, z: 50, title: 'INFO ...!!!', sub: 'PESEN SISAN MBAYAR' },
      { kind: 'poster_stk_real', wall: 'right', pos: 3.4, z: 52, title: 'STK KENJERAN', sub: 'Kopi • Mie Ayam • Penyetan • Playbox' },
    ],
    buildTiles() {
      const tiles = [];
      for (let y = 0; y < 12; y++) {
        const row = [];
        for (let x = 0; x < 18; x++) {
          // Right-front bar/kasir kitchen tile (matching Jl. Kenjeran No. 329 layout!)
          if (x >= 14 && x <= 16 && y >= 7 && y <= 10) {
            row.push('kitchen_tile');
          } else if (x >= 5 && x <= 12 && y >= 1 && y <= 2) {
            // Back culinary strip for Bakul Mie Ayam & Warung Penyetan
            row.push('kitchen_tile');
          } else {
            row.push((x + y) % 2 === 0 ? 'stk_paving_a' : 'stk_paving_b');
          }
        }
        tiles.push(row);
      }
      return tiles;
    },
    props: [
      // Exit doorway mat back to Jl. Kenjeran
      { id: 'exit_kenjeran', type: 'door_mat', x: 8.8, y: 11.2, radius: 0.4, collidable: false, interactable: true, label: 'Keluar ke Jl. Kenjeran (STK Cabang 2)', action: 'exit_interior', color: '#facc15' },

      // === SISI KANAN DEPAN: BAR & KASIR WARKOP STK KENJERAN (kulkas & speaker di belakang kasir, hint lega!) ===
      { id: 'kenj_counter', type: 'indoor_counter', x: 14.8, y: 8.6, radius: 0.55, collidable: true, interactable: true, label: 'Pesan Menu Warkop STK Kenjeran (Pesen Sisan Mbayar!)', action: 'open_menu' },
      { id: 'order_spot_kenjeran', type: 'order_spot', x: 14.3, y: 10.1, radius: 0.45, collidable: false, interactable: true, label: 'Pesan Menu Warkop STK Kenjeran (Pesen Sisan Mbayar!)', action: 'open_menu' },
      { id: 'barista_spot_kenj_indoor', type: 'barista_spot', x: 12.1, y: 9.0, radius: 0.4, collidable: false, interactable: true, label: 'Masuk Shift Barista STK Kenjeran (Layani Pembeli!)', action: 'start_barista' },
      { id: 'kenj_sachet_wall', type: 'sachet_wall', x: 16.4, y: 7.4, radius: 0.3, collidable: false },
      { id: 'kenj_fridge', type: 'fridge', x: 15.2, y: 7.0, radius: 0.45, collidable: true },
      { id: 'kenj_speaker', type: 'stk_speaker', x: 16.7, y: 7.4, radius: 0.35, collidable: true },
      { id: 'kenj_galon', type: 'galon', x: 16.2, y: 6.4, radius: 0.3, collidable: true },

      // === SISI BELAKANG TENGAH: BAKUL MIE AYAM & WARUNG PENYETAN ===
      { id: 'stand_mie_ayam', type: 'stand_mie_ayam', x: 6.4, y: 2.1, radius: 0.65, collidable: true, interactable: true, label: 'Beli Mie Ayam Cak Slamet (Mulai Rp 12rb)', action: 'open_mie_ayam' },
      { id: 'stand_penyetan', type: 'stand_penyetan', x: 10.8, y: 2.1, radius: 0.65, collidable: true, interactable: true, label: 'Beli Penyetan Mbak Yuni (Mulai Rp 10rb)', action: 'open_penyetan' },

      // Big Nobar TV mounted on back-right yellow wall
      { id: 'kenj_nobar_tv', type: 'nobar_tv', x: 15.2, y: 1.0, radius: 0.45, collidable: true },

      // === SISI KIRI: JALUR PARKIR MOTOR INDOOR (sesuai foto STK Kenjeran!) ===
      { id: 'kenj_park_m1', type: 'scooter', x: 1.6, y: 3.2, color: '#18181b', facing: 1, radius: 0.4, collidable: true },
      { id: 'kenj_park_m2', type: 'scooter', x: 1.6, y: 5.2, color: '#dc2626', facing: 1, radius: 0.4, collidable: true },
      { id: 'kenj_park_m3', type: 'scooter', x: 1.6, y: 7.2, color: '#0284c7', facing: 1, radius: 0.4, collidable: true },
      { id: 'kenj_park_m4', type: 'scooter', x: 1.6, y: 9.2, color: '#16a34a', facing: 1, radius: 0.4, collidable: true },

      // Yellow-Black-Red Steel Support Pillars along the long hall (matching real photos!)
      { id: 'kenj_pillar_1', type: 'stk_pillar', x: 3.6, y: 4.4, radius: 0.18, collidable: true },
      { id: 'kenj_pillar_2', type: 'stk_pillar', x: 3.6, y: 8.2, radius: 0.18, collidable: true },
      { id: 'kenj_pillar_3', type: 'stk_pillar', x: 8.8, y: 4.4, radius: 0.18, collidable: true },
      { id: 'kenj_pillar_4', type: 'stk_pillar', x: 8.8, y: 8.2, radius: 0.18, collidable: true },
      { id: 'kenj_pillar_5', type: 'stk_pillar', x: 13.0, y: 4.4, radius: 0.18, collidable: true },

      // === DERETAN PANJANG MEJA KUNING RANGKA MERAH KHAS STK KENJERAN ===
      // Lorong kiri-tengah
      { id: 'kenj_t1', type: 'stk_table', basket: '#2563eb', x: 5.2, y: 4.6, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK Kenjeran', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'kenj_t2', type: 'stk_table', basket: '#ec4899', x: 7.6, y: 4.6, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK Kenjeran', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'kenj_t3', type: 'stk_table', basket: '#16a34a', x: 10.6, y: 4.6, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK Kenjeran', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      // Baris tengah
      { id: 'kenj_t4', type: 'stk_table', basket: '#dc2626', x: 5.2, y: 6.8, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK Kenjeran', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'kenj_t5', type: 'stk_table', basket: '#2563eb', x: 7.6, y: 6.8, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK Kenjeran', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'kenj_t6', type: 'stk_table', basket: '#ec4899', x: 10.6, y: 6.8, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK Kenjeran', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      // Baris depan (area depan kasir dibersihkan untuk area Pesan!)
      { id: 'kenj_t7', type: 'stk_table', basket: '#16a34a', x: 5.2, y: 9.0, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK Kenjeran', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },
      { id: 'kenj_t8', type: 'stk_table', basket: '#dc2626', x: 7.6, y: 9.0, radius: 0.42, collidable: true, interactable: true, label: 'Duduk / Makan di Meja STK Kenjeran', action: 'eat_or_sit', seatOffset: { x: 0, y: 0.72 } },

      // === 2 MEJA STK PLAYBOX DI POJOK BELAKANG KANAN ===
      {
        id: 'kenj_ps_1',
        type: 'playbox_table',
        x: 15.0,
        y: 2.8,
        radius: 0.5,
        collidable: true,
        interactable: true,
        label: 'Main STK Playbox Kenjeran — Meja A (Solo / Mabar 2P)',
        action: 'ps_menu',
        seatPos: { x: 14.35, y: 3.55 },
        partnerSeatPos: { x: 15.55, y: 3.55 },
        faceTarget: { x: 15.0, y: 2.8 },
        stationNum: 1,
      },
      {
        id: 'kenj_ps_2',
        type: 'playbox_table',
        x: 15.0,
        y: 5.1,
        radius: 0.5,
        collidable: true,
        interactable: true,
        label: 'Main STK Playbox Kenjeran — Meja B (Solo / Mabar 2P)',
        action: 'ps_menu',
        seatPos: { x: 14.35, y: 5.85 },
        partnerSeatPos: { x: 15.55, y: 5.85 },
        faceTarget: { x: 15.0, y: 5.1 },
        stationNum: 2,
      },
    ],
    npcs: [
      {
        id: 'arief_kenjeran',
        name: 'Mas Arief',
        role: 'Barista "STK" Kenjeran',
        x: 15.6,
        y: 8.4,
        homeX: 15.6,
        homeY: 8.4,
        facing: { x: -1, y: 0.2 },
        shirt: '#18181b',
        pants: '#1e293b',
        skin: '#d6a17a',
        hair: '#1c1917',
        apron: '#facc15',
        stationary: true,
        avatarColor: '#eab308',
        ambientLines: ['Sugeng rawuh di STK Kenjeran lur!', 'Pesen sisan mbayar ya rek!', 'Ada Mie Ayam & Penyetan di belakang!'],
        getDialogue() {
          return {
            text: 'Sugeng rawuh di Warkop "STK" Cabang Kenjeran No. 329! Pesen sisan mbayar ya lur — di sini lengkap ada kopi, Playbox A & B, plus Bakul Mie Ayam Cak Slamet & Penyetan Mbak Yuni di sisi belakang!',
            choices: [
              { label: 'Buka Menu Warkop STK', action: 'open_menu', primary: true },
              { label: 'Sip Mas Arief, muter dulu!', action: 'close' },
            ],
          };
        },
      },
      {
        id: 'cak_slamet_mie',
        name: 'Cak Slamet',
        role: 'Bakul Mie Ayam Kenjeran',
        x: 6.4,
        y: 1.35,
        homeX: 6.4,
        homeY: 1.35,
        facing: { x: 0, y: 1 },
        shirt: '#facc15',
        pants: '#1e293b',
        skin: '#c68d65',
        hair: '#1c1917',
        apron: '#dc2626',
        stationary: true,
        avatarColor: '#eab308',
        ambientLines: ['Mie Ayam Pangsit hangat lur!', 'Kuah kaldu segar baru mendidih~', 'Mie Ayam Bakso Jumbo cuma 16 ribu!'],
        getDialogue() {
          return {
            text: 'Monggo mas/mbak! Mie Ayam Cak Slamet khas STK Kenjeran — mie kenyal, ayam kecap melimpah, pangsit renyah! Mau pesan yang mana?',
            choices: [
              { label: '🍜 Beli Mie Ayam Pangsit (Rp 12.000)', action: 'buy_mie_ayam_ori', primary: true },
              { label: '🍜 Beli Mie Ayam Bakso Jumbo (Rp 16.000)', action: 'buy_mie_ayam_bakso' },
              { label: 'Nanti dulu ya Cak', action: 'close' },
            ],
          };
        },
      },
      {
        id: 'mbak_yuni_penyet',
        name: 'Mbak Yuni',
        role: 'Warung Penyetan STK Kenjeran',
        x: 10.8,
        y: 1.35,
        homeX: 10.8,
        homeY: 1.35,
        facing: { x: 0, y: 1 },
        shirt: '#dc2626',
        pants: '#1e293b',
        skin: '#deb089',
        hair: '#292524',
        apron: '#fef08a',
        stationary: true,
        avatarColor: '#dc2626',
        ambientLines: ['Sambal bawang ulek dadakan!', 'Ayam Penyet, Lele Penyet, Tempe Penyet siap!', 'Pedasnya mantap buat temen ngopi!'],
        getDialogue() {
          return {
            text: 'Ayo mampir Warung Penyetan Mbak Yuni! Sambal cobeknya diulek dadakan, lalapan segar, ayam & lele masih panas baru angkat dari wajan!',
            choices: [
              { label: '🍗 Beli Ayam Goreng Penyet (Rp 16.000)', action: 'buy_ayam_penyet', primary: true },
              { label: '🐟 Beli Lele Penyet Lalapan (Rp 13.000)', action: 'buy_lele_penyet' },
              { label: '🔥 Beli Tempe & Tahu Penyet (Rp 10.000)', action: 'buy_tempe_penyet' },
              { label: 'Lihat-lihat dulu Mbak', action: 'close' },
            ],
          };
        },
      },
      {
        id: 'bimo_ps',
        name: 'Galih',
        role: 'Anak Mabar STK Kenjeran',
        x: 13.8,
        y: 3.7,
        homeX: 13.8,
        homeY: 3.7,
        facing: { x: 0.9, y: -0.3 },
        shirt: '#6366f1',
        pants: '#1e293b',
        skin: '#d8a37c',
        hair: '#0f172a',
        stationary: true,
        avatarColor: '#6366f1',
        ambientLines: ['Gas mabar Playbox Kenjeran!', 'Habis makan penyetan langsung tanding!'],
        getDialogue() {
          return {
            text: 'Ayo mabar Playbox di cabang Kenjeran! Sewa Rp 5.000, kalau kamu menang aku traktir Rp 10.000!',
            choices: [
              { label: 'Gas Mabar Playbox Bareng Galih! (Rp 5.000 · 14d)', action: 'mabar_bimo', primary: true },
              { label: 'Bentar ya Lih', action: 'close' },
            ],
          };
        },
      },
      {
        id: 'dika_ps',
        name: 'Bayu',
        role: 'Jagoan Playbox Kenjeran',
        x: 13.8,
        y: 6.0,
        homeX: 13.8,
        homeY: 6.0,
        facing: { x: 0.9, y: -0.3 },
        shirt: '#dc2626',
        pants: '#0f172a',
        skin: '#c9936d',
        hair: '#1c1917',
        stationary: true,
        avatarColor: '#dc2626',
        ambientLines: ['Siapa berani lawan di Meja B?', 'Mode pro Kenjeran nih!'],
        getDialogue() {
          return {
            text: 'Berani tantang aku mabar 2P di Playbox Meja B Kenjeran? Biaya Rp 6.000, hadiah menang Rp 15.000!',
            choices: [
              { label: 'Tantang Mabar Bayu! (Rp 6.000 · 15d)', action: 'mabar_dika', primary: true },
              { label: 'Pemanasan dulu', action: 'close' },
            ],
          };
        },
      },
      {
        id: 'kenj_patron_1',
        name: 'Rizky',
        role: 'Anak Kenjeran',
        x: 5.2, y: 3.9, homeX: 5.2, homeY: 3.9, facing: { x: 0, y: 1 },
        shirt: '#0284c7', pants: '#1e293b', skin: '#d9a47e', hair: '#1c1917', sitting: true, stationary: true, avatarColor: '#0284c7',
        ambientLines: ['Mie Ayam Cak Slamet mantap pol!', 'Cabang Kenjeran luas banget lorongnya!'],
        getDialogue() { return { text: 'Enaknya di STK Kenjeran bisa sekalian pesan Mie Ayam sama Penyetan di dalam!', choices: [{ label: 'Bener banget!', action: 'close', primary: true }] }; },
      },
      {
        id: 'kenj_patron_2',
        name: 'Putri',
        role: 'Mahasiswa ITS',
        x: 7.6, y: 6.1, homeX: 7.6, homeY: 6.1, facing: { x: 0, y: 1 },
        shirt: '#ec4899', pants: '#334155', skin: '#e0b08a', hair: '#292524', sitting: true, stationary: true, avatarColor: '#ec4899',
        ambientLines: ['Ayam Penyet Mbak Yuni pedesnya nagih!', 'Lampu plafonnya terang banget buat nugas!'],
        getDialogue() { return { text: 'Habis kuliah paling pas nongkrong di STK Kenjeran — parkir motor di dalem aman, meja panjangnya banyak!', choices: [{ label: 'Mantap!', action: 'close', primary: true }] }; },
      },
      {
        id: 'kenj_patron_3',
        name: 'Cak Hendro',
        role: 'Warga Kenjeran',
        x: 10.6, y: 6.1, homeX: 10.6, homeY: 6.1, facing: { x: 0, y: 1 },
        shirt: '#16a34a', pants: '#0f172a', skin: '#c68d65', hair: '#171717', sitting: true, stationary: true, avatarColor: '#16a34a',
        ambientLines: ['Kopi hitam + tempe penyet juara!', 'Persis Jl. Kenjeran No. 329 asli rek!'],
        getDialogue() { return { text: 'Dari depan spanduknya sampai meja kuning rangka merahnya persis banget kayak STK Kenjeran!', choices: [{ label: 'Sedulur selawase!', action: 'close', primary: true }] }; },
      },
    ],
    lights: [
      { x: 5.5, y: 3.5, radius: 260, color: '#f8fafc', intensity: 0.95 },
      { x: 9.5, y: 3.5, radius: 260, color: '#fef9c3', intensity: 0.95 },
      { x: 14.0, y: 3.8, radius: 240, color: '#f8fafc', intensity: 0.9 },
      { x: 5.5, y: 7.5, radius: 260, color: '#f8fafc', intensity: 0.9 },
      { x: 9.5, y: 7.5, radius: 260, color: '#fef08a', intensity: 0.92 },
      { x: 14.5, y: 8.2, radius: 260, color: '#fde047', intensity: 0.98 },
    ],
  },

  mushola: {
    id: 'mushola',
    name: 'Masjid Nasional Al-Akbar Surabaya',
    subtitle: 'Ruang Utama Kubah Biru · Pagesangan Surabaya',
    width: 14,
    height: 12,
    wallHeight: 88,
    wallLeft: '#fef9e7',
    wallRight: '#f3ebd3',
    wallTrim: '#b45309',
    floorA: '#065f46',
    floorB: '#047857',
    ambientBg: '#0c1f1a',
    tint: { r: 254, g: 243, b: 199, a: 0.08, lamp: 0.9 },
    spawn: { x: 7.0, y: 10.2 },
    exitTo: { x: 56.8, y: 8.6 },
    decorations: [
      { kind: 'mihrab', wall: 'left', pos: 6.5, z: 42 },
      { kind: 'window_arch', wall: 'right', pos: 3.5, z: 44 },
      { kind: 'window_arch', wall: 'right', pos: 7.5, z: 44 },
      { kind: 'calligraphy', wall: 'left', pos: 2.5, z: 50 },
      { kind: 'calligraphy', wall: 'left', pos: 10.5, z: 50 },
    ],
    buildTiles() {
      const tiles = [];
      for (let y = 0; y < 12; y++) {
        const row = [];
        for (let x = 0; x < 14; x++) {
          if (x >= 2 && x <= 11 && y >= 2 && y <= 8) {
            row.push('sajadah');
          } else {
            row.push((x + y) % 2 === 0 ? 'marble_a' : 'marble_b');
          }
        }
        tiles.push(row);
      }
      return tiles;
    },
    props: [
      { id: 'exit_mushola', type: 'door_mat', x: 7.0, y: 11.1, radius: 0.4, collidable: false, interactable: true, label: 'Keluar ke Halaman Masjid', action: 'exit_interior', color: '#0d9488' },
      { id: 'sholat_spot_1', type: 'sajadah_spot', x: 7.0, y: 4.5, radius: 0.35, collidable: false, interactable: true, label: 'Sholat & Doa Tenang (Adzan Mekkah)', action: 'pray', seatPos: { x: 7.0, y: 4.5 } },
      { id: 'sholat_spot_2', type: 'sajadah_spot', x: 4.5, y: 5.8, radius: 0.35, collidable: false, interactable: true, label: 'Sholat Sunnah (Adzan Mekkah)', action: 'pray', seatPos: { x: 4.5, y: 5.8 } },
      { id: 'quran_rack', type: 'bookshelf', x: 11.6, y: 2.5, radius: 0.45, collidable: true, interactable: true, label: 'Mengaji Surat Al-Fatihah', action: 'read_quran', seatPos: { x: 10.5, y: 3.1 } },
      { id: 'serambi_mat', type: 'cushion_mat', x: 2.6, y: 9.2, radius: 0.35, collidable: false, interactable: true, label: 'Istirahat Sejuk di Serambi', action: 'rest_calm', seatPos: { x: 2.6, y: 9.2 } },
      { id: 'mushola_plant', type: 'potted_plant', x: 12.2, y: 9.8, radius: 0.3, collidable: true },
    ],
    npcs: [
      {
        id: 'ustadz_farhan',
        name: 'Pak Ustadz Farhan',
        role: 'Imam Masjid Al-Akbar',
        x: 9.2,
        y: 6.4,
        homeX: 9.2,
        homeY: 6.4,
        facing: { x: -0.6, y: 0.5 },
        shirt: '#f8fafc',
        pants: '#065f46',
        skin: '#d4a078',
        hair: '#334155',
        stationary: true,
        avatarColor: '#0d9488',
        ambientLines: ['Assalamualaikum, sugeng rawuh di Masjid Al-Akbar.', 'Kubah biru & karpet hijaunya adem sekali~'],
        getDialogue() {
          return {
            text: 'Assalamualaikum! Selamat datang di Masjid Nasional Al-Akbar Surabaya. Silakan sholat di sajadah hijau (otomatis terdengar Adzan Mekkah) atau mengaji Surat Al-Fatihah sampai selesai.',
            choices: [{ label: 'Waalaikumsalam, terima kasih Pak Ustadz', action: 'close', primary: true }],
          };
        },
      },
    ],
    lights: [
      { x: 7.0, y: 4.5, radius: 340, color: '#fef08a', intensity: 1.2 },
      { x: 7.0, y: 2.0, radius: 280, color: '#2dd4bf', intensity: 1.1 },
      { x: 11.2, y: 3.0, radius: 220, color: '#7dd3fc', intensity: 1.0 },
    ],
  },

  bengkel: {
    id: 'bengkel',
    name: 'Dalam Bengkel Mas Agus',
    subtitle: 'Area Servis Motor & Tambal Ban',
    width: 10,
    height: 9,
    wallHeight: 70,
    wallLeft: '#dbeafe',
    wallRight: '#bfdbfe',
    wallTrim: '#1d4ed8',
    floorA: '#94a3b8',
    floorB: '#8595ab',
    ambientBg: '#121826',
    tint: { r: 20, g: 28, b: 48, a: 0.14, lamp: 0.8 },
    spawn: { x: 4.8, y: 7.5 },
    exitTo: { x: 7.4, y: 16.6 },
    decorations: [
      { kind: 'tool_board', wall: 'left', pos: 4.5, z: 40 },
      { kind: 'poster_stk', wall: 'right', pos: 4.2, z: 42, title: 'SERVIS KILAT', sub: 'Tambal • Oli • Tune Up' },
    ],
    buildTiles() {
      const tiles = [];
      for (let y = 0; y < 9; y++) {
        const row = [];
        for (let x = 0; x < 10; x++) {
          if (x >= 3 && x <= 6 && y >= 2 && y <= 5) row.push('workshop_mat');
          else row.push((x + y) % 2 === 0 ? 'concrete_a' : 'concrete_b');
        }
        tiles.push(row);
      }
      return tiles;
    },
    props: [
      { id: 'exit_bengkel', type: 'door_mat', x: 4.8, y: 8.2, radius: 0.35, collidable: false, interactable: true, label: 'Keluar ke Kampung STK', action: 'exit_interior', color: '#3b82f6' },
      { id: 'bike_lift', type: 'scooter', x: 4.8, y: 3.6, color: '#ef4444', facing: 1, radius: 0.55, collidable: true, interactable: true, label: 'Bantu Servis Motor (+Rp 15.000 · 10d)', action: 'repair_bike', seatPos: { x: 4.8, y: 4.45 } },
      { id: 'indoor_compressor', type: 'compressor', x: 7.8, y: 3.0, radius: 0.4, collidable: true, interactable: true, label: 'Pompa Ban & Cek Angin (+Rp 8.000 · 6d)', action: 'pump_tire', seatPos: { x: 7.1, y: 3.5 } },
      { id: 'indoor_tires', type: 'tires', x: 8.2, y: 5.5, radius: 0.4, collidable: true },
      { id: 'toolbox', type: 'toolbox', x: 2.1, y: 2.4, radius: 0.4, collidable: true },
    ],
    npcs: [
      {
        id: 'agus_indoor',
        name: 'Mas Agus',
        role: 'Kepala Bengkel',
        x: 2.6,
        y: 4.3,
        homeX: 2.6,
        homeY: 4.3,
        facing: { x: 0.8, y: 0.2 },
        shirt: '#2563eb',
        pants: '#1e293b',
        skin: '#c68d65',
        hair: '#171717',
        stationary: true,
        avatarColor: '#2563eb',
        ambientLines: ['Butuh uang jajan buat main PS? Bantu servis motor sini!', 'Kunci pas 12 di meja tuh!'],
        getDialogue() {
          return {
            text: 'Lagi cari tambahan uang buat jajan atau main PS di Warung STK? Sini bantu aku servis motor merah di tengah (+Rp 15.000) atau pompa ban di kompresor kanan (+Rp 8.000)!',
            choices: [{ label: 'Siap Mas, langsung kerja!', action: 'close', primary: true }],
          };
        },
      },
    ],
    lights: [
      { x: 4.8, y: 3.6, radius: 220, color: '#93c5fd', intensity: 0.95 },
      { x: 7.6, y: 3.2, radius: 170, color: '#fde68a', intensity: 0.8 },
    ],
  },

  pos_ronda: {
    id: 'pos_ronda',
    name: 'Dalam Pos Ronda RT 04',
    subtitle: 'Markas Ronda, Catur & Kopi Malam',
    width: 8,
    height: 8,
    wallHeight: 66,
    wallLeft: '#b45309',
    wallRight: '#92400e',
    wallTrim: '#451a03',
    floorA: '#c2925a',
    floorB: '#b4834b',
    ambientBg: '#1c140d',
    tint: { r: 28, g: 18, b: 8, a: 0.16, lamp: 0.85 },
    spawn: { x: 3.8, y: 6.5 },
    exitTo: { x: 15.8, y: 6.4 },
    decorations: [
      { kind: 'poster_stk', wall: 'left', pos: 3.8, z: 38, title: 'JADWAL RONDA', sub: 'RT 04 • Aman Jaya' },
      { kind: 'window_warm', wall: 'right', pos: 3.8, z: 36 },
    ],
    buildTiles() {
      const tiles = [];
      for (let y = 0; y < 8; y++) {
        const row = [];
        for (let x = 0; x < 8; x++) {
          row.push((x + y) % 2 === 0 ? 'bamboo_a' : 'bamboo_b');
        }
        tiles.push(row);
      }
      return tiles;
    },
    props: [
      { id: 'exit_ronda', type: 'door_mat', x: 3.8, y: 7.2, radius: 0.35, collidable: false, interactable: true, label: 'Keluar ke Kampung STK', action: 'exit_interior', color: '#eab308' },
      { id: 'chess_table', type: 'chess_table', x: 3.8, y: 3.5, radius: 0.45, collidable: true, interactable: true, label: 'Main Catur vs Pak RT (+Rp 10.000 · 10d)', action: 'play_chess', seatPos: { x: 3.8, y: 4.35 } },
      { id: 'ronda_bench', type: 'park_bench', x: 6.2, y: 3.8, radius: 0.38, collidable: true, interactable: true, label: 'Jaga Ronda & Ngopi (8d)', action: 'guard_ronda', seatPos: { x: 6.2, y: 4.48 } },
      { id: 'ronda_kentongan', type: 'kentongan', x: 1.6, y: 2.2, radius: 0.35, collidable: true, interactable: true, label: 'Pukul Kentongan Pos', action: 'kentongan' },
    ],
    npcs: [
      {
        id: 'pak_rt_indoor',
        name: 'Pak RT Hendra',
        role: 'Master Catur RT 04',
        x: 3.8,
        y: 2.55,
        homeX: 3.8,
        homeY: 2.55,
        facing: { x: 0, y: 1 },
        shirt: '#0f766e',
        pants: '#334155',
        skin: '#d19b72',
        hair: '#64748b',
        stationary: true,
        avatarColor: '#0f766e',
        ambientLines: ['Berani lawan catur Pak RT?', 'Ronda sambil minum teh hangat mantap!'],
        getDialogue() {
          return {
            text: 'Nah, masuk juga ke Pos Ronda! Ayo tanding catur satu babak di meja depan (+Rp 10.000 kalau tuntas), atau bantu jaga ronda di bangku sebelah kanan!',
            choices: [{ label: 'Siap Pak RT, ayo main catur!', action: 'close', primary: true }],
          };
        },
      },
    ],
    lights: [
      { x: 3.8, y: 3.5, radius: 220, color: '#fbbf24', intensity: 1.0 },
    ],
  },

  katedral_hky: {
    id: 'katedral_hky',
    name: 'Gereja Katedral Hati Kudus Yesus (HKY)',
    subtitle: 'Jl. Polisi Istimewa No. 15 Surabaya',
    width: 14,
    height: 12,
    spawn: { x: 7.0, y: 10.4 },
    exitTo: { x: 66.5, y: 53.6 },
    wallColor: '#f8fafc',
    wallDark: '#e2e8f0',
    wallTrim: '#78350f',
    wallHeight: 92,
    ambientBg: '#17120e',
    tint: { r: 254, g: 243, b: 199, a: 0.08, lamp: 0.85 },
    buildTiles() {
      const tiles = [];
      for (let y = 0; y < 12; y++) {
        const row = [];
        for (let x = 0; x < 14; x++) {
          if (x >= 5 && x <= 8) row.push((x + y) % 2 === 0 ? 'marble_a' : 'marble_b');
          else row.push((x + y) % 2 === 0 ? 'wood_a' : 'wood_b');
        }
        tiles.push(row);
      }
      return tiles;
    },
    props: [
      { id: 'exit_katedral', type: 'door_mat', x: 7.0, y: 11.2, radius: 0.4, collidable: false, interactable: true, label: 'Keluar ke Kampung STK', action: 'exit_interior', color: '#facc15' },

      // Grand arched altar & cross
      { id: 'hky_altar', type: 'church_altar', x: 7.0, y: 2.0, radius: 1.1, collidable: true, interactable: true, label: 'Berdoa di Altar Utama (+Damai & Mood)', action: 'pray_church', seatPos: { x: 7.0, y: 3.6 } },

      // Iconic Gua Maria (Bunda Maria) prayer grotto matching real HKY photo!
      { id: 'hky_gua_maria', type: 'gua_maria', x: 11.8, y: 2.7, radius: 0.9, collidable: true, interactable: true, label: 'Berdoa di Gua Maria (+Mood & Tenang)', action: 'pray_gua_maria', seatPos: { x: 11.4, y: 4.1 } },

      // Stained glass windows along left wall
      { id: 'sg_1', type: 'stained_window', x: 0.6, y: 3.0, radius: 0.2, collidable: false },
      { id: 'sg_2', type: 'stained_window', x: 0.6, y: 5.5, radius: 0.2, collidable: false },
      { id: 'sg_3', type: 'stained_window', x: 0.6, y: 8.0, radius: 0.2, collidable: false },

      // Dark mahogany wooden pews flanking center marble aisle
      { id: 'pew_l1', type: 'church_pew', x: 3.4, y: 5.0, radius: 0.5, collidable: true },
      { id: 'pew_l2', type: 'church_pew', x: 3.4, y: 6.8, radius: 0.5, collidable: true },
      { id: 'pew_l3', type: 'church_pew', x: 3.4, y: 8.6, radius: 0.5, collidable: true },
      { id: 'pew_l4', type: 'church_pew', x: 3.4, y: 10.2, radius: 0.5, collidable: true },

      { id: 'pew_r1', type: 'church_pew', x: 10.6, y: 5.0, radius: 0.5, collidable: true },
      { id: 'pew_r2', type: 'church_pew', x: 10.6, y: 6.8, radius: 0.5, collidable: true },
      { id: 'pew_r3', type: 'church_pew', x: 10.6, y: 8.6, radius: 0.5, collidable: true },
      { id: 'pew_r4', type: 'church_pew', x: 10.6, y: 10.2, radius: 0.5, collidable: true },
    ],
    npcs: [
      {
        id: 'romo_yosef',
        name: 'Romo Yosef',
        role: 'Pastor Katedral HKY',
        x: 5.4,
        y: 3.4,
        homeX: 5.4,
        homeY: 3.4,
        facing: { x: 0.2, y: 1 },
        shirt: '#f8fafc',
        pants: '#18181b',
        skin: '#d6a17a',
        hair: '#cbd5e1',
        stationary: true,
        avatarColor: '#eab308',
        ambientLines: ['Berkah Dalem, selamat datang di Katedral HKY.', 'Silakan berdoa di Altar Utama atau Gua Maria.'],
        getDialogue() {
          return {
            text: 'Berkah Dalem! Selamat datang di Gereja Katedral Hati Kudus Yesus (HKY) Surabaya. Silakan berdoa tenang di Altar Utama atau menyalakan lilin di Gua Maria sebelah kanan.',
            choices: [
              { label: '🙏 Berdoa di Altar Utama', action: 'pray_church', primary: true },
              { label: '🕯️ Berdoa di Gua Maria', action: 'pray_gua_maria' },
              { label: 'Terima kasih Romo', action: 'close' },
            ],
          };
        },
      },
      {
        id: 'umat_maria',
        name: 'Ibu Clara',
        role: 'Jemaat HKY',
        x: 10.4,
        y: 6.1,
        homeX: 10.4,
        homeY: 6.1,
        facing: { x: 0, y: -1 },
        shirt: '#1d4ed8',
        pants: '#1e293b',
        skin: '#e0b08a',
        hair: '#1c1917',
        stationary: true,
        sitting: true,
        avatarColor: '#2563eb',
        ambientLines: ['Nyanyian paduan suaranya damai sekali~', 'Gua Marianya indah ya.'],
        getDialogue() {
          return {
            text: 'Berkah Dalem! Suasana pagi di Katedral HKY sangat teduh, apalagi sambil mendengar pujian Ave Maria.',
            choices: [{ label: 'Amin, damai sekali!', action: 'close', primary: true }],
          };
        },
      },
    ],
    lights: [
      { x: 7.0, y: 2.2, radius: 280, color: '#fde68a', intensity: 1.15 },
      { x: 11.8, y: 2.8, radius: 210, color: '#93c5fd', intensity: 0.95 },
    ],
  },
};

export function buildInteriorInstance(id) {
  const def = INTERIORS[id];
  if (!def) return null;
  return {
    ...def,
    tiles: def.buildTiles(),
    buildings: [],
    props: def.props.map((p) => ({ ...p })),
    npcs: def.npcs.map((n) => ({ ...n })),
    lights: def.lights.map((l) => ({ ...l })),
  };
}
