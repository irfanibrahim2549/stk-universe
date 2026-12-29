# Warung STK Universe — Project Memory & Tech Spec

Dokumen referensi utama arsitektur, fitur, aset audio, dan alur deployment untuk **Warung STK Universe (Open World 2.5D Isometric)**.

---

## 1. Informasi Umum & Deployment
- **Nama Project**: `stk-universe` (*Warung STK — Open World 2.5D Isometric*)
- **Repository GitHub**: `https://github.com/irfanibrahim2549/stk-universe` (Public)
  - Branch **`main`**: production
  - Branch **`staging`**: testing / preview sebelum merge ke `main`
- **Live Deploy (Cloudflare Workers + Durable Objects)**:
  - URL: `https://stk-universe.irfanibrahim2549.workers.dev`
  - WebSocket Multiplayer: `wss://stk-universe.irfanibrahim2549.workers.dev/ws?room=stk-main-world`
  - Version ID terakhir: `dea7d4e0-6fd5-4e0b-a64e-9e6216b8128c`
- **Local Dev**: `node server.mjs` (`http://127.0.0.1:5173`)

---

## 2. Arsitektur & Tech Stack
- **Frontend**: Pure HTML5 Canvas + CSS + ES Modules (**zero external dependencies / tanpa bundler**)
- **Audio**: Procedural Web Audio API (`src/engine/audio.js`) + Live Icecast/Shoutcast Dangdut Radio + YouTube Audio Embed (`#bg-yt-audio`)
- **Storage Lokal**: `localStorage` key `warung_stk_save_v1` (dompet, jumlah menang fight, rank sabuk PSHT, outfit, cuaca)
- **Backend Real-Time**: Cloudflare Workers + SQLite-backed Durable Object (`WorldRoom`) di `worker/index.js` + `wrangler.jsonc` (`assets.directory = "./dist"`, `observability.enabled = true`, `observability.traces.enabled = true`)
- **Ukuran Map**: `76 × 76` tile isometric 2.5D

### Struktur File Utama
- `index.html`, `styles.css` — layout, HUD, modal, Chat Bar, Smartphone HP, Cinema XXI, Tetris, Barista, Billiard, Drag Race
- `src/main.js` — game loop, input handler, sistem misi, teleport GPS, auto-save, audio trigger, integrasi multiplayer
- `src/ui/hud.js` — pengelola HUD, minimap, dialog, menu Warung STK, tas, quest, Smartphone HP, mini-game HUD
- `src/data/worldData.js` — peta `76×76`, jalan raya, zona, bangunan, kendaraan, pohon, dan `lights` malam
- `src/data/interiors.js` — definisi interior yang bisa dimasuki
- `src/data/menu.js` — katalog menu asli Warung STK Surabaya
- `src/data/npcs.js` — karakter warga & quest awal
- `src/engine/renderer.js` — renderer 2.5D isometric, pencahayaan siang/sore/malam, cuaca, trafik NPC, karakter & balon chat
- `src/engine/iso.js` & `src/engine/lighting.js` — proyeksi isometrik & pencahayaan dinamis
- `src/engine/audio.js` — SFX prosedural & suara vibes lalu lintas luar ruangan (`playTrafficPassby()`)
- `src/engine/net.js` — WebSocket multiplayer client (`NetClient`, auto-connect HTTPS, `lerp` interpolation)
- `src/engine/fighter.js` — Fight PSHT mode samping (Tekken/Naruto style)
- `src/engine/padel.js` — Padel Tennis POV belakang
- `src/engine/futsal.js` — Futsal 5v5 real-time
- `src/engine/billiard.js` — Biliar 8-Ball 2D
- `src/engine/race.js` — Drag Race Boulevard Selatan
- `src/engine/barista.js` — Mini-game racik kopi Barista STK (30 detik)
- `src/engine/tetris.js` — Arcade Tetris Fun World Grand City Mall
- `worker/index.js` & `wrangler.jsonc` — Cloudflare Worker + Durable Object `WorldRoom`

---

## 3. Daftar Lokasi & Landmark Surabaya
- **Warkop "STK" (Sedulur Tunggal Kopi)** — *Jl. Sidosermo Airdas No. A 27 Surabaya*: interior `16×13` lantai paving abu, dinding kuning-hitam-merah, banner autentik, 12 meja kayu kuning rangka merah, kulkas, speaker RGB, TV Nobar, dan **2 meja Playbox (`PLAYBOX A`/`B`)** untuk solo/mabar 2P.
- **Masjid Nasional Al-Akbar Surabaya** (`x: 51..62, y: 1..9`, jauh dari STK): kubah biru-toska pola wajik raksasa, 5 arkade fasad krem, menara putih 99 meter, halaman mozaik bintang segi 8, lampu malam terang toska/emas, interior `14×12` untuk **Sholat (Adzan Mekkah)** & **Mengaji (Surat Al-Fatihah sampai selesai)**.
- **Gereja Katedral Surabaya — Hati Kudus Yesus (HKY)** (`x: 62..70, y: 46..54`): fasad putih Art Deco, menara lonceng dengan salib bercahaya, kanopi depan bertiang, lampu malam emas terang, interior lorong marmer krem, 8 baris bangku kayu gelap, kaca patri, Altar Utama, dan **Gua Maria**, plus nyanyian rohani otomatis.
- **Tugu Pahlawan Surabaya** (`x: 62..70, y: 10..18`, tengah `(66.5, 14.5)`): tugu paku terbalik berlekuk di tengah plaza bundar simetris, 4 taman bunga merah-putih, lampu taman, tiang bendera Merah Putih berkibar, plakat `TUGU PAHLAWAN`.
- **Taman Bungkul Surabaya** (`x: 24..31, y: 28..35`): air mancur hidup & tempat santai.
- **Grand City Mall Surabaya** (`x: 36..46, y: 42..52`): **Bioskop XXI Studio 1** (cutscene nonton YouTube autoplay `8gcRTMr-rlg`), **Fun World Arcade Tetris**, Food Loft, Ice Skating, Miniso, Cafe.
- **Markas / Padepokan PSHT** (`x: 36..45, y: 26..35`): arena latih tanding (semua NPC manusia bisa ditantang fight, termasuk Bu Dewi).
- **3 SPBU Surabaya**: **Pertamina Ngagel**, **Shell Diponegoro**, **BP-AKR Gubeng Raya** (sistem `BBM %` & isi ulang `[E]`).
- **Basecamp Ojol / GoFood STK** (`x: 62..69, y: 39..45`): misi pengantaran GoFood (otomatis jaket & helm hijau + Motor GoFood Hijau, tombol **`Pickup GoFood (GRATIS)`** di menu Warung STK).
- **Padel Club STK**, **Arena Futsal STK 5v5**, **Billiard Hall STK 8-Ball**, **Drag Race Boulevard Selatan**.
- **Pantai Selatan & Laut** (`y: 57..75`): Surfing, Banana Boat, Voli Pantai, Mancing Dermaga, Es Kelapa, Api Unggun, dan berenang bebas di laut.

---

## 4. Fitur Gameplay & Sistem Utama
- **Lalu Lintas Hidup**: 8 kendaraan NPC (mobil & motor dengan pengendara berhelm) melaju tertib di lajur aspal masing-masing (`offRoad=0`). Bisa **`[E] Nebeng`** dan **`[F]`/`[E]`** turun kapan saja.
- **Suara Vibes Lalu Lintas**: SFX kendaraan lewat (`whoosh` + Doppler) dan sesekali klakson pelan (`tin-tin!`) otomatis aktif di luar ruangan.
- **Cuaca Dinamis**: `Cerah`, `Mendung`, `Hujan Deras + Petir`.
- **Siklus Waktu**: `Pagi`, `Siang`, `Sore (Golden Hour)`, `Malam` dengan pencahayaan & lampu malam terang.
- **Rank Sabuk PSHT**: `Polos → Jambon → Hijau → Putih → Sabuk Mori`.
- **Smartphone HP In-Game (`[Tab]` / `📱 HP`)**: 4 tab (`GPS` teleport semua lokasi, `Profil` & Sabuk PSHT, `Outfit` 6 warna baju, `Radio` Live Dangdut FM).
- **Chat In-Game (`[Enter]`)**: `#chat-bar` di kiri bawah + balon chat putih berbingkai oranye di atas karakter (tersinkron real-time saat multiplayer).
- **Multiplayer Real-Time**: WebSocket room via Cloudflare Durable Object (`WorldRoom`) dengan sinkronisasi posisi, outfit, helm GoFood, room, dan balon chat.

---

## 5. Audio Streaming & YouTube IDs
### Live Streaming Radio Dangdut (Icecast/Shoutcast HTTPS)
- **Nuansa FM Bojonegoro**: `https://ssg.streamingmurah.com:8226/stream`
- **Mettaswara DhutKop Remix**: `https://mettaswara.com:8700/mix`
- **Mettaswara Java**: `https://mettaswara.com:8700/java`
- **Suara Soneta**: `https://a2.siar.us/listen/suarasoneta/radio.mp3`
- **MH Swara Radio**: `https://mhsradio.web.id/listen/streaming/radio.mp3`

### YouTube Background Audio (`BG_YT_AUDIO`) & Cinema
- **Masuk Warung STK (Dangdut Koplo, loop)**: `xNi6tgMrVFs`
- **Masuk Katedral HKY (AVE-AVE / Di Lourdes Di Gua, loop)**: `614xLxytOkk`
- **Sholat di Masjid Al-Akbar (Adzan Mekkah)**: `wtxFD8VYGg0`
- **Mengaji di Masjid Al-Akbar (Surat Al-Fatihah, durasi 55d)**: `ZYaZ6Odbx_Y`
- **Grand City XXI Studio 1**: `8gcRTMr-rlg`
