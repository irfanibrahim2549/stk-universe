// Lively NPCs & Cats populating Kampung STK

export function createInitialNPCs() {
  return [
    {
      id: 'bang_dimas',
      name: 'Bang Dimas',
      role: 'Barista Warkop STK',
      x: 16.5,
      y: 15.6,
      homeX: 16.5,
      homeY: 15.6,
      facing: { x: 0, y: 1 },
      shirt: '#18181b',
      pants: '#1e293b',
      skin: '#d6a17a',
      hair: '#1c1917',
      apron: '#facc15',
      stationary: true,
      avatarColor: '#eab308',
      ambientLines: [
        'Monggo lur! Kopi Hitam Racik STK siap!',
        'Indomie Telur Kornet & Tahu Kocek baru mateng!',
        'Masuk lewat pintu kuning buat mabar STK Playbox di meja!',
        'Warkop STK buka 24 jam, Wi-Fi kencang~',
      ],
      getDialogue(state) {
        const phase = state.timePhase;
        const greeting =
          phase === 'pagi'
            ? 'Pagi cerah banget nih! Belum sarapan kan? Kopi susu sama gorengan baru banget matang.'
            : phase === 'siang'
              ? 'Panas terik di luar ya? Sini ngadem dulu, Es Teh Jumbo sama Nasi Goreng STK paling pas!'
              : phase === 'sore'
                ? 'Sore-sore gini emang jam sakral nongkrong di Warung STK. Anginnya adem, mie nyemek udah ngebul!'
                : 'Malam makin syahdu! Bohlam udah nyala, Wedang Jahe sama Mie Nyemek paling laku jam segini.';

        const choices = [
          { label: 'Lihat Menu & Pesan Makanan', action: 'open_menu', primary: true },
          { label: 'Cerita tentang Warung STK', action: 'story_stk' },
          { label: 'Ada kabar apa di kampung?', action: 'gossip_stk' },
          { label: 'Nanti dulu ya, Bang', action: 'close' },
        ];
        return { text: greeting, choices };
      },
    },
    {
      id: 'ojol_doni',
      name: 'Mas Doni',
      role: 'Driver Ojol',
      x: 14.3,
      y: 18.2,
      homeX: 14.3,
      homeY: 18.2,
      facing: { x: 0.4, y: -0.6 },
      shirt: '#16a34a',
      pants: '#1e293b',
      skin: '#c68d65',
      hair: '#171717',
      sitting: false,
      stationary: true,
      avatarColor: '#16a34a',
      ambientLines: ['Nunggu orderan sambil parkir di STK!', 'Parkiran luas, aman buat motor.'],
      getDialogue() {
        return {
          text: 'Warkop STK (Sedulur Tunggal Kopi) itu markas favorit kita di Surabaya. Parkiran luas, buka 24 jam, kopi murah, di dalam juga rame banget ada Playbox!',
          choices: [{ label: 'Mantap Mas Doni!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'mhs_tiara',
      name: 'Tiara',
      role: 'Mahasiswa',
      x: 20.2,
      y: 18.1,
      homeX: 20.2,
      homeY: 18.1,
      facing: { x: -0.3, y: -0.7 },
      shirt: '#facc15',
      pants: '#18181b',
      skin: '#e0b08a',
      hair: '#292524',
      sitting: false,
      stationary: true,
      avatarColor: '#eab308',
      ambientLines: ['Parkiran STK rame banget malam ini!', 'Masuk yuk, di dalam luas & ada Playbox~'],
      getDialogue() {
        return {
          text: 'Kalau sore–malam halaman luar Warkop STK rame banget! Di dalam lebih luas lagi, ada Nobar Bola sama meja STK Playbox buat mabar PS.',
          choices: [{ label: 'Siap, aku masuk cek!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'mbak_rina',
      name: 'Mbak Rina',
      role: 'Pelanggan Tetap STK',
      x: 16.1,
      y: 17.8,
      homeX: 16.1,
      homeY: 17.8,
      facing: { x: 0.4, y: -0.6 },
      shirt: '#db2777',
      pants: '#334155',
      skin: '#e0b08a',
      hair: '#292524',
      stationary: false,
      wanderRadius: 1.6,
      avatarColor: '#db2777',
      ambientLines: [
        'Sate ayam di sini bumbu kacangnya juara.',
        'Lampu sore di Warung STK cakep banget buat foto.',
        'Kucing Oyen gemoy banget hari ini!',
      ],
      getDialogue(state) {
        const text =
          state.timePhase === 'malam'
            ? 'Tiap malam aku pasti mampir Warung STK. Suasananya hangat banget, apalagi kalau Raka lagi main gitar di Taman Gang!'
            : 'Kalau bingung mau pesan apa, coba Nasi Goreng STK atau Mie Nyemek deh. Habis pesan kamu juga bisa langsung duduk makan di meja atau lesehan!';
        return {
          text,
          choices: [
            { label: 'Boleh juga rekomendasinya!', action: 'close', primary: true },
          ],
        };
      },
    },
    {
      id: 'mas_agus',
      name: 'Mas Agus',
      role: 'Montir Bengkel',
      x: 8.4,
      y: 17.2,
      homeX: 8.4,
      homeY: 17.2,
      facing: { x: 0.3, y: 0.7 },
      shirt: '#2563eb',
      pants: '#1e293b',
      skin: '#c68d65',
      hair: '#171717',
      stationary: false,
      wanderRadius: 1.3,
      avatarColor: '#2563eb',
      ambientLines: [
        'Tangan penuh oli, haus pengen Kopi STK...',
        'Ban bocor? Beres 5 menit!',
        'Kopi Susu Gula Aren Bang Dimas emang obat ngantuk.',
      ],
      getDialogue(state) {
        const q = state.quests.agus_coffee;
        const hasCoffee = state.inventory.some((item) => item.id === 'kopi_aren');

        if (q.status === 'done') {
          return {
            text: 'Mantap bener Kopi Susu Warkop STK tadi! Tenaga langsung balik 100%. Makasih banyak ya, kapan-kapan mampir lagi!',
            choices: [{ label: 'Sama-sama, Mas Agus!', action: 'close', primary: true }],
          };
        }

        if (q.status === 'active') {
          if (hasCoffee) {
            return {
              text: 'Wah, itu Kopi Susu Warkop STK ya?! Baunya udah kecium dari sini! Boleh buat aku?',
              choices: [
                { label: 'Ini Mas, Kopi Susu Warkop STK! (+Rp 25.000)', action: 'complete_agus_quest', primary: true },
                { label: 'Sebentar, buat aku sendiri dulu hehe', action: 'close' },
              ],
            };
          }
          return {
            text: 'Masih nungguin Kopi Susu Warkop STK nih. Belinya di Bang Dimas (pilih "Bungkus", jangan diminum dulu ya!). Nanti aku kasih ongkos Rp 25.000!',
            choices: [{ label: 'Siap, aku beliin sekarang!', action: 'close', primary: true }],
          };
        }

        return {
          text: 'Eh halo! Lagi jalan-jalan ya? Kebetulan banget nih, tanganku lagi kotor bongkar karburator. Bisa tolong beliin 1 Kopi Susu Warkop STK nggak? Aku ganti + kasih tip Rp 25.000!',
          choices: [
            { label: 'Boleh! Aku ambilin ke Warung STK', action: 'accept_agus_quest', primary: true },
            { label: 'Nanti dulu ya Mas', action: 'close' },
          ],
        };
      },
    },
    {
      id: 'pak_rt',
      name: 'Pak RT Hendra',
      role: 'Ketua RT 04',
      x: 15.8,
      y: 6.1,
      homeX: 15.8,
      homeY: 6.1,
      facing: { x: 0, y: 1 },
      shirt: '#0f766e',
      pants: '#334155',
      skin: '#d19b72',
      hair: '#64748b',
      stationary: false,
      wanderRadius: 1.4,
      avatarColor: '#0f766e',
      ambientLines: [
        'Kampung aman terkendali!',
        'Coba pukul kentongan kalau malam hari.',
        'Warung STK bikin RT 04 makin hidup.',
      ],
      getDialogue(state) {
        const q = state.quests.ronda_night;
        if (state.timePhase === 'malam' && q.status !== 'done') {
          return {
            text: 'Selamat malam! Pas banget kamu lewat Pos Ronda. Coba bantu pukul Kentongan bambu di sebelah pos buat tanda kampung aman ya! Ada uang lelah Rp 15.000 dari kas ronda.',
            choices: [{ label: 'Siap Pak RT, aku pukul kentongannya!', action: 'accept_ronda_quest', primary: true }],
          };
        }
        return {
          text: 'Selamat datang di Kampung STK, RT 04! Kamu bebas keliling: ada Bengkel Mas Agus di barat, Mushola Al-Ikhlas di utara, Taman Kolam Koi di timur, dan Lapangan Kampung di selatan. Oh ya, katanya ada 4 kupon/koin nyelip di sudut kampung!',
          choices: [{ label: 'Siap Pak RT, terima kasih infonya!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'raka',
      name: 'Raka',
      role: 'Anak Indie & Gitaris',
      x: 26.8,
      y: 17.8,
      homeX: 26.8,
      homeY: 17.8,
      facing: { x: 0.4, y: -0.6 },
      shirt: '#7c3aed',
      pants: '#1e293b',
      skin: '#d9a47e',
      hair: '#1c1917',
      hasGuitar: true,
      stationary: true,
      avatarColor: '#7c3aed',
      ambientLines: [
        '♪ Senja turun di Jalan Kenangan...',
        '♪ Kopi STK dan lagu pelan~',
        'Kolam koi ini tempat paling tenang buat cari inspirasi.',
      ],
      getDialogue(state) {
        const text =
          state.timePhase === 'sore' || state.timePhase === 'malam'
            ? 'Gila, vibes sore-malam di Taman Gang ini dapet banget kan? Kunang-kunang mulai keluar dekat kolam koi. Mau dengerin satu riff akustik santai?'
            : 'Lagi nyari nada buat lagu baru judulnya "Nongkrong di Warung STK". Coba balik lagi pas sore atau malam, suasana tamannya berubah total!';
        return {
          text,
          choices: [
            { label: 'Mainin satu nada dong, Rak!', action: 'play_guitar', primary: true },
            { label: 'Keren, lanjut berkarya!', action: 'close' },
          ],
        };
      },
    },
    {
      id: 'bu_dewi',
      name: 'Bu Dewi',
      role: 'Tetangga Ramah',
      x: 20.5,
      y: 19.2,
      homeX: 20.5,
      homeY: 19.2,
      facing: { x: -1, y: 0 },
      shirt: '#059669',
      pants: '#475569',
      skin: '#d6a079',
      hair: '#292524',
      stationary: false,
      wanderRadius: 3.5,
      patrolSidewalk: true,
      avatarColor: '#059669',
      ambientLines: [
        'Harum banget tumisan dari Warung STK!',
        'Jangan lupa jaga kebersihan jalan ya nak.',
        'Gorengan Warung STK selalu jadi favorit bapak di rumah.',
      ],
      getDialogue(state) {
        const waktu =
          state.timePhase === 'pagi'
            ? 'pagi-pagi'
            : state.timePhase === 'siang'
              ? 'siang-siang'
              : state.timePhase === 'sore'
                ? 'sore-sore'
                : 'malam-malam';
        return {
          text: `Eh nak! Lagi jalan-jalan ${waktu} ya? Kalau capek keliling kampung, kamu bisa klik tombol "Ke Warung STK" di bawah atau duduk santai di bangku taman.`,
          choices: [{ label: 'Terima kasih Bu Dewi!', action: 'close', primary: true }],
        };
      },
    },
    // Cats! (Pettable!)
    {
      id: 'psht_joko',
      name: 'Mas Joko',
      role: 'Pendekar PSHT',
      x: 39.2,
      y: 30.8,
      homeX: 39.2,
      homeY: 30.8,
      facing: { x: 0, y: 1 },
      shirt: '#18181b',
      pants: '#09090b',
      skin: '#c68d65',
      hair: '#171717',
      apron: '#f8fafc',
      stationary: true,
      avatarColor: '#18181b',
      ambientLines: ['Siap latih tanding di arena?', 'Keluarkan Jurus Terate Emas!'],
      getDialogue() {
        return {
          text: 'Selamat datang di Padepokan / Markas PSHT! Mau latih tanding POV samping ala Tekken / Naruto? Kontrol: A/D gerak, W lompat, S tangkis, J pukul, K tendang, L Jurus Terate Emas!',
          choices: [
            { label: '⚔ Tantang Mas Joko (Mode Seru)', action: 'fight_joko', primary: true },
            { label: '⚔ Tantang Mas Bagus (Sabuk Mori)', action: 'fight_bagus' },
            { label: 'Nanti dulu ya Mas', action: 'close' },
          ],
        };
      },
    },
    {
      id: 'psht_bagus',
      name: 'Mas Bagus',
      role: 'Pelatih Sabuk Mori PSHT',
      x: 42.2,
      y: 30.8,
      homeX: 42.2,
      homeY: 30.8,
      facing: { x: -0.4, y: 0.9 },
      shirt: '#09090b',
      pants: '#18181b',
      skin: '#d4a078',
      hair: '#0f172a',
      apron: '#f8fafc',
      stationary: true,
      avatarColor: '#dc2626',
      ambientLines: ['Persaudaraan sejati, mental baja!', 'Berani uji jurus di arena?'],
      getDialogue() {
        return {
          text: 'Siap uji kemampuan beladirimu? Kalau bisa kalahkan aku di arena samping, hadiahnya Rp 30.000!',
          choices: [
            { label: '⚔ Fight vs Mas Bagus (Pro)', action: 'fight_bagus', primary: true },
            { label: 'Pemanasan dulu Mas', action: 'close' },
          ],
        };
      },
    },
    // === 7 LIVELY BEACHGOERS AT PANTAI SELATAN ===
    {
      id: 'beach_bintang',
      name: 'Bintang',
      role: 'Peselancar Pro',
      x: 33.4,
      y: 61.5,
      homeX: 33.4,
      homeY: 61.5,
      facing: { x: -0.6, y: 0.8 },
      shirt: '#0ea5e9',
      pants: '#facc15',
      skin: '#c68d65',
      hair: '#1c1917',
      stationary: true,
      avatarColor: '#0ea5e9',
      ambientLines: ['Ombak lagi gede nih, gas surfing!', 'Buih pantainya cakep banget sore ini!'],
      getDialogue() {
        return {
          text: 'Wih, ombak Pantai Selatan lagi mantap banget buat surfing! Injak papan selancar kuning di tepi laut terus tekan E buat meluncur!',
          choices: [{ label: 'Gas ombak!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'beach_citra',
      name: 'Citra',
      role: 'Pemain Voli Pantai',
      x: 24.4,
      y: 59.8,
      homeX: 24.4,
      homeY: 59.8,
      facing: { x: -1, y: 0 },
      shirt: '#ec4899',
      pants: '#1e293b',
      skin: '#e0b08a',
      hair: '#292524',
      stationary: true,
      avatarColor: '#ec4899',
      ambientLines: ['Smash voli pantai yuk!', 'Ayo tanding 1 set di net ini!'],
      getDialogue() {
        return {
          text: 'Ayo main voli pantai di lapangan pasir ini! Kalau tuntas dapat hadiah semangat Rp 18.000 & mood langsung naik!',
          choices: [{ label: 'Siap, ayo main voli!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'beach_harto',
      name: 'Pak Harto',
      role: 'Pemancing Dermaga',
      x: 41.8,
      y: 68.0,
      homeX: 41.8,
      homeY: 68.0,
      facing: { x: 0, y: 1 },
      shirt: '#15803d',
      pants: '#334155',
      skin: '#d19b72',
      hair: '#64748b',
      stationary: true,
      avatarColor: '#15803d',
      ambientLines: ['Ikan laut di ujung dermaga gede-gede!', 'Sabar... umpan hampir dimakan~'],
      getDialogue() {
        return {
          text: 'Ujung dermaga ini spot terbaik buat mancing ikan kakap. Coba tekan E di ujung kayu ini, siapa tahu dapet tangkapan Rp 22.000!',
          choices: [{ label: 'Mantap Pak, aku ikut mancing!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'beach_wulan',
      name: 'Mbak Wulan',
      role: 'Penjual Es Kelapa Muda',
      x: 36.2,
      y: 59.6,
      homeX: 36.2,
      homeY: 59.6,
      facing: { x: 0, y: 1 },
      shirt: '#f59e0b',
      pants: '#1e293b',
      skin: '#deb089',
      hair: '#292524',
      stationary: true,
      avatarColor: '#f59e0b',
      ambientLines: ['Es Kelapa Muda segar Rp 8.000!', 'Panas-panas paling pas minum degan~'],
      getDialogue() {
        return {
          text: 'Es Kelapa Muda murni baru dibelah! Cuma Rp 8.000 langsung seger, energi naik +40 dan mood adem banget.',
          choices: [{ label: 'Siap Mbak, mau beli!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'beach_aldi',
      name: 'Aldi',
      role: 'Operator Banana Boat',
      x: 46.2,
      y: 61.8,
      homeX: 46.2,
      homeY: 61.8,
      facing: { x: 0.4, y: 0.8 },
      shirt: '#facc15',
      pants: '#0f172a',
      skin: '#c68d65',
      hair: '#171717',
      stationary: true,
      avatarColor: '#eab308',
      ambientLines: ['Ayo naik Banana Boat! Pegangan erat!', 'Berani ngebut di atas ombak?'],
      getDialogue() {
        return {
          text: 'Mau sensasi lebih gila dari surfing? Cobain Banana Boat kami! Cuma Rp 20.000 dibawa ngebut muterin laut biru!',
          choices: [{ label: 'Gas naik Banana Boat!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'beach_laras',
      name: 'Laras',
      role: 'Wisatawan Pantai',
      x: 29.3,
      y: 60.1,
      homeX: 29.3,
      homeY: 60.1,
      facing: { x: -0.2, y: 0.9 },
      shirt: '#f43f5e',
      pants: '#f8fafc',
      skin: '#e0b08a',
      hair: '#292524',
      sitting: true,
      stationary: true,
      avatarColor: '#f43f5e',
      ambientLines: ['Senja di Pantai Selatan cantik banget!', 'Enak banget rebahan denger suara ombak~'],
      getDialogue() {
        return {
          text: 'Gak nyangka deket Warkop STK & Grand City Mall ada pantai seluas ini! Pasirnya bersih, anginnya sejuk.',
          choices: [{ label: 'Iya seru banget di sini!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'beach_reno',
      name: 'Reno',
      role: 'Pengunjung Api Unggun',
      x: 15.6,
      y: 60.6,
      homeX: 15.6,
      homeY: 60.6,
      facing: { x: -0.8, y: -0.3 },
      shirt: '#f97316',
      pants: '#1e293b',
      skin: '#d8a37c',
      hair: '#1c1917',
      stationary: true,
      avatarColor: '#f97316',
      ambientLines: ['Sore-sore enak nyalain api unggun!', 'Vibes pantai rame banget hari ini!'],
      getDialogue() {
        return {
          text: 'Duduk dekat api unggun pantai pas sore & malam syahdu banget. Cobain tekan E di api unggun sebelah kiri!',
          choices: [{ label: 'Sip, mantap vibesnya!', action: 'close', primary: true }],
        };
      },
    },
    {
      id: 'futsal_andi',
      name: 'Coach Andi',
      role: 'Kapten Futsal STK 5v5',
      x: 9.0,
      y: 51.7,
      homeX: 9.0,
      homeY: 51.7,
      facing: { x: 0, y: -1 },
      shirt: '#f97316',
      pants: '#18181b',
      skin: '#c68d65',
      hair: '#171717',
      stationary: true,
      avatarColor: '#16a34a',
      ambientLines: ['Kurang 1 orang buat 5v5 nih!', 'Gas tanding futsal di Arena STK!'],
      getDialogue() {
        return {
          text: 'Pas banget kamu datang! Tim STK siap tanding Futsal 5v5! Kontrol: WASD lari/dribble, J/Spasi tendang, K oper ke teman, L sprint. Menang dapat Rp 35.000!',
          choices: [
            { label: '⚽ Gas Main Futsal 5v5! (+Rp 35.000)', action: 'start_futsal_now', primary: true },
            { label: 'Pemanasan dulu Coach', action: 'close' },
          ],
        };
      },
    },
    {
      id: 'padel_rafi',
      name: 'Rafi',
      role: 'Coach Padel STK',
      x: 52.8,
      y: 34.4,
      homeX: 52.8,
      homeY: 34.4,
      facing: { x: 0.3, y: -0.9 },
      shirt: '#0284c7',
      pants: '#1e293b',
      skin: '#d9a47e',
      hair: '#1c1917',
      stationary: true,
      avatarColor: '#0284c7',
      ambientLines: ['Cobain smash padel di lapangan kaca!', 'Mantulin bola ke dinding kaca seru banget!'],
      getDialogue() {
        return {
          text: 'Selamat datang di Padel Club STK! Mau main padel POV belakang kayak game tennis? Kontrol: A/D/W/S gerak, J/Spasi pukul, K lob tinggi, L Smash Padel!',
          choices: [
            { label: '🎾 Tanding Padel vs Rafi (+Rp 25.000)', action: 'padel_rafi', primary: true },
            { label: '🎾 Tanding Padel vs Vina Pro (+Rp 35.000)', action: 'padel_vina' },
            { label: 'Nanti dulu ya', action: 'close' },
          ],
        };
      },
    },
    {
      id: 'padel_vina',
      name: 'Vina',
      role: 'Juara Padel SBY',
      x: 55.6,
      y: 34.4,
      homeX: 55.6,
      homeY: 34.4,
      facing: { x: -0.3, y: -0.9 },
      shirt: '#facc15',
      pants: '#18181b',
      skin: '#e0b08a',
      hair: '#292524',
      stationary: true,
      avatarColor: '#eab308',
      ambientLines: ['Siap terima smash padel-ku?', 'Dinding kaca bikin rally makin panas!'],
      getDialogue() {
        return {
          text: 'Berani tanding padel mode pro lawan aku? Kalau bisa menang 1 game (4 poin), hadiahnya Rp 35.000!',
          choices: [
            { label: '🎾 Tantang Vina Pro (+Rp 35.000)', action: 'padel_vina', primary: true },
            { label: 'Pemanasan dulu deh', action: 'close' },
          ],
        };
      },
    },
    {
      id: 'cat_oyen',
      name: 'Oyen',
      role: 'Kucing Penguasa Warung STK',
      isCat: true,
      catColor: '#f59e0b',
      catStripe: '#b45309',
      x: 18.9,
      y: 18.2,
      homeX: 18.9,
      homeY: 18.2,
      facing: { x: 0.5, y: 0.5 },
      wanderRadius: 2.2,
      avatarColor: '#f59e0b',
      ambientLines: ['Meow~', 'Prrr...', 'Mrrrow? (minta ikan)'],
      getDialogue() {
        return {
          text: 'Oyen mendengkur pelan sambil menggesekkan kepalanya ke kakimu. Kelihatannya dia sangat betah menjaga Warung STK!',
          choices: [
            { label: 'Elus Kepala Oyen', action: 'pet_cat', primary: true },
            { label: 'Dadah Oyen~', action: 'close' },
          ],
        };
      },
    },
    {
      id: 'cat_mochi',
      name: 'Mochi',
      role: 'Kucing Taman Koi',
      isCat: true,
      catColor: '#f8fafc',
      catStripe: '#94a3b8',
      x: 25.6,
      y: 15.2,
      homeX: 25.6,
      homeY: 15.2,
      facing: { x: 1, y: 0 },
      wanderRadius: 1.8,
      avatarColor: '#64748b',
      ambientLines: ['Mew~', '*menatap ikan koi*', 'Prrr~'],
      getDialogue() {
        return {
          text: 'Mochi duduk manis memperhatikan ikan koi di kolam. Ekornya bergoyang-goyang ramah saat kamu mendekat.',
          choices: [
            { label: 'Elus Mochi', action: 'pet_cat', primary: true },
            { label: 'Dadah Mochi~', action: 'close' },
          ],
        };
      },
    },
  ];
}

export function createInitialQuests() {
  return {
    visit_stk: {
      id: 'visit_stk',
      title: 'Cicipi Hidangan Warung STK',
      desc: 'Pesan makanan atau minuman apa saja dari Bang Dimas di Warung STK.',
      status: 'active',
      reward: 10000,
    },
    play_ps_stk: {
      id: 'play_ps_stk',
      title: 'Main PS di Dalam Warung STK',
      desc: 'Masuk ke dalam Warung STK lewat pintu kanan, lalu main 1 sesi di Pojok Rental PS.',
      status: 'active',
      reward: 12000,
    },
    sholat_mushola: {
      id: 'sholat_mushola',
      title: 'Tenangkan Hati di Mushola',
      desc: 'Masuk ke Mushola Al-Ikhlas dan jalankan aktivitas Sholat atau Mengaji.',
      status: 'active',
      reward: 10000,
    },
    agus_coffee: {
      id: 'agus_coffee',
      title: 'Kopi untuk Mas Agus',
      desc: 'Bicaralah dengan Mas Agus di Bengkel (barat) dan antarkan 1 Kopi Susu Warkop STK (Bungkus).',
      status: 'available',
      reward: 25000,
    },
    pet_cats: {
      id: 'pet_cats',
      title: 'Sahabat Kucing Kampung',
      desc: 'Temukan dan elus Oyen (dekat Warung STK) & Mochi (Taman Koi).',
      status: 'active',
      progress: [],
      reward: 15000,
    },
    ronda_night: {
      id: 'ronda_night',
      title: 'Pukul Kentongan Malam',
      desc: 'Saat malam hari, pukul kentongan di Pos Ronda RT 04 untuk menjaga kampung.',
      status: 'active',
      reward: 15000,
    },
  };
}
