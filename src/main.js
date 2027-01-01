// Warung STK 2.5D Isometric Open World — Main Controller (Outdoors + 4 Interiors + Timed Activities)
import { buildWorldData, WORLD_SIZE, TILE, getZoneAt } from './data/worldData.js';
import { buildInteriorInstance } from './data/interiors.js';
import { createInitialNPCs, createInitialQuests } from './data/npcs.js';
import { getMenuItem, formatRupiah } from './data/menu.js';
import { worldToIso, isoToWorld, clamp, lerp, dist } from './engine/iso.js';
import { sampleLighting, getTimePhase } from './engine/lighting.js';
import { IsoRenderer } from './engine/renderer.js';
import { SoundEngine } from './engine/audio.js';
import { FightEngine } from './engine/fighter.js';
import { PadelEngine } from './engine/padel.js';
import { FutsalEngine } from './engine/futsal.js';
import { TetrisGame } from './engine/tetris.js';
import { BilliardGame } from './engine/billiard.js';
import { DragRaceEngine } from './engine/race.js';
import { BaristaGame, BARISTA_RECIPES } from './engine/barista.js';
import { OrderPovScreen } from './engine/orderPov.js';
import { NetClient } from './engine/net.js';
import { HudManager } from './ui/hud.js';

const canvas = document.getElementById('world-canvas');
const renderer = new IsoRenderer(canvas);
const sound = new SoundEngine();

function getJakartaGameHour() {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour')?.value || 0) % 24;
    const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
    const s = Number(parts.find((p) => p.type === 'second')?.value || 0);
    return h + m / 60 + s / 3600;
  } catch {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  }
}

const initialJakartaHour = getJakartaGameHour();

const state = {
  started: false,
  time: 0,
  gameHour: initialJakartaHour,
  timePhase: getTimePhase(initialJakartaHour),
  timePaused: false,
  timeSpeed: 0,
  soundEnabled: false,
  money: 100000,
  world: buildWorldData(),
  activeInterior: null, // null = outdoor Kampung STK, otherwise interior instance
  transitionAlpha: 0,
  npcs: createInitialNPCs(),
  quests: createInitialQuests(),
  inventory: [],
  particles: [],
  zone: getZoneAt(17.5, 19.0),
  lighting: sampleLighting(initialJakartaHour),
  camera: {
    x: 17.5,
    y: 17.2,
    zoom: 1.05,
    targetZoom: 1.05,
  },
  player: {
    name: 'Kamu',
    bubbleText: '',
    bubbleTimer: 0,
    x: 17.5,
    y: 19.0,
    facing: { x: 0, y: -1 },
    shirt: '#f97316',
    pants: '#1e293b',
    skin: '#deb089',
    hair: '#1c1917',
    isMoving: false,
    sitting: false,
    vehicleId: null,
    hunger: 74,
    energy: 84,
    mood: 76,
    buff: null,
  },
  activity: null, // Active timed activity { type, title, shortLabel, duration, remaining, ... }
  fight: null,
  padel: null,
  futsal: null,
  billiard: null,
  race: null,
  gofood: null,
  weather: 'cerah', // 'cerah' | 'mendung' | 'hujan'
  lightningAlpha: 0,
  lightningTimer: 6,
  fightWins: 0,
  radioOn: false,
  radioStationName: 'Nuansa FM Bojonegoro',
  radioStationUrl: 'https://ssg.streamingmurah.com:8226/stream',
  radioStations: [
    { name: 'Nuansa FM Bojonegoro', tag: 'DANGDUT JATIM', url: 'https://ssg.streamingmurah.com:8226/stream' },
    { name: 'Mettaswara DhutKop Remix', tag: 'KOPLO REMIX', url: 'https://mettaswara.com:8700/mix' },
    { name: 'Mettaswara Java', tag: 'CAMPURSARI', url: 'https://mettaswara.com:8700/java' },
    { name: 'Suara Soneta', tag: 'KLASIK', url: 'https://a2.siar.us/listen/suarasoneta/radio.mp3' },
    { name: 'MH Swara Radio', tag: 'HITS', url: 'https://mhsradio.web.id/listen/streaming/radio.mp3' },
  ],
  traffic: [
    // Main East-West Avenue (y = 20..22: westbound y=20.6, eastbound y=22.1)
    { id: 'tr_1', kind: 'car', color: '#0284c7', accent: '#bae6fd', axis: 'x', x: 10, y: 22.1, dir: 1, speed: 3.1, min: 3, max: 72, facing: { x: 1, y: 0 } },
    { id: 'tr_2', kind: 'car', color: '#dc2626', accent: '#fecaca', axis: 'x', x: 56, y: 20.6, dir: -1, speed: 3.9, min: 3, max: 72, facing: { x: -1, y: 0 } },
    { id: 'tr_3', kind: 'motor', color: '#16a34a', riderShirt: '#15803d', riderHelmet: '#16a34a', axis: 'x', x: 26, y: 22.1, dir: 1, speed: 4.3, min: 3, max: 72, facing: { x: 1, y: 0 } },
    // South Ring Boulevard / Jl. Raya Ngagel (x = 2..60, y = 38..40)
    { id: 'tr_4', kind: 'car', color: '#eab308', accent: '#fef08a', axis: 'x', x: 14, y: 40.1, dir: 1, speed: 3.5, min: 3, max: 59.5, facing: { x: 1, y: 0 } },
    { id: 'tr_5', kind: 'motor', color: '#f97316', riderShirt: '#1e293b', riderHelmet: '#ef4444', axis: 'x', x: 48, y: 38.6, dir: -1, speed: 4.2, min: 3, max: 59.5, facing: { x: -1, y: 0 } },
    // Far-South Ring Road (x = 2..60, y = 54..56)
    { id: 'tr_6', kind: 'car', color: '#6366f1', accent: '#c7d2fe', axis: 'x', x: 18, y: 56.1, dir: 1, speed: 3.6, min: 3, max: 59.5, facing: { x: 1, y: 0 } },
    // North-South Avenues (x = 33..35 & x = 47..49)
    { id: 'tr_7', kind: 'car', color: '#0d9488', accent: '#99f6e4', axis: 'y', x: 47.6, y: 12, dir: 1, speed: 2.9, min: 7, max: 55, facing: { x: 0, y: 1 } },
    { id: 'tr_8', kind: 'motor', color: '#e11d48', riderShirt: '#0369a1', riderHelmet: '#f8fafc', axis: 'y', x: 35.0, y: 46, dir: -1, speed: 4.0, min: 7, max: 55, facing: { x: 0, y: -1 } },
  ],
  keys: new Set(),
  moveTarget: null,
  pendingInteract: null,
  clickMarker: null,
  nearestInteractable: null,
};

// Seed ambient fireflies near Taman Koi pond (outdoors only)
for (let i = 0; i < 14; i++) {
  state.particles.push({
    kind: 'firefly',
    x: 25.5 + Math.random() * 5.2,
    y: 13.4 + Math.random() * 4.4,
    z: 10 + Math.random() * 24,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    phase: Math.random() * Math.PI * 2,
    size: 2.4 + Math.random() * 1.4,
    alpha: 0.8,
    persistent: true,
    outdoorOnly: true,
  });
}

function getActiveMap() {
  return state.activeInterior || state.world;
}

function getActiveNpcs() {
  return state.activeInterior ? state.activeInterior.npcs : state.npcs;
}

// Audio-only YouTube background triggers (STK Dangdut, Adzan, Al-Fatihah)
const BG_YT_AUDIO = {
  dangdut_stk: 'xNi6tgMrVFs', // (DUA JAM NONSTOP) Dangdut Koplo Remix
  adzan: 'wtxFD8VYGg0',       // Adzan Mekkah | Abdul Aziz Zahrani
  al_fatihah: 'ZYaZ6Odbx_Y',  // Surat Al-Fatihah | Mishary Rashid Alafasy
  rohani_hky: '614xLxytOkk',  // AVE-AVE (Di Lourdes Di Gua) — Magnificat Choir
};
const elBgMusicDock = document.getElementById('bg-music-dock');
const elBgMusicTitle = document.getElementById('bg-music-title');
const elBgYtAudio = document.getElementById('bg-yt-audio');
const elRadioAudio = document.getElementById('radio-stream-audio');
let bgYtKind = null;

document.getElementById('btn-bg-music-close')?.addEventListener('click', () => {
  stopBgYouTubeAudio();
  hud.showToast('Musik latar dimatikan.');
});

function playBgYouTubeAudio(kind, label = '') {
  const id = BG_YT_AUDIO[kind];
  if (!id || !elBgYtAudio) return;
  // Stop live radio stream so audio doesn't overlap
  if (state.radioOn) stopRadioStream();
  bgYtKind = kind;
  const shouldLoop = kind === 'dangdut_stk' || kind === 'rohani_hky';
  const loopParams = shouldLoop ? `&loop=1&playlist=${id}` : '';
  elBgYtAudio.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=0${loopParams}&rel=0&playsinline=1`;
  if (elBgMusicTitle) elBgMusicTitle.textContent = label ? `♪ ${label}` : '♪ Musik Lokasi';
  elBgMusicDock?.classList.remove('is-hidden');
  if (label) hud.showToast(`♪ ${label}`);
}

function stopBgYouTubeAudio(onlyKind = null) {
  if (!elBgYtAudio) return;
  if (onlyKind && bgYtKind !== onlyKind) return;
  elBgYtAudio.src = '';
  elBgMusicDock?.classList.add('is-hidden');
  bgYtKind = null;
}

function stopRadioStream() {
  state.radioOn = false;
  if (elRadioAudio) {
    elRadioAudio.pause();
    elRadioAudio.removeAttribute('src');
    elRadioAudio.load();
  }
}

function startRadioStream(station = null) {
  if (station) {
    state.radioStationName = station.name;
    state.radioStationUrl = station.url;
  }
  stopBgYouTubeAudio();
  if (!elRadioAudio) return;
  elRadioAudio.src = state.radioStationUrl;
  elRadioAudio.volume = 0.72;
  state.radioOn = true;
  elRadioAudio.play().catch(() => {
    hud.showToast('Stream radio butuh koneksi / klik play lagi.', 'warn');
  });
  hud.showToast(`📻 Live Radio: ${state.radioStationName}`);
}

function enterInterior(interiorId) {
  const room = buildInteriorInstance(interiorId);
  if (!room) return;
  cancelActivity(false);
  state.activeInterior = room;
  state.player.sitting = false;
  state.player.x = room.spawn.x;
  state.player.y = room.spawn.y;
  state.player.facing = { x: 0, y: -1 };
  state.moveTarget = null;
  state.pendingInteract = null;
  state.camera.x = room.width * 0.5;
  state.camera.y = room.height * 0.52;
  state.camera.targetZoom =
    room.id === 'grand_city'
      ? 0.88
      : room.id === 'warung_stk'
        ? 0.84
        : room.id === 'warung_stk_kenjeran'
          ? 0.8
          : 1.18;
  state.transitionAlpha = 0.85;
  sound.playDoor();
  hud.closeAllModals();
  hud.showToast(`Masuk ke ${room.name}!`);
  if (interiorId === 'warung_stk') {
    playBgYouTubeAudio('dangdut_stk', 'Memutar Dangdut Koplo Warung STK!');
  } else if (interiorId === 'warung_stk_kenjeran') {
    playBgYouTubeAudio('dangdut_stk', 'Memutar Dangdut Koplo Warkop STK Kenjeran!');
  } else if (interiorId === 'katedral_hky') {
    playBgYouTubeAudio('rohani_hky', 'Memutar Nyanyian Rohani Ave Maria — Katedral HKY!');
  }
}

function exitInterior() {
  if (!state.activeInterior) return;
  cancelActivity(false);
  stopBgYouTubeAudio();
  const exitPos = state.activeInterior.exitTo || { x: 17.5, y: 19.0 };
  state.activeInterior = null;
  state.player.sitting = false;
  state.player.x = exitPos.x;
  state.player.y = exitPos.y;
  state.player.facing = { x: 0, y: 1 };
  state.moveTarget = null;
  state.pendingInteract = null;
  state.camera.x = exitPos.x;
  state.camera.y = exitPos.y;
  state.camera.targetZoom = 1.05;
  state.transitionAlpha = 0.85;
  sound.playDoor();
  hud.closeAllModals();
  hud.showToast('Keluar kembali ke Kampung STK!');
}

// Start a visible timed activity (Eating, Playing PS, Praying, Reading, Repairing, Chess, etc.)
function startActivity(config) {
  cancelActivity(false);
  state.moveTarget = null;
  state.pendingInteract = null;
  state.keys.clear();

  if (config.seatPos) {
    state.player.x = config.seatPos.x;
    state.player.y = config.seatPos.y;
  }
  if (config.faceTarget) {
    const dx = config.faceTarget.x - state.player.x;
    const dy = config.faceTarget.y - state.player.y;
    const len = Math.hypot(dx, dy) || 1;
    state.player.facing = { x: dx / len, y: dy / len };
  }
  state.player.sitting = config.sit !== false;

  state.activity = {
    type: config.type,
    title: config.title,
    shortLabel: config.shortLabel,
    subtitle: config.subtitle,
    duration: config.duration,
    remaining: config.duration,
    accentColor: config.accentColor || '#38bdf8',
    foodColor: config.foodColor || '#ea580c',
    stationNum: config.stationNum || null,
    partner: config.partner || null,
    partnerCallouts: config.partnerCallouts || [],
    scorePlayer: 0,
    scorePartner: 0,
    effectTimer: 0.4,
    callouts: config.callouts || [],
    onTickSfx: config.onTickSfx || null,
    onTickExtra: config.onTickExtra || null,
    onComplete: config.onComplete,
  };

  if (config.partner && config.partnerSeatPos) {
    config.partner.x = config.partnerSeatPos.x;
    config.partner.y = config.partnerSeatPos.y;
    config.partner.sitting = true;
    config.partner.playingPs = true;
    config.partner.facing = { x: 1, y: 0 };
  }

  hud.closeAllModals();
  hud.showToast(`Memulai: ${config.title} (${config.duration} detik)`);
}

function releaseActivityPartner(act, bubble = null) {
  if (!act?.partner) return;
  const p = act.partner;
  p.playingPs = false;
  p.sitting = false;
  p.x = p.homeX;
  p.y = p.homeY;
  p.facing = { x: 0.5, y: -0.6 };
  if (bubble) {
    p.bubbleText = bubble;
    p.bubbleTimer = 4.2;
  }
}

function cancelActivity(showMessage = true) {
  if (!state.activity) return;
  const act = state.activity;
  const label = act.title;
  releaseActivityPartner(act, 'Yah udah selesai? Kapan-kapan mabar lagi!');
  state.activity = null;
  state.player.sitting = false;
  if (showMessage) {
    sound.playClick();
    hud.showToast(`Aktivitas "${label}" dihentikan.`);
  }
  if (act.type === 'praying' || act.type === 'reading') {
    stopBgYouTubeAudio();
  }
}

function completeActivity() {
  if (!state.activity) return;
  const act = state.activity;
  state.activity = null;
  state.player.sitting = false;
  // Keep Adzan & Surat Al-Fatihah playing until finished or player leaves Mushola!
  sound.playComplete();
  if (act.onComplete) act.onComplete(act);
}

const SAVE_KEY = 'warung_stk_save_v1';

const BELT_RANKS = [
  { min: 0, name: 'Polos', color: '#e2e8f0' },
  { min: 1, name: 'Jambon', color: '#f472b6' },
  { min: 3, name: 'Hijau', color: '#4ade80' },
  { min: 6, name: 'Putih', color: '#f8fafc' },
  { min: 10, name: 'Sabuk Mori', color: '#facc15' },
];

function getBeltRank(wins = state.fightWins || 0) {
  let rank = BELT_RANKS[0];
  for (const b of BELT_RANKS) {
    if (wins >= b.min) rank = b;
  }
  return rank;
}

function saveGame() {
  try {
    const payload = {
      profileDone: Boolean(state.profileDone),
      name: state.player.name,
      hair: state.player.hair,
      hairStyle: state.player.hairStyle || 'classic',
      skin: state.player.skin,
      shirt: state.player.shirt,
      pants: state.player.pants,
      money: state.money,
      fightWins: state.fightWins || 0,
      weather: state.weather,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (typeof data.money === 'number' && Number.isFinite(data.money)) state.money = Math.max(0, data.money);
    if (typeof data.fightWins === 'number' && data.fightWins >= 0) state.fightWins = data.fightWins;
    if (typeof data.shirt === 'string' && data.shirt.startsWith('#')) state.player.shirt = data.shirt;
    if (typeof data.hair === 'string' && data.hair.startsWith('#')) state.player.hair = data.hair;
    if (['classic', 'spiky', 'long', 'bun', 'curly', 'peci'].includes(data.hairStyle)) state.player.hairStyle = data.hairStyle;
    if (typeof data.skin === 'string' && data.skin.startsWith('#')) state.player.skin = data.skin;
    if (typeof data.pants === 'string' && data.pants.startsWith('#')) state.player.pants = data.pants;
    if (typeof data.name === 'string' && data.name.trim()) state.player.name = data.name.trim().slice(0, 16);
    if (data.profileDone && state.player.name && state.player.name !== 'Kamu') state.profileDone = true;
    if (['cerah', 'mendung', 'hujan'].includes(data.weather)) state.weather = data.weather;
  } catch {
    // ignore corrupted save
  }
}
loadSave();

// === UNIQUE CHARACTER CREATOR SWATCHES (First Visit Onboarding) ===
const CREATOR_OPTIONS = {
  hair: [
    { label: 'Hitam Legam', color: '#1c1917' },
    { label: 'Cokelat Kopi', color: '#5c3a21' },
    { label: 'Pirang Bleaching', color: '#eab308' },
    { label: 'Merah Marun', color: '#991b1b' },
    { label: 'Biru Elektrik', color: '#0284c7' },
    { label: 'Ungu Neon', color: '#9333ea' },
    { label: 'Abu Perak', color: '#94a3b8' },
    { label: 'Hijau Toska', color: '#0d9488' },
  ],
  skin: [
    { label: 'Kuning Langsat', color: '#deb089' },
    { label: 'Cerah', color: '#f1c7a6' },
    { label: 'Sawo Matang', color: '#c68d65' },
    { label: 'Cokelat Manis', color: '#a16b47' },
    { label: 'Gelap Eksotis', color: '#6b4226' },
    { label: 'Pucat', color: '#f7d8c4' },
  ],
  shirt: [
    { label: 'Oranye STK', color: '#f97316' },
    { label: 'Kuning Warkop', color: '#facc15' },
    { label: 'Merah Berani', color: '#dc2626' },
    { label: 'Biru Laut', color: '#0284c7' },
    { label: 'Hijau Ojol', color: '#16a34a' },
    { label: 'Ungu Galaksi', color: '#7c3aed' },
    { label: 'Pink Pastel', color: '#ec4899' },
    { label: 'Hitam Elegan', color: '#18181b' },
  ],
  pants: [
    { label: 'Slate', color: '#1e293b' },
    { label: 'Jeans Biru', color: '#1d4ed8' },
    { label: 'Hitam', color: '#09090b' },
    { label: 'Khaki', color: '#92400e' },
    { label: 'Army', color: '#3f6212' },
    { label: 'Marun', color: '#7f1d1d' },
  ],
};

const HAIR_STYLES = [
  { id: 'classic', label: 'Klasik' },
  { id: 'spiky', label: 'Jabrik' },
  { id: 'long', label: 'Panjang' },
  { id: 'bun', label: 'Cepol' },
  { id: 'curly', label: 'Kribo' },
  { id: 'peci', label: 'Peci' },
];

function getHairSvgMarkup(hStyle, hCol) {
  if (hStyle === 'spiky') {
    return `<path d="M43.5,41.5 A16.5,15.5 0 0,1 76.5,41.5 Z" fill="${hCol}"/><polygon points="43,40 39,26 48,30 48,18 55,27 60,14 65,27 72,18 72,30 81,26 77,40" fill="${hCol}"/>`;
  }
  if (hStyle === 'long') {
    return `<rect x="41" y="37" width="8" height="32" rx="4" fill="${hCol}"/><rect x="71" y="37" width="8" height="32" rx="4" fill="${hCol}"/><path d="M43,42 A17,17 0 0,1 77,42 Z" fill="${hCol}"/>`;
  }
  if (hStyle === 'bun') {
    return `<circle cx="60" cy="23" r="8.5" fill="${hCol}"/><path d="M43.5,42 A16.6,16.6 0 0,1 76.5,42 Z" fill="${hCol}"/>`;
  }
  if (hStyle === 'curly') {
    return `<circle cx="48" cy="35" r="8.5" fill="${hCol}"/><circle cx="55" cy="29" r="9" fill="${hCol}"/><circle cx="64" cy="29" r="9" fill="${hCol}"/><circle cx="71" cy="35" r="8.5" fill="${hCol}"/><circle cx="45" cy="41" r="6.5" fill="${hCol}"/><circle cx="75" cy="41" r="6.5" fill="${hCol}"/>`;
  }
  if (hStyle === 'peci') {
    return `<rect x="43" y="25" width="34" height="16" rx="4" fill="${hCol}"/><rect x="44" y="38.5" width="32" height="3" fill="#facc15"/>`;
  }
  return `<path d="M43.5,42 A16.6,16.6 0 0,1 76.5,42 Z" fill="${hCol}"/>`;
}

function updateHudMiniAvatar() {
  const p = state.player;
  const hair = getHairSvgMarkup(p.hairStyle || 'classic', p.hair || '#1c1917');
  const markup = `<g transform="translate(-20, -10) scale(1.0)">
    <rect x="44" y="58" width="32" height="40" rx="10" fill="${p.shirt || '#f97316'}"/>
    <circle cx="60" cy="43" r="16" fill="${p.skin || '#deb089'}"/>
    ${hair}
    <circle cx="54.5" cy="46" r="2.3" fill="#18181b"/>
    <circle cx="65.5" cy="46" r="2.3" fill="#18181b"/>
  </g>`;
  const svg = document.getElementById('hud-avatar-svg');
  if (svg) svg.innerHTML = markup;
  const heroSvg = document.getElementById('pm-hero-avatar-svg');
  if (heroSvg) heroSvg.innerHTML = markup;
}

function renderProfileModalEditor() {
  const p = state.player;
  const svg = document.getElementById('pm-char-svg');
  if (svg) {
    const hair = getHairSvgMarkup(p.hairStyle || 'classic', p.hair || '#1c1917');
    svg.innerHTML = `
      <ellipse cx="60" cy="124" rx="28" ry="9" fill="rgba(249,115,22,0.28)" stroke="#f97316" stroke-width="2"/>
      <ellipse cx="60" cy="124" rx="22" ry="7" fill="rgba(15,23,42,0.4)"/>
      <rect x="49" y="96" width="9" height="24" rx="4.5" fill="${p.pants || '#1e293b'}"/>
      <rect x="62" y="96" width="9" height="24" rx="4.5" fill="${p.pants || '#1e293b'}"/>
      <rect x="44" y="58" width="32" height="42" rx="10" fill="${p.shirt || '#f97316'}"/>
      <rect x="34" y="62" width="9" height="28" rx="4.5" fill="${p.skin || '#deb089'}"/>
      <rect x="77" y="62" width="9" height="28" rx="4.5" fill="${p.skin || '#deb089'}"/>
      <circle cx="60" cy="43" r="16" fill="${p.skin || '#deb089'}"/>
      ${hair}
      <circle cx="54.5" cy="46" r="2.3" fill="#18181b"/>
      <circle cx="65.5" cy="46" r="2.3" fill="#18181b"/>
    `;
  }
  const nm = document.getElementById('pm-name-preview');
  if (nm) nm.textContent = p.name || 'Kamu';
}

function initProfileModalEditor() {
  const input = document.getElementById('pm-input-name');
  if (input) {
    input.value = state.player.name || '';
    input.oninput = () => {
      const val = input.value.trim();
      const nm = document.getElementById('pm-name-preview');
      if (nm) nm.textContent = val || 'Kamu';
    };
  }
  const styleWrap = document.getElementById('pm-swatches-hair-style');
  if (styleWrap) {
    styleWrap.innerHTML = '';
    HAIR_STYLES.forEach((st) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `creator-pill ${(state.player.hairStyle || 'classic') === st.id ? 'is-active' : ''}`;
      btn.textContent = st.label;
      btn.addEventListener('click', () => {
        state.player.hairStyle = st.id;
        styleWrap.querySelectorAll('.creator-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderProfileModalEditor();
        updateHudMiniAvatar();
      });
      styleWrap.appendChild(btn);
    });
  }
  ['hair', 'skin', 'shirt', 'pants'].forEach((part) => {
    const wrap = document.getElementById(`pm-swatches-${part}`);
    if (!wrap) return;
    wrap.innerHTML = '';
    CREATOR_OPTIONS[part].forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `creator-swatch ${state.player[part] === opt.color ? 'is-active' : ''}`;
      btn.style.background = opt.color;
      btn.title = opt.label;
      btn.addEventListener('click', () => {
        state.player[part] = opt.color;
        wrap.querySelectorAll('.creator-swatch').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderProfileModalEditor();
        updateHudMiniAvatar();
      });
      wrap.appendChild(btn);
    });
  });
  const saveBtn = document.getElementById('btn-save-profile');
  if (saveBtn) {
    saveBtn.onclick = () => {
      const val = input ? input.value.trim() : '';
      if (val) state.player.name = val.slice(0, 16);
      state.profileDone = true;
      saveGame();
      updateHudMiniAvatar();
      hud.updateHud(state);
      hud.closeAllModals();
      sound.playComplete();
      hud.showToast(`Profil disimpan: ${state.player.name}!`, 'success');
    };
  }
  renderProfileModalEditor();
}

function updateCharacterPreview() {
  const setFill = (id, col) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('fill', col);
  };
  const hCol = state.player.hair || '#1c1917';
  const hStyle = state.player.hairStyle || 'classic';
  const hLayer = document.getElementById('pv-hair-layer');
  if (hLayer) {
    hLayer.innerHTML = getHairSvgMarkup(hStyle, hCol);
  }
  setFill('pv-head', state.player.skin);
  setFill('pv-arm-l', state.player.skin);
  setFill('pv-arm-r', state.player.skin);
  setFill('pv-shirt', state.player.shirt);
  setFill('pv-leg-l', state.player.pants);
  setFill('pv-leg-r', state.player.pants);
  updateHudMiniAvatar();
}

function initCharacterCreator() {
  // Returning players skip straight into gameplay!
  if (state.profileDone) {
    state.started = true;
    updateHudMiniAvatar();
    document.getElementById('welcome-overlay')?.classList.add('is-hidden');
    return;
  }
  const styleWrap = document.getElementById('swatches-hair-style');
  if (styleWrap) {
    styleWrap.innerHTML = '';
    if (!state.player.hairStyle) state.player.hairStyle = 'classic';
    HAIR_STYLES.forEach((st) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `creator-pill ${state.player.hairStyle === st.id ? 'is-active' : ''}`;
      btn.textContent = st.label;
      btn.addEventListener('click', () => {
        state.player.hairStyle = st.id;
        styleWrap.querySelectorAll('.creator-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
        updateCharacterPreview();
      });
      styleWrap.appendChild(btn);
    });
  }
  ['hair', 'skin', 'shirt', 'pants'].forEach((part) => {
    const wrap = document.getElementById(`swatches-${part}`);
    if (!wrap) return;
    wrap.innerHTML = '';
    CREATOR_OPTIONS[part].forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `creator-swatch ${state.player[part] === opt.color ? 'is-active' : ''}`;
      btn.style.background = opt.color;
      btn.title = opt.label;
      btn.addEventListener('click', () => {
        state.player[part] = opt.color;
        wrap.querySelectorAll('.creator-swatch').forEach((b) => b.classList.toggle('is-active', b === btn));
        updateCharacterPreview();
      });
      wrap.appendChild(btn);
    });
  });
  updateCharacterPreview();
}
initCharacterCreator();

const PHONE_OUTFITS = [
  { label: 'Oranye STK', color: '#f97316' },
  { label: 'Kuning Sidosermo', color: '#eab308' },
  { label: 'Biru Surabaya', color: '#0284c7' },
  { label: 'Hijau Persebaya', color: '#16a34a' },
  { label: 'Merah Berani', color: '#dc2626' },
  { label: 'Hitam Elegan', color: '#18181b' },
];

const PHONE_GPS = [
  { id: 'home', label: '☕ Warung STK (Sidosermo)' },
  { id: 'stk_kenjeran', label: '🍜 Warkop STK Cabang Kenjeran' },
  { id: 'psht', label: '⚔ Markas / Padepokan PSHT' },
  { id: 'mall', label: '🏬 Grand City Mall Surabaya' },
  { id: 'beach', label: '🏄 Pantai Selatan & Laut' },
  { id: 'padel', label: '🎾 Padel Club STK' },
  { id: 'futsal', label: '⚽ Arena Futsal 5v5' },
  { id: 'masjid', label: '🕌 Masjid Nasional Al-Akbar Surabaya' },
  { id: 'katedral', label: '⛪ Gereja Katedral HKY Surabaya' },
  { id: 'tugu', label: '🗽 Tugu Pahlawan Surabaya' },
  { id: 'gofood', label: '🛵 Basecamp GoFood / Ojol' },
  { id: 'billiard', label: '🎱 Billiard Hall STK (8-Ball)' },
  { id: 'race', label: '🏁 Drag Race Boulevard' },
];

const WORLD_MAP_LANDMARKS = [
  { id: 'home', icon: '☕', name: 'Warung STK', x: 17.5, y: 19.0 },
  { id: 'masjid', icon: '🕌', name: 'Masjid Al-Akbar', x: 56.8, y: 8.6 },
  { id: 'tugu', icon: '🗽', name: 'Tugu Pahlawan', x: 66.5, y: 17.0 },
  { id: 'billiard', icon: '🎱', name: 'Billiard 8-Ball', x: 40.8, y: 17.0 },
  { id: 'mall', icon: '🏬', name: 'Grand City Mall', x: 23.6, y: 33.2 },
  { id: 'psht', icon: '⚔', name: 'Markas PSHT', x: 40.5, y: 33.4 },
  { id: 'padel', icon: '🎾', name: 'Padel Club', x: 54.0, y: 32.6 },
  { id: 'gofood', icon: '🛵', name: 'Basecamp Ojol', x: 64.0, y: 41.5 },
  { id: 'futsal', icon: '⚽', name: 'Futsal 5v5', x: 9.0, y: 49.4 },
  { id: 'stk_kenjeran', icon: '🍜', name: 'STK Kenjeran', x: 41.0, y: 48.8 },
  { id: 'katedral', icon: '⛪', name: 'Katedral HKY', x: 66.5, y: 53.6 },
  { id: 'race', icon: '🏁', name: 'Drag Race', x: 22.0, y: 55.0 },
  { id: 'beach', icon: '🏄', name: 'Pantai Selatan', x: 32.0, y: 60.5 },
];

const GOFOOD_TARGETS = [
  { name: 'Warung STK', x: 17.5, y: 19.0, menuId: 'kopi_hitam_stk', item: 'Kopi Hitam Racik STK' },
  { name: 'Markas PSHT', x: 40.5, y: 33.4, menuId: 'kopi_aren', item: 'Kopi Susu Warkop STK' },
  { name: 'Grand City Mall', x: 23.6, y: 33.2, menuId: 'tahu_kocek', item: 'Tahu Kocek Viral STK' },
  { name: 'Warkop STK Kenjeran', x: 41.0, y: 48.8, menuId: 'es_teh_jumbo', item: 'Es Teh Manis Jumbo' },
  { name: 'Tugu Pahlawan', x: 66.5, y: 17.0, menuId: 'indomie_stk', item: 'Indomie Goreng Telur Kornet' },
  { name: 'Padel Club STK', x: 54.0, y: 32.6, menuId: 'es_milo', item: 'Es Milo Susu STK' },
];

const fight = new FightEngine(sound, (result, oppName) => {
  if (result === 'win') {
    const prevBelt = getBeltRank(state.fightWins).name;
    state.fightWins = (state.fightWins || 0) + 1;
    const newBelt = getBeltRank(state.fightWins).name;
    const reward = fight.opponentReward || 20000;
    state.money += reward;
    state.player.mood = clamp(state.player.mood + 40, 0, 100);
    state.player.buff = { type: 'mood', label: 'Juara Kampung STK!', remaining: 60 };
    saveGame();
    if (newBelt !== prevBelt) {
      hud.showToast(`NAIK SABUK PSHT! Kamu sekarang Sabuk ${newBelt}! +${formatRupiah(reward)}`, 'success');
    } else {
      hud.showToast(`K.O.! Kamu mengalahkan ${oppName}! Sabuk: ${newBelt} · +${formatRupiah(reward)}`, 'success');
    }
  } else {
    state.player.energy = clamp(state.player.energy - 8, 10, 100);
    hud.showToast(`Pertarungan seru lawan ${oppName}! Coba lagi pakai Jurus Terate Emas [L]!`);
  }
  hud.updateFightResult(result, oppName);
});
state.fight = fight;
let lastFightTarget = 'joko';

function buildNpcFighterConfig(npc) {
  const id = npc.id || '';
  let specialName = 'JURUS ANDALAN!';
  let difficulty = 0.52;
  let maxHp = 95;
  let reward = 15000;

  if (id === 'bu_dewi') {
    specialName = 'SENDAL SAKTI EMAK!';
    difficulty = 0.68;
    maxHp = 110;
    reward = 25000;
  } else if (id === 'mbak_rina' || id === 'mhs_tiara' || id === 'patron_nisa' || id === 'patron_sari') {
    specialName = 'JURUS OMELAN MAUT!';
    difficulty = 0.56;
    reward = 18000;
  } else if (id === 'bang_dimas' || id === 'dimas_indoor') {
    specialName = 'WAJAN PANAS STK!';
    difficulty = 0.64;
    maxHp = 110;
    reward = 22000;
  } else if (id === 'pak_rt' || id === 'pak_rt_indoor') {
    specialName = 'STEMPEL RT 04!';
    difficulty = 0.6;
    reward = 20000;
  } else if (id === 'mas_agus' || id === 'agus_indoor') {
    specialName = 'KUNCI PAS PUTAR!';
    difficulty = 0.62;
    reward = 20000;
  } else if (id === 'ojol_doni' || id === 'patron_yanto') {
    specialName = 'TEROBOS ORDERAN!';
    difficulty = 0.58;
    reward = 18000;
  } else if (id === 'raka') {
    specialName = 'SOLO GITAR MAUT!';
    difficulty = 0.56;
    reward = 18000;
  } else if (id === 'bimo_ps' || id === 'dika_ps') {
    specialName = 'JURUS STIK ERROR!';
    difficulty = 0.6;
    reward = 18000;
  } else if (id === 'ustadz_farhan') {
    specialName = 'SABAR & TENANG!';
    difficulty = 0.5;
    reward = 15000;
  }

  return {
    name: npc.name,
    title: `${npc.name} — ${npc.role || 'Warga Kampung STK'}`,
    maxHp,
    giColor: npc.shirt || '#334155',
    beltColor: npc.apron || '#f8fafc',
    accentColor: npc.avatarColor || '#facc15',
    skin: npc.skin || '#e0b08a',
    hair: npc.hair || '#1c1917',
    difficulty,
    specialName,
    reward,
  };
}

const padel = new PadelEngine(sound, (result, oppName, reward) => {
  if (result === 'win') {
    state.money += reward;
    state.player.mood = clamp(state.player.mood + 45, 0, 100);
    state.player.buff = { type: 'mood', label: 'Juara Padel STK!', remaining: 60 };
    hud.showToast(`GAME! Kamu mengalahkan ${oppName} di Padel! Hadiah +${formatRupiah(reward)}`, 'success');
  } else {
    state.player.energy = clamp(state.player.energy - 8, 10, 100);
    hud.showToast(`Pertandingan padel seru lawan ${oppName}! Coba lagi pakai Smash [L]!`);
  }
  hud.updatePadelResult(result);
});
state.padel = padel;
let lastPadelMode = 'rafi';

const futsal = new FutsalEngine(sound, (result, scoreA, scoreB) => {
  if (result === 'win') {
    state.money += 35000;
    state.player.mood = clamp(state.player.mood + 48, 0, 100);
    state.player.buff = { type: 'mood', label: 'Juara Futsal 5v5!', remaining: 60 };
    hud.showToast(`FULL TIME! Tim STK MENANG ${scoreA}–${scoreB}! Hadiah +Rp 35.000`, 'success');
  } else if (result === 'draw') {
    state.money += 15000;
    state.player.mood = clamp(state.player.mood + 30, 0, 100);
    hud.showToast(`FULL TIME! Seri seru ${scoreA}–${scoreB}! Bonus +Rp 15.000`, 'success');
  } else {
    state.player.energy = clamp(state.player.energy - 8, 10, 100);
    hud.showToast(`Match 5v5 selesai (${scoreA}–${scoreB}). Coba lagi bareng Tim STK!`);
  }
  hud.updateFutsalResult();
});
state.futsal = futsal;

function startFutsalMatch() {
  cancelActivity(false);
  dismountVehicle(false);
  state.keys.clear();
  state.moveTarget = null;
  state.pendingInteract = null;
  hud.closeAllModals();
  futsal.start();
  hud.setFutsalMode(true);
}

function exitFutsalMatch() {
  futsal.active = false;
  futsal.keys.clear();
  state.keys.clear();
  hud.setFutsalMode(false);
  hud.showToast('Kembali ke Arena Futsal STK!');
}

const billiard = new BilliardGame(sound, (potted, shots) => {
  const bonus = Math.max(15000, 40000 - shots * 1500);
  state.money += bonus;
  state.player.mood = clamp(state.player.mood + 35, 0, 100);
  saveGame();
  hud.showToast(`Menang Biliar 8-Ball (${potted} bola, ${shots} tembakan)! Hadiah +${formatRupiah(bonus)}`, 'success');
  hud.updateBilliardResult();
});
state.billiard = billiard;

function startBilliardGame() {
  cancelActivity(false);
  dismountVehicle(false);
  state.keys.clear();
  state.moveTarget = null;
  state.pendingInteract = null;
  hud.closeAllModals();
  billiard.start();
  hud.setBilliardMode(true);
}

function exitBilliardGame() {
  billiard.active = false;
  state.keys.clear();
  hud.setBilliardMode(false);
  hud.showToast('Kembali ke Billiard Hall STK!');
}

const race = new DragRaceEngine(sound, (result) => {
  if (result === 'win') {
    state.money += 30000;
    state.player.mood = clamp(state.player.mood + 40, 0, 100);
    saveGame();
    hud.showToast('🏁 Menang Drag Race Boulevard! Hadiah +Rp 30.000', 'success');
  } else {
    state.player.mood = clamp(state.player.mood + 10, 0, 100);
    hud.showToast('🏁 Kalah tipis! Tekan Nitro [L] lebih tepat waktu!');
  }
  hud.updateRaceResult();
});
state.race = race;

function startDragRace() {
  cancelActivity(false);
  dismountVehicle(false);
  state.keys.clear();
  state.moveTarget = null;
  state.pendingInteract = null;
  hud.closeAllModals();
  race.start();
  hud.setRaceMode(true);
}

function exitDragRace() {
  race.active = false;
  race.keys.clear();
  state.keys.clear();
  hud.setRaceMode(false);
  hud.showToast('Kembali ke Boulevard Selatan!');
}

const barista = new BaristaGame(
  sound,
  (servedCustomers, servedItems, earned, penaltyTotal) => {
    state.barista = null;
    canvas.style.cursor = 'default';
    document.body.classList.remove('is-barista');
    state.money = Math.max(0, state.money + earned);
    state.player.mood = clamp(state.player.mood + (earned >= 0 ? 22 : -8), 0, 100);
    saveGame();
    if (earned >= 0) {
      hud.showToast(`Shift Barista selesai! ${servedCustomers} pembeli (${servedItems} menu) · Bersih +${formatRupiah(earned)}`, 'success');
    } else {
      hud.showToast(`Shift selesai! Ganti rugi ${formatRupiah(Math.abs(earned))} (total salah -${formatRupiah(penaltyTotal)})`, 'warn');
    }
  }
);

function startBaristaGame() {
  cancelActivity(false);
  hud.closeAllModals();
  state.keys.clear();
  state.moveTarget = null;
  state.pendingInteract = null;
  state.barista = barista;
  document.body.classList.add('is-barista');
  barista.start();
}

const RECIPE_TO_ITEM = {
  es_teh: 'es_teh_jumbo',
  kopi_hitam: 'kopi_hitam_stk',
  goodday: 'goodday_capp',
  pop_ice: 'pop_ice',
  jossu: 'extrajoss_susu',
  nutrisari: 'nutrisari_jeruk',
  kapal_api: 'kapal_api_mix',
  indomie: 'indomie_stk',
};

const orderPov = new OrderPovScreen(
  sound,
  (recipe) => {
    if (state.money < recipe.price) {
      sound.playClick();
      return false;
    }
    state.money -= recipe.price;
    const mapped = getMenuItem(RECIPE_TO_ITEM[recipe.id]);
    state.inventory.push(
      mapped || {
        id: recipe.id,
        name: recipe.name,
        category: 'Minuman',
        price: recipe.price,
        hunger: recipe.id === 'indomie' ? 46 : 6,
        energy: 28,
        mood: 24,
        buff: null,
        desc: 'Pesanan Warkop STK',
      }
    );
    sound.playCoin();
    saveGame();
    hud.updateHud(state);
    return true;
  },
  () => {
    state.orderPov = null;
    canvas.style.cursor = 'default';
  }
);

function openOrderPov() {
  cancelActivity(false);
  hud.closeAllModals();
  state.keys.clear();
  state.moveTarget = null;
  state.pendingInteract = null;
  state.orderPov = orderPov;
  orderPov.start(state);
}

function restoreGofoodOutfit() {
  if (state.player.savedShirt) {
    state.player.shirt = state.player.savedShirt;
    state.player.savedShirt = null;
  }
  state.player.helmet = null;
  // Remove temporary GoFood scooter if currently riding it
  if (state.player.vehicleId === 'gofood_motor') {
    state.player.vehicleId = null;
  }
  if (state.world.vehicles) {
    state.world.vehicles = state.world.vehicles.filter((v) => v.id !== 'gofood_motor');
  }
}

function startGofoodDelivery() {
  if (state.gofood) {
    hud.showToast(
      state.gofood.pickedUp
        ? `Antar dulu orderan ke ${state.gofood.targetName}!`
        : `Pickup dulu ${state.gofood.itemName} GRATIS di Warung STK!`
    );
    return;
  }
  const dest = GOFOOD_TARGETS[Math.floor(Math.random() * GOFOOD_TARGETS.length)];
  state.gofood = {
    targetName: dest.name,
    menuId: dest.menuId,
    itemName: dest.item,
    pickedUp: false,
    x: dest.x,
    y: dest.y,
    remaining: 120,
    reward: 28000,
  };

  // Equip green Gojek/GoFood driver jacket & helmet!
  if (!state.player.savedShirt) state.player.savedShirt = state.player.shirt;
  state.player.shirt = '#16a34a';
  state.player.helmet = '#16a34a';

  // Spawn & auto-mount green GoFood motorcycle!
  if (!state.activeInterior) {
    state.world.vehicles = (state.world.vehicles || []).filter((v) => v.id !== 'gofood_motor');
    const moto = {
      id: 'gofood_motor',
      name: 'Motor GoFood Hijau',
      kind: 'motor',
      color: '#16a34a',
      isGofood: true,
      x: state.player.x,
      y: state.player.y,
      facing: { x: 1, y: 0 },
      maxSpeed: 8.6,
      fuel: 100,
      radius: 0.45,
    };
    state.world.vehicles.push(moto);
    state.player.vehicleId = moto.id;
  }

  sound.playBell?.();
  hud.showToast(`Order GoFood! Pakai jaket & motor ijo. Pickup GRATIS ${dest.item} di Warung STK → ${dest.name}!`, 'success');
}

function exitNebeng(showMsg = true) {
  const tv = state.player.ridingTraffic;
  if (!tv) return;
  tv.passenger = null;
  state.player.ridingTraffic = null;
  state.player.x = clamp(tv.x, 1.5, WORLD_SIZE - 1.5);
  state.player.y = clamp(tv.y + 0.9, 1.5, WORLD_SIZE - 1.5);
  if (showMsg) {
    sound.playClick();
    hud.showToast('Turun dari tebengan! Makasih bang!');
  }
}

function teleportTo(x, y, camYOffset = -1.5, msg = 'Tiba di lokasi!') {
  if (state.activeInterior) exitInterior();
  if (fight.active) exitPshtFight();
  if (padel.active) exitPadelMatch();
  if (futsal.active) exitFutsalMatch();
  if (billiard.active) exitBilliardGame();
  if (race.active) exitDragRace();
  cancelActivity(false);
  dismountVehicle(false);
  state.player.sitting = false;
  state.player.x = x;
  state.player.y = y;
  state.moveTarget = null;
  state.pendingInteract = null;
  state.camera.x = x;
  state.camera.y = y + camYOffset;
  sound.playClick();
  hud.showToast(msg);
}

function toggleRadioMusic() {
  if (state.radioOn) {
    stopRadioStream();
    hud.showToast('📻 Radio Dangdut FM: OFF');
  } else {
    startRadioStream();
  }
}

function startPadelMatch(mode = 'rafi') {
  lastPadelMode = mode;
  cancelActivity(false);
  dismountVehicle(false);
  state.keys.clear();
  state.moveTarget = null;
  state.pendingInteract = null;
  hud.closeAllModals();
  padel.start(mode);
  hud.setPadelMode(true, padel.opponentName);
}

function exitPadelMatch() {
  padel.active = false;
  padel.keys.clear();
  state.keys.clear();
  hud.setPadelMode(false);
  hud.showToast('Kembali ke Padel Club STK!');
}

function startPshtFight(opponent = 'joko') {
  lastFightTarget = opponent;
  cancelActivity(false);
  dismountVehicle(false);
  state.keys.clear();
  state.moveTarget = null;
  state.pendingInteract = null;
  hud.closeAllModals();
  fight.start(opponent);
  hud.setFightMode(true, fight.opponentName);
}

function exitPshtFight() {
  fight.active = false;
  fight.keys.clear();
  state.keys.clear();
  hud.setFightMode(false);
  hud.showToast(
    state.activeInterior ? `Kembali ke ${state.activeInterior.name}!` : 'Kembali ke Kampung STK!'
  );
}

function getCurrentVehicle() {
  if (!state.player.vehicleId || !state.world.vehicles) return null;
  return state.world.vehicles.find((v) => v.id === state.player.vehicleId) || null;
}

function mountVehicle(v) {
  if (!v || state.activeInterior) return;
  cancelActivity(false);
  state.player.sitting = false;
  state.player.vehicleId = v.id;
  state.player.x = v.x;
  state.player.y = v.y;
  state.moveTarget = null;
  state.pendingInteract = null;
  state.camera.targetZoom = v.kind === 'car' ? 0.78 : 0.88;
  sound.playWrench();
  hud.showToast(`Naik ${v.name}! WASD / Panah buat ngebut, [F] atau [E] buat turun.`);
}

function dismountVehicle(showMsg = true) {
  const v = getCurrentVehicle();
  if (!v) return;
  state.player.vehicleId = null;
  state.player.x = clamp(v.x, 1.5, WORLD_SIZE - 1.5);
  state.player.y = clamp(v.y + 0.9, 1.5, WORLD_SIZE - 1.5);
  state.camera.targetZoom = 1.05;
  if (showMsg) {
    sound.playClick();
    hud.showToast(`Turun dari ${v.name}.`);
  }
}

const elCinemaOverlay = document.getElementById('cinema-overlay');
const elCinemaIframe = document.getElementById('cinema-iframe');
const XXI_YOUTUBE_URL = 'https://www.youtube.com/embed/8gcRTMr-rlg?autoplay=1&rel=0&modestbranding=1&playsinline=1';

function openCinemaCutscene() {
  cancelActivity(false);
  stopBgYouTubeAudio();
  if (state.radioOn) stopRadioStream();
  hud.closeAllModals();
  state.keys.clear();
  elCinemaIframe.src = XXI_YOUTUBE_URL;
  elCinemaOverlay.classList.remove('is-hidden');
  hud.showToast('Selamat menonton di Grand City XXI — Studio 1! 🍿');
}

function closeCinemaCutscene() {
  if (elCinemaOverlay.classList.contains('is-hidden')) return;
  elCinemaOverlay.classList.add('is-hidden');
  elCinemaIframe.src = ''; // Stop video & audio cleanly!
  state.player.mood = clamp(state.player.mood + 45, 0, 100);
  state.player.energy = clamp(state.player.energy + 12, 0, 100);
  state.player.buff = { type: 'mood', label: 'Abis Nonton XXI!', remaining: 60 };
  spawnFloatingText(state.player.x, state.player.y, 'Mood +45!', '#fde047', 58);
  hud.showToast('Selesai nonton di Grand City XXI! Mood +45.', 'success');
}

document.getElementById('btn-cinema-exit').addEventListener('click', closeCinemaCutscene);

const elTetrisOverlay = document.getElementById('tetris-overlay');
const elTScore = document.getElementById('t-score');
const elTHigh = document.getElementById('t-high');
const elTLevel = document.getElementById('t-level');
const elTLines = document.getElementById('t-lines');

const tetris = new TetrisGame(
  document.getElementById('tetris-canvas'),
  document.getElementById('tetris-next'),
  sound,
  (stats) => {
    elTScore.textContent = String(stats.score);
    elTHigh.textContent = String(stats.highScore);
    elTLevel.textContent = String(stats.level);
    elTLines.textContent = String(stats.lines);
  },
  (score) => {
    const bonus = Math.min(30000, Math.floor(score / 100) * 5000);
    if (bonus > 0) {
      state.money += bonus;
      hud.showToast(`Tetris selesai! Skor ${score} — Bonus tiket +${formatRupiah(bonus)}!`, 'success');
    } else {
      hud.showToast(`Game Over! Skor Tetris: ${score}. Ayo coba lagi!`);
    }
  }
);

function openTetrisArcade() {
  cancelActivity(false);
  hud.closeAllModals();
  state.keys.clear();
  elTetrisOverlay.classList.remove('is-hidden');
  tetris.start();
}

function closeTetrisArcade() {
  if (elTetrisOverlay.classList.contains('is-hidden')) return;
  tetris.stop();
  elTetrisOverlay.classList.add('is-hidden');
  state.player.mood = clamp(state.player.mood + 30, 0, 100);
  hud.showToast('Keluar dari mesin Arcade TETRIS Fun World!');
}

document.getElementById('btn-tetris-exit').addEventListener('click', closeTetrisArcade);
document.getElementById('btn-tetris-restart').addEventListener('click', () => {
  sound.playClick();
  tetris.start();
});
document.querySelectorAll('[data-t-act]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const act = btn.getAttribute('data-t-act');
    if (act === 'left') tetris.move(-1);
    else if (act === 'right') tetris.move(1);
    else if (act === 'rotate') tetris.rotate();
    else if (act === 'down') tetris.softDrop();
    else if (act === 'drop') tetris.hardDrop();
  });
});

// === LIVE REAL-TIME SURABAYA WEATHER (Open-Meteo, free, no API key!) ===
function mapWmoToWeather(code) {
  if (code <= 1) return { mode: 'cerah', label: 'Cerah' };
  if (code === 2 || code === 3 || code === 45 || code === 48) return { mode: 'mendung', label: 'Mendung' };
  return { mode: 'hujan', label: 'Hujan' };
}

async function fetchSurabayaWeather(showToast = false) {
  try {
    const res = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=-7.2575&longitude=112.7521&current=weather_code,temperature_2m&timezone=Asia%2FJakarta'
    );
    if (!res.ok) return;
    const data = await res.json();
    const cur = data?.current;
    if (!cur) return;
    const mapped = mapWmoToWeather(Number(cur.weather_code ?? 0));
    state.weather = mapped.mode;
    state.weatherLabel = `${mapped.label} · Surabaya`;
    if (typeof cur.temperature_2m === 'number') state.weatherTempC = cur.temperature_2m;
    hud.updateHud(state);
    if (showToast) {
      const t = typeof state.weatherTempC === 'number' ? ` ${Math.round(state.weatherTempC)}°C` : '';
      hud.showToast(`Cuaca asli Surabaya:${t} ${mapped.label}`);
    }
  } catch {
    // offline fallback: keep current weather silently
  }
}

const hud = new HudManager({
  onStartGame(chosenName = '') {
    if (chosenName) {
      state.player.name = chosenName.slice(0, 16);
      state.profileDone = true;
      saveGame();
    }
    state.started = true;
    sound.setEnabled(true);
    state.soundEnabled = true;
    sound.playClick();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    hud.showToast(`Selamat datang di Warung STK, ${state.player.name}!`);
  },
  onSetTime(hour) {
    state.gameHour = hour;
    state.timePhase = getTimePhase(hour);
    state.lighting = sampleLighting(hour);
    sound.playClick();
    const labels = { 8: 'Pagi Cerah', 12.5: 'Siang Hangat', 17.1: 'Senja Golden Hour', 20.5: 'Malam Syahdu' };
    hud.showToast(`Suasana berganti ke ${labels[hour] || 'Waktu Baru'}`);
  },
  onToggleTimePause() {
    state.timePaused = !state.timePaused;
    sound.playClick();
  },
  onToggleSound() {
    state.soundEnabled = sound.toggle();
  },
  onCycleWeather() {
    const order = ['cerah', 'mendung', 'hujan'];
    const next = order[(order.indexOf(state.weather) + 1) % order.length];
    state.weather = next;
    saveGame();
    sound.playClick();
    const label = next === 'hujan' ? 'Hujan Deras + Petir' : next === 'mendung' ? 'Mendung Teduh' : 'Cerah';
    hud.showToast(`Cuaca berubah: ${label}`);
  },
  onTogglePhone() {
    sound.playClick();
    const el = document.getElementById('phone-overlay');
    if (el && !el.classList.contains('is-hidden')) {
      hud.closePhone();
    } else {
      hud.openPhone(state, PHONE_GPS, getBeltRank(), PHONE_OUTFITS);
    }
  },
  onToggleProfileModal() {
    sound.playClick();
    const el = document.getElementById('profile-modal');
    if (el && !el.classList.contains('is-hidden')) {
      hud.closeAllModals();
    } else {
      hud.closeAllModals();
      initProfileModalEditor();
      el?.classList.remove('is-hidden');
    }
  },
  onOpenProfileEditTab() {
    initProfileModalEditor();
  },
  onToggleWorldMap() {
    sound.playClick();
    const el = document.getElementById('world-map-modal');
    if (el && !el.classList.contains('is-hidden')) {
      hud.closeWorldMap();
    } else {
      hud.openWorldMap(state, WORLD_MAP_LANDMARKS);
    }
  },
  onWorldMapTeleportCoord(wx, wy) {
    const safe = findNearestOutdoorWalkable(wx, wy);
    const zone = getZoneAt(safe.x, safe.y);
    teleportTo(safe.x, safe.y, -1.2, `📍 Berpindah ke ${zone.name}!`);
  },
  onRefreshPhone() {
    hud.renderPhone(state, PHONE_GPS, getBeltRank(), PHONE_OUTFITS);
  },
  onPhoneTeleport(id) {
    if (id === 'home') this.onTeleportHome();
    else if (id === 'psht') this.onTeleportPsht();
    else if (id === 'mall') this.onTeleportMall();
    else if (id === 'beach') this.onTeleportBeach();
    else if (id === 'padel') this.onTeleportPadel();
    else if (id === 'futsal') this.onTeleportFutsal();
    else if (id === 'masjid') teleportTo(56.8, 8.6, -2.5, 'Tiba di Masjid Nasional Al-Akbar Surabaya! Tekan [E] masuk!');
    else if (id === 'katedral') teleportTo(66.5, 53.6, -2.0, 'Tiba di Gereja Katedral HKY Surabaya! Tekan [E] masuk!');
    else if (id === 'tugu') teleportTo(66.5, 17.0, -2.5, 'Tiba di Tugu Pahlawan Surabaya! Tekan [E] foto bareng!');
    else if (id === 'stk_kenjeran') teleportTo(41.0, 48.8, -1.8, 'Tiba di Warkop STK Cabang Kenjeran (Jl. Kenjeran No. 329)! Tekan [E] masuk!');
    else if (id === 'gofood') teleportTo(64.0, 41.5, -1.0, 'Tiba di Basecamp GoFood / Ojol STK! Tekan [E] ambil orderan!');
    else if (id === 'billiard') teleportTo(40.8, 17.0, -1.2, 'Tiba di Billiard Hall STK! Tekan [E] main 8-Ball!');
    else if (id === 'race') teleportTo(22.0, 55.0, 0, 'Tiba di Trek Drag Race Boulevard Selatan! Tekan [E] mulai balap!');
  },
  onSetOutfit(color, label) {
    state.player.shirt = color;
    saveGame();
    sound.playClick();
    hud.showToast(`Outfit diganti: ${label}`);
  },
  onToggleRadio() {
    toggleRadioMusic();
  },
  onSelectRadioStation(station) {
    startRadioStream(station);
  },
  onCancelGofood() {
    state.gofood = null;
    restoreGofoodOutfit();
    sound.playClick();
    hud.showToast('Orderan GoFood dibatalkan. Jaket kembali seperti semula.');
  },
  onPickupGofood(menuId) {
    if (!state.gofood || state.gofood.menuId !== menuId) return;
    state.gofood.pickedUp = true;
    sound.playCoin();
    hud.closeAllModals();
    hud.showToast(`Orderan ${state.gofood.itemName} sudah di-pickup GRATIS! Antar ke ${state.gofood.targetName}!`, 'success');
  },
  onBilliardExit() {
    exitBilliardGame();
  },
  onBilliardRematch() {
    billiard.start();
    hud.setBilliardMode(true);
  },
  onBilliardAction(act) {
    if (act === 'left') billiard.aimAngle -= 0.1;
    else if (act === 'right') billiard.aimAngle += 0.1;
    else if (act === 'shoot') billiard.shootAt(billiard.aimAngle, 0.9);
  },
  onRaceExit() {
    exitDragRace();
  },
  onRaceRematch() {
    race.start();
    hud.setRaceMode(true);
  },
  onRaceVirtualInput(act, pressed) {
    race.setVirtualInput(act, pressed);
  },
  onBaristaExit() {
    barista.stop();
    hud.closeBarista();
    hud.showToast('Shift Barista ditutup.');
  },
  onBaristaServe(recipeId) {
    const ok = barista.serve(recipeId);
    if (!ok) hud.showToast('Ups, salah racik! Cek pesanan pelanggan.', 'warn');
  },
  onZoom(delta) {
    state.camera.targetZoom = clamp(state.camera.targetZoom + delta, 0.62, 1.65);
    sound.playClick();
  },
  onTeleportHome() {
    if (fight.active) {
      exitPshtFight();
      return;
    }
    if (state.activeInterior) {
      exitInterior();
      return;
    }
    cancelActivity(false);
    dismountVehicle(false);
    state.player.sitting = false;
    state.player.x = 17.5;
    state.player.y = 19.0;
    state.moveTarget = null;
    state.pendingInteract = null;
    sound.playClick();
    hud.showToast('Kembali ke halaman Warkop STK!');
  },
  onTeleportPsht() {
    if (state.activeInterior) exitInterior();
    if (fight.active) exitPshtFight();
    cancelActivity(false);
    dismountVehicle(false);
    state.player.sitting = false;
    state.player.x = 40.5;
    state.player.y = 33.4;
    state.moveTarget = null;
    state.pendingInteract = null;
    state.camera.x = 40.5;
    state.camera.y = 31.5;
    sound.playClick();
    hud.showToast('Tiba di Markas / Padepokan PSHT! Injak arena atau ngobrol Mas Joko buat Fight!');
  },
  onTeleportMall() {
    if (state.activeInterior) exitInterior();
    if (fight.active) exitPshtFight();
    cancelActivity(false);
    dismountVehicle(false);
    state.player.sitting = false;
    state.player.x = 23.6;
    state.player.y = 33.2;
    state.moveTarget = null;
    state.pendingInteract = null;
    state.camera.x = 23.6;
    state.camera.y = 30.8;
    sound.playClick();
    hud.showToast('Tiba di Grand City Mall Surabaya! Masuk lewat pintu kaca biru untuk Bioskop, Food Loft & Ice Skating!');
  },
  onTeleportBeach() {
    if (state.activeInterior) exitInterior();
    if (fight.active) exitPshtFight();
    if (padel.active) exitPadelMatch();
    cancelActivity(false);
    dismountVehicle(false);
    state.player.sitting = false;
    state.player.x = 32.0;
    state.player.y = 60.5;
    state.moveTarget = null;
    state.pendingInteract = null;
    state.camera.x = 32.0;
    state.camera.y = 62.5;
    state.camera.targetZoom = 0.88;
    sound.playClick();
    hud.showToast('Tiba di Pantai Selatan yang luas! Ada Surfing, Banana Boat, Voli Pantai, Mancing Dermaga & Es Kelapa!');
  },
  onTeleportPadel() {
    if (state.activeInterior) exitInterior();
    if (fight.active) exitPshtFight();
    if (padel.active) exitPadelMatch();
    if (futsal.active) exitFutsalMatch();
    cancelActivity(false);
    dismountVehicle(false);
    state.player.sitting = false;
    state.player.x = 54.0;
    state.player.y = 32.6;
    state.moveTarget = null;
    state.pendingInteract = null;
    state.camera.x = 54.0;
    state.camera.y = 29.8;
    state.camera.targetZoom = 1.02;
    sound.playClick();
    hud.showToast('Tiba di Padel Club STK! Injak lapangan biru atau ngobrol Rafi/Vina untuk main Padel!');
  },
  onTeleportFutsal() {
    if (state.activeInterior) exitInterior();
    if (fight.active) exitPshtFight();
    if (padel.active) exitPadelMatch();
    if (futsal.active) exitFutsalMatch();
    cancelActivity(false);
    dismountVehicle(false);
    state.player.sitting = false;
    state.player.x = 9.0;
    state.player.y = 49.4;
    state.moveTarget = null;
    state.pendingInteract = null;
    state.camera.x = 9.0;
    state.camera.y = 47.2;
    state.camera.targetZoom = 0.98;
    sound.playClick();
    hud.showToast('Tiba di Arena Futsal STK! Injak lapangan hijau atau ngobrol Coach Andi untuk match 5v5!');
  },
  onFutsalExit() {
    exitFutsalMatch();
  },
  onFutsalRematch() {
    futsal.start();
    hud.setFutsalMode(true);
  },
  onFutsalVirtualInput(action, pressed) {
    futsal.setVirtualInput(action, pressed);
  },
  onPadelExit() {
    exitPadelMatch();
  },
  onPadelRematch() {
    padel.start(lastPadelMode);
    hud.setPadelMode(true, padel.opponentName);
  },
  onPadelVirtualInput(action, pressed) {
    padel.setVirtualInput(action, pressed);
  },
  onExitVehicle() {
    if (state.player.ridingTraffic) exitNebeng(true);
    else dismountVehicle(true);
  },
  onFightExit() {
    exitPshtFight();
  },
  onFightRematch() {
    fight.start(lastFightTarget);
    hud.setFightMode(true, fight.opponentName);
  },
  onFightVirtualInput(action, pressed) {
    fight.setVirtualInput(action, pressed);
  },
  onToggleBag() {
    sound.playClick();
    if (!document.getElementById('modal-bag').classList.contains('is-hidden')) {
      hud.closeAllModals();
    } else {
      hud.openBagModal(state);
    }
  },
  onToggleQuests() {
    sound.playClick();
    if (!document.getElementById('modal-quests').classList.contains('is-hidden')) {
      hud.closeAllModals();
    } else {
      hud.openQuestModal(state);
    }
  },
  onStandUp() {
    state.player.sitting = false;
    sound.playClick();
  },
  onCancelActivity() {
    cancelActivity(true);
  },
  onRefreshMenu() {
    hud.openMenuModal(state);
  },
  onOrderFood(itemId, mode) {
    const item = getMenuItem(itemId);
    if (!item) return;
    if (state.money < item.price) {
      hud.showToast('Uang di dompet belum cukup! Bantu Mas Agus di Bengkel untuk dapat uang tambahan.', 'warn');
      return;
    }

    state.money -= item.price;
    sound.playSizzle();

    if (state.quests.visit_stk.status !== 'done') {
      state.quests.visit_stk.status = 'done';
      state.money += state.quests.visit_stk.reward;
      spawnFloatingText(state.player.x, state.player.y, '+Rp 10.000 Misi Selesai!', '#86efac', 68);
      hud.showToast('Misi selesai: Cicipi Hidangan Warung STK! (+Rp 10.000)', 'success');
    }

    if (mode === 'dine') {
      const seatPos =
        state.activeInterior?.id === 'warung_stk'
          ? { x: 2.6, y: 6.2 }
          : state.activeInterior?.id === 'warung_stk_kenjeran'
            ? { x: 7.6, y: 7.5 }
            : { x: 17.6, y: 18.1 };
      startEatingActivity(item, seatPos);
    } else {
      state.inventory.push(item);
      sound.playCoin();
      hud.openMenuModal(state);
      hud.showToast(`${item.name} dibungkus & masuk ke Tas!`);
    }
  },
  onConsumeBagItem(index) {
    const item = state.inventory[index];
    if (!item) return;
    state.inventory.splice(index, 1);
    hud.closeAllModals();
    startEatingActivity(item, null);
  },
  onDialogueChoice(speaker, action) {
    sound.playClick();
    if (action === 'close') {
      hud.closeDialogue();
      return;
    }
    if (action === 'open_menu') {
      openOrderPov();
      return;
    }
    if (action.startsWith('buy_')) {
      const itemId = action.slice(4);
      const item = getMenuItem(itemId);
      if (item) {
        if (state.money < item.price) {
          hud.showToast(`Uang kurang! Butuh ${formatRupiah(item.price)} untuk ${item.name}.`, 'warn');
          return;
        }
        state.money -= item.price;
        sound.playCoin();
        hud.closeDialogue();
        const seat = state.activeInterior?.id === 'warung_stk_kenjeran' ? { x: 7.6, y: 5.3 } : null;
        startEatingActivity(item, seat);
        saveGame();
      }
      return;
    }
    if (action === 'story_stk') {
      hud.openDialogue(speaker, {
        text: 'Warung STK berdiri dari satu gerobak sederhana di pojok Jalan Kenangan. Sekarang di dalam sudah ada ruang makan indoor dan Pojok Rental PS juga lho! Masuk aja lewat pintu kanan.',
        choices: [
          { label: 'Keren! Aku mau lihat menu', action: 'open_menu', primary: true },
          { label: 'Mantap, Bang Dimas!', action: 'close' },
        ],
      });
      return;
    }
    if (action === 'gossip_stk') {
      hud.openDialogue(speaker, {
        text: 'Mas Agus di Bengkel barat lagi pengen Kopi Susu Warkop STK kita, dan di dalam bengkelnya kamu bisa bantu servis motor buat cari tambahan uang main Playbox!',
        choices: [{ label: 'Siap, aku cek ke sana!', action: 'close', primary: true }],
      });
      return;
    }
    if (action === 'accept_agus_quest') {
      state.quests.agus_coffee.status = 'active';
      hud.closeDialogue();
      hud.showToast('Misi diterima: Belikan 1 Kopi Susu Warkop STK (Bungkus) untuk Mas Agus!');
      return;
    }
    if (action === 'complete_agus_quest') {
      const idx = state.inventory.findIndex((i) => i.id === 'kopi_aren');
      if (idx >= 0) {
        state.inventory.splice(idx, 1);
        state.quests.agus_coffee.status = 'done';
        state.money += state.quests.agus_coffee.reward;
        sound.playCoin();
        spawnFloatingText(speaker.x, speaker.y, '+Rp 25.000', '#86efac');
        hud.closeDialogue();
        hud.showToast('Misi selesai! Mas Agus sangat senang dengan Kopi STK (+Rp 25.000)', 'success');
      }
      return;
    }
    if (action === 'accept_ronda_quest') {
      state.quests.ronda_night.status = 'active';
      hud.closeDialogue();
      hud.showToast('Dekati Kentongan bambu di sebelah Pos Ronda lalu tekan E!');
      return;
    }
    if (action === 'play_guitar') {
      sound.playGuitarChord();
      for (let i = 0; i < 6; i++) {
        state.particles.push({
          kind: 'note',
          x: speaker.x + (Math.random() - 0.5) * 0.7,
          y: speaker.y + (Math.random() - 0.5) * 0.7,
          z: 36 + i * 4,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          vz: 14 + Math.random() * 8,
          size: 13 + Math.random() * 4,
          alpha: 1,
          life: 1.7,
          maxLife: 1.7,
          outdoorOnly: true,
        });
      }
      hud.closeDialogue();
      hud.showToast('♪ Raka memetik nada akustik hangat di Taman Gang...');
      return;
    }
    if (action === 'pet_cat') {
      petCat(speaker);
      hud.closeDialogue();
      return;
    }
    if (action === 'fight_joko') {
      startPshtFight('joko');
      return;
    }
    if (action === 'fight_bagus') {
      startPshtFight('bagus');
      return;
    }
    if (action === 'fight_npc') {
      startPshtFight(buildNpcFighterConfig(speaker));
      return;
    }
    if (action === 'padel_rafi') {
      startPadelMatch('rafi');
      return;
    }
    if (action === 'padel_vina') {
      startPadelMatch('vina');
      return;
    }
    if (action === 'start_futsal_now') {
      startFutsalMatch();
      return;
    }
    if (action === 'ps_solo_1' || action === 'ps_solo_2') {
      const station = findPsStation(action === 'ps_solo_1' ? 1 : 2);
      hud.closeDialogue();
      if (station) startPsSession(station, null);
      return;
    }
    if (action === 'mabar_bimo' || action === 'ps_mabar_bimo_1' || action === 'ps_mabar_bimo_2') {
      const num = action.endsWith('_2') ? 2 : 1;
      const station = findPsStation(num);
      const bimo = getActiveNpcs().find((n) => n.id === 'bimo_ps');
      hud.closeDialogue();
      if (station && bimo) startPsSession(station, bimo);
      return;
    }
    if (action === 'mabar_dika' || action === 'ps_mabar_dika_1' || action === 'ps_mabar_dika_2') {
      const num = action.endsWith('_1') ? 1 : 2;
      const station = findPsStation(num);
      const dika = getActiveNpcs().find((n) => n.id === 'dika_ps');
      hud.closeDialogue();
      if (station && dika) startPsSession(station, dika);
      return;
    }
  },
});

function findPsStation(stationNum) {
  const map = getActiveMap();
  return (
    map.props.find((p) => (p.type === 'playbox_table' || p.type === 'ps_station') && p.stationNum === stationNum) ||
    map.props.find((p) => p.type === 'playbox_table' || p.type === 'ps_station')
  );
}

function startPsSession(station, partnerNpc = null) {
  const isPro = partnerNpc?.id === 'dika_ps';
  const cost = isPro ? 6000 : 5000;
  if (state.money < cost) {
    hud.showToast(`Biaya main PS ${formatRupiah(cost)}! Bantu Mas Agus di Bengkel untuk dapat uang tambahan.`, 'warn');
    return;
  }

  state.money -= cost;
  sound.playPsBlip();

  const duration = partnerNpc ? (isPro ? 15 : 14) : 12;
  const winReward = isPro ? 15000 : 10000;

  const mejaLabel = station.stationNum === 1 ? 'Playbox A' : 'Playbox B';
  startActivity({
    type: 'playing_ps',
    title: partnerNpc ? `Mabar ${mejaLabel} vs ${partnerNpc.name}` : `Main ${mejaLabel} (Solo)`,
    shortLabel: partnerNpc ? `Mabar vs ${partnerNpc.name}` : `Main ${mejaLabel}`,
    subtitle: partnerNpc
      ? `Skor Live: Kamu 0 – 0 ${partnerNpc.name} · 2P Mabar di Meja Warkop!`
      : 'Main Playbox langsung di meja Warkop STK · Mood +38',
    duration,
    accentColor: partnerNpc ? '#818cf8' : '#38bdf8',
    seatPos: station.seatPos,
    partner: partnerNpc,
    partnerSeatPos: partnerNpc ? station.partnerSeatPos : null,
    faceTarget: station.faceTarget,
    stationNum: station.stationNum,
    callouts: partnerNpc
      ? ['GOL!! ⚽', 'Awas offside!', 'Skill dewa nih!', 'Jangan sleding woi!', 'GG bro!']
      : ['GOL!! ⚽', 'OPER SINI!', 'NICE SAVE!', 'COMBO x5!', 'GG BANG!'],
    partnerCallouts: isPro
      ? ['Heh lumayan juga!', 'Rasain tendangan pisang! ⚽', 'Awas serangan balik!', 'Stikku panas nih!']
      : ['Woi curang stikku error!', 'Balas gol nih! ⚽', 'Jangan cepet-cepet dong!', 'Seru banget mabar!'],
    onTickSfx: () => sound.playPsBlip(),
    onTickExtra: (act) => {
      if (!act.partner) return;
      // Dynamic live goals during the 2P match!
      const roll = Math.random();
      if (roll < 0.36) {
        act.scorePlayer += 1;
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, `GOL!! (${act.scorePlayer}-${act.scorePartner})`, '#fde047', 96);
      } else if (roll < (isPro ? 0.64 : 0.56)) {
        act.scorePartner += 1;
        spawnFloatingText(act.partner.x, act.partner.y, `GOL ${act.partner.name}! ⚽`, '#fb7185', 80);
      }
      act.subtitle = `Skor Live: Kamu ${act.scorePlayer} – ${act.scorePartner} ${act.partner.name} · 2P Mabar Seru!`;
    },
    onComplete(act) {
      if (act.partner) {
        // Ensure exciting final score
        if (act.scorePlayer === 0 && act.scorePartner === 0) act.scorePlayer = 2;
        const pScore = act.scorePlayer;
        const nScore = act.scorePartner;
        const name = act.partner.name;

        let postBubble = 'GG bro, kapan-kapan mabar lagi!';
        if (pScore > nScore) {
          state.money += winReward;
          state.player.mood = clamp(state.player.mood + 50, 0, 100);
          state.player.buff = { type: 'mood', label: `Juara Mabar vs ${name}!`, remaining: 55 };
          sound.playCoin();
          spawnFloatingText(state.player.x, state.player.y, `MENANG ${pScore}-${nScore}! +${formatRupiah(winReward)}`, '#86efac', 64);
          postBubble = `Wah kalah ${pScore}-${nScore}! Mantap mainmu bro!`;
          hud.showToast(`Menang Mabar PS ${pScore}–${nScore} lawan ${name}! Dapat hadiah ${formatRupiah(winReward)}!`, 'success');
        } else if (pScore === nScore) {
          state.money += 5000;
          state.player.mood = clamp(state.player.mood + 45, 0, 100);
          state.player.buff = { type: 'mood', label: 'Duel Sengit PS!', remaining: 45 };
          sound.playCoin();
          spawnFloatingText(state.player.x, state.player.y, `SERI ${pScore}-${nScore}! +Rp 5.000`, '#fde047', 64);
          postBubble = `Imbang ${pScore}-${nScore}! Rematch abis ini ya!`;
          hud.showToast(`Duel Mabar sengit berakhir seri ${pScore}–${nScore} lawan ${name}! (+Rp 5.000)`, 'success');
        } else {
          state.player.mood = clamp(state.player.mood + 40, 0, 100);
          spawnFloatingText(state.player.x, state.player.y, `Kalah tipis ${pScore}-${nScore}! Mood +40`, '#38bdf8', 64);
          postBubble = `Haha menang ${nScore}-${pScore}! Ayo balas lagi nanti!`;
          hud.showToast(`Mabar seru lawan ${name} selesai (${pScore}–${nScore})! Mood +40!`);
        }

        releaseActivityPartner(act, postBubble);
      } else {
        state.player.mood = clamp(state.player.mood + 38, 0, 100);
        state.player.buff = { type: 'mood', label: 'Juara PS STK!', remaining: 45 };
        spawnFloatingText(state.player.x, state.player.y, 'MENANG 3-1! Mood +38', '#38bdf8', 54);
        hud.showToast('Sesi Main PS selesai! Kamu menang 3-1 di Rental PS Warung STK!', 'success');
      }

      state.player.energy = clamp(state.player.energy - 6, 5, 100);

      if (state.quests.play_ps_stk.status !== 'done') {
        state.quests.play_ps_stk.status = 'done';
        state.money += state.quests.play_ps_stk.reward;
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, '+Rp 12.000 Misi PS!', '#86efac', 88);
        hud.showToast('Misi selesai: Main PS di Dalam Warung STK! (+Rp 12.000)', 'success');
      }
    },
  });
}

function startEatingActivity(item, seatPos) {
  startActivity({
    type: 'eating',
    title: `Menyantap ${item.name}`,
    shortLabel: 'Makan',
    subtitle: `Menikmati hidangan hangat · Kenyang +${item.hunger}, Energi +${item.energy}`,
    duration: 8,
    accentColor: '#f97316',
    foodColor: item.color,
    seatPos,
    callouts: ['Nyam~ Enak!', 'Gurih banget!', 'Mantap pol!'],
    onTickSfx: () => {
      sound.playEat();
      state.particles.push({
        kind: 'steam',
        x: state.player.x,
        y: state.player.y,
        z: 18,
        vx: 0.06,
        vy: -0.04,
        vz: 15,
        size: 3.5,
        alpha: 0.9,
        life: 1.2,
        maxLife: 1.2,
      });
    },
    onComplete() {
      state.player.hunger = clamp(state.player.hunger + item.hunger, 0, 100);
      state.player.energy = clamp(state.player.energy + item.energy, 0, 100);
      state.player.mood = clamp(state.player.mood + (item.mood || 15), 0, 100);
      if (item.buff) {
        state.player.buff = {
          type: item.buff.type,
          label: item.buff.label,
          remaining: item.buff.duration,
        };
      }
      spawnFloatingText(state.player.x, state.player.y, `Kenyang +${item.hunger}!`, '#fde047', 52);
      hud.showToast(`Selesai menyantap ${item.name}! Perut kenyang & bertenaga.`, 'success');
    },
  });
}

function petCat(cat) {
  sound.playMeow();
  cat.bubbleText = 'Prrrr~ ♥';
  cat.bubbleTimer = 3.2;
  state.player.energy = clamp(state.player.energy + 6, 0, 100);
  state.player.mood = clamp(state.player.mood + 10, 0, 100);
  for (let i = 0; i < 5; i++) {
    state.particles.push({
      kind: 'heart',
      x: cat.x + (Math.random() - 0.5) * 0.5,
      y: cat.y + (Math.random() - 0.5) * 0.5,
      z: 18 + i * 3,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      vz: 15 + Math.random() * 7,
      size: 12 + Math.random() * 4,
      alpha: 1,
      life: 1.4,
      maxLife: 1.4,
    });
  }

  const q = state.quests.pet_cats;
  if (q.status !== 'done' && !q.progress.includes(cat.id)) {
    q.progress.push(cat.id);
    if (q.progress.length >= 2) {
      q.status = 'done';
      state.money += q.reward;
      sound.playCoin();
      spawnFloatingText(cat.x, cat.y, '+Rp 15.000', '#86efac');
      hud.showToast('Misi selesai: Sahabat Kucing Kampung! Oyen & Mochi suka kamu (+Rp 15.000)', 'success');
    } else {
      hud.showToast(`Kamu mengelus ${cat.name}! (${q.progress.length}/2 kucing kampung)`);
    }
  } else {
    hud.showToast(`${cat.name} mendengkur bahagia!`);
  }
}

function spawnFloatingText(x, y, text, color = '#fef08a', zStart = 46) {
  state.particles.push({
    kind: 'text',
    x,
    y,
    z: zStart,
    vx: 0,
    vy: 0,
    vz: 18,
    text,
    color,
    alpha: 1,
    life: 1.8,
    maxLife: 1.8,
    indoorOnly: Boolean(state.activeInterior),
    outdoorOnly: !state.activeInterior,
  });
}

// Outdoor-only walkability check & nearest safe tile finder for World Map fast travel
function isOutdoorPointWalkable(nx, ny) {
  if (nx < 1.5 || ny < 1.5 || nx > WORLD_SIZE - 1.5 || ny > WORLD_SIZE - 1.5) return false;
  const map = state.world;
  const t = map.tiles[Math.floor(ny)]?.[Math.floor(nx)];
  if (t === TILE.WATER) return false;
  for (const b of map.buildings || []) {
    if (!b.collidable) continue;
    const pad = 0.35;
    if (nx >= b.x - pad && nx <= b.x + b.w + pad && ny >= b.y - pad && ny <= b.y + b.h + pad) {
      return false;
    }
  }
  for (const p of map.props) {
    if (!p.collidable || p.collected) continue;
    const minDist = (p.radius || 0.32) + 0.25;
    if (dist(nx, ny, p.x, p.y) < minDist) return false;
  }
  return true;
}

function findNearestOutdoorWalkable(wx, wy) {
  const cx = clamp(wx, 1.5, WORLD_SIZE - 1.5);
  const cy = clamp(wy, 1.5, WORLD_SIZE - 1.5);
  if (isOutdoorPointWalkable(cx, cy)) return { x: cx, y: cy };
  for (let r = 0.8; r <= 7.5; r += 0.8) {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const tx = cx + Math.cos(ang) * r;
      const ty = cy + Math.sin(ang) * r;
      if (isOutdoorPointWalkable(tx, ty)) return { x: tx, y: ty };
    }
  }
  return { x: 17.5, y: 19.0 };
}

// Escape-safe collision check supporting BOTH outdoor world & interior rooms
function isWalkable(nx, ny, fromX = null, fromY = null) {
  const map = getActiveMap();
  const isInt = Boolean(state.activeInterior);
  const minBound = isInt ? 0.85 : 1.3;
  const maxW = isInt ? map.width - 0.65 : WORLD_SIZE - 1.5;
  const maxH = isInt ? map.height - 0.65 : WORLD_SIZE - 1.5;

  if (nx < minBound || ny < minBound || nx > maxW || ny > maxH) return false;

  const tx = Math.floor(nx);
  const ty = Math.floor(ny);
  const targetTile = map.tiles[ty]?.[tx];
  if (!isInt && targetTile === TILE.WATER) return false;
  // Allow player to swim freely in the ocean on foot (vehicles stay on land!)
  if (!isInt && targetTile === TILE.OCEAN && state.player.vehicleId) return false;

  for (const b of map.buildings || []) {
    if (!b.collidable) continue;
    const pad = 0.24;
    if (nx >= b.x - pad && nx <= b.x + b.w + pad && ny >= b.y - pad && ny <= b.y + b.h + pad) {
      if (fromX !== null && fromY !== null) {
        const cx = b.x + b.w * 0.5;
        const cy = b.y + b.h * 0.5;
        if (dist(nx, ny, cx, cy) > dist(fromX, fromY, cx, cy) + 0.001) continue;
      }
      return false;
    }
  }

  for (const p of map.props) {
    if (!p.collidable || p.collected) continue;
    const minDist = (p.radius || 0.32) + 0.18;
    const nextD = dist(nx, ny, p.x, p.y);
    if (nextD < minDist) {
      if (fromX !== null && fromY !== null && nextD > dist(fromX, fromY, p.x, p.y) + 0.001) {
        continue;
      }
      return false;
    }
  }

  return true;
}

function findNearestInteractable() {
  if (state.activity || fight.active) return null;
  if (state.player.vehicleId || state.player.ridingTraffic) return null;
  const map = getActiveMap();
  const npcs = getActiveNpcs();
  const px = state.player.x;
  const py = state.player.y;
  let best = null;
  let bestDist = 2.15;

  // Check drivable vehicles first (outdoors)
  if (!state.activeInterior && map.vehicles) {
    for (const v of map.vehicles) {
      const d = dist(px, py, v.x, v.y);
      if (d < Math.min(bestDist, 2.2)) {
        bestDist = d;
        best = {
          kind: 'vehicle',
          ref: v,
          x: v.x,
          y: v.y,
          zOffset: v.kind === 'car' ? 46 : 38,
          label: `Naik ${v.name}`,
        };
      }
    }
  }

  // Check passing traffic vehicles to Nebeng (outdoors)
  if (!state.activeInterior && state.traffic) {
    for (const tv of state.traffic) {
      const d = dist(px, py, tv.x, tv.y);
      if (d < 3.0 && d < bestDist + 0.9) {
        bestDist = d;
        best = {
          kind: 'traffic',
          ref: tv,
          x: tv.x,
          y: tv.y,
          zOffset: tv.kind === 'car' ? 46 : 42,
          label: `Nebeng ${tv.kind === 'motor' ? 'Motor' : 'Mobil'}`,
        };
      }
    }
  }

  for (const npc of npcs) {
    const d = dist(px, py, npc.x, npc.y);
    if (d < bestDist) {
      bestDist = d;
      best = {
        kind: 'npc',
        ref: npc,
        x: npc.x,
        y: npc.y,
        zOffset: npc.isCat ? 32 : 52,
        label: npc.isCat ? `Elus ${npc.name}` : `Ngobrol: ${npc.name}`,
      };
    }
  }

  for (const p of map.props) {
    if (!p.interactable || p.collected) continue;
    if (state.player.sitting && (p.action === 'sit' || p.action === 'eat_or_sit')) continue;
    const maxR =
      p.type === 'etalase' || p.type === 'playbox_table' || p.type === 'ps_station' || p.type === 'indoor_counter'
        ? 2.45
        : 1.9;
    const d = dist(px, py, p.x, p.y);
    if (d < Math.min(bestDist, maxR)) {
      bestDist = d;
      best = {
        kind: 'prop',
        ref: p,
        x: p.x,
        y: p.y,
        zOffset: p.type === 'etalase' ? 58 : p.type === 'door_mat' ? 30 : 44,
        label: p.label,
      };
    }
  }

  return best;
}

function triggerInteraction(target) {
  if (!target || state.activity || fight.active) return;
  if (target.kind === 'traffic') {
    const tv = target.ref;
    state.player.sitting = false;
    state.moveTarget = null;
    state.player.ridingTraffic = tv;
    tv.passenger = { shirt: state.player.shirt, skin: state.player.skin };
    sound.playClick();
    hud.showToast(`Nebeng ${tv.kind === 'motor' ? 'motor' : 'mobil'} warga! Tekan [F] atau [E] kapan saja untuk turun.`, 'success');
    return;
  }
  if (target.kind === 'vehicle') {
    mountVehicle(target.ref);
    return;
  }
  if (target.kind === 'npc') {
    const npc = target.ref;
    const dx = state.player.x - npc.x;
    const dy = state.player.y - npc.y;
    const len = Math.hypot(dx, dy) || 1;
    npc.facing = { x: dx / len, y: dy / len };
    sound.playClick();
    const dlg = npc.getDialogue(state);
    // Let EVERY human NPC be challenged to a Tekken/Naruto-style fight (even ibu-ibu!)
    const hasFightChoice = dlg.choices.some((c) => c.action && c.action.startsWith('fight_'));
    if (!npc.isCat && !hasFightChoice) {
      dlg.choices = [
        ...dlg.choices,
        { label: `⚔ Tantang ${npc.name} Fight!`, action: 'fight_npc' },
      ];
    }
    hud.openDialogue(npc, dlg);
    return;
  }

  const p = target.ref;
  if (p.action === 'enter_interior') {
    enterInterior(p.targetInterior);
  } else if (p.action === 'exit_interior') {
    exitInterior();
  } else if (p.action === 'open_menu') {
    sound.playClick();
    openOrderPov();
  } else if (p.action === 'open_mie_ayam') {
    sound.playClick();
    hud.openDialogue(
      { name: 'Bakul Mie Ayam Cak Slamet', role: 'Kuliner Warkop STK Kenjeran', avatarColor: '#eab308' },
      {
        text: 'Mie Ayam hangat khas STK Kenjeran! Mie kenyal, ayam kecap gurih, pangsit renyah & kuah kaldu segar. Mau langsung santap yang mana?',
        choices: [
          { label: '🍜 Mie Ayam Pangsit (Rp 12.000)', action: 'buy_mie_ayam_ori', primary: true },
          { label: '🍜 Mie Ayam Bakso Jumbo (Rp 16.000)', action: 'buy_mie_ayam_bakso' },
          { label: 'Nanti dulu Cak', action: 'close' },
        ],
      }
    );
  } else if (p.action === 'open_penyetan') {
    sound.playClick();
    hud.openDialogue(
      { name: 'Warung Penyetan Mbak Yuni', role: 'Sambal Cobek STK Kenjeran', avatarColor: '#dc2626' },
      {
        text: 'Penyetan hangat sambal bawang ulek dadakan! Ayam, lele, tahu & tempe goreng segar siap disantap bareng kopi STK. Pilih laukmu:',
        choices: [
          { label: '🍗 Ayam Goreng Penyet (Rp 16.000)', action: 'buy_ayam_penyet', primary: true },
          { label: '🐟 Lele Penyet Lalapan (Rp 13.000)', action: 'buy_lele_penyet' },
          { label: '🔥 Tempe & Tahu Penyet (Rp 10.000)', action: 'buy_tempe_penyet' },
          { label: 'Nanti dulu Mbak', action: 'close' },
        ],
      }
    );
  } else if (p.action === 'eat_or_sit') {
    // If player has food in bag, immediately eat at the table with animation & timer; else sit or open menu!
    if (state.inventory.length > 0) {
      const item = state.inventory.shift();
      const off = p.seatOffset || { x: 0, y: 0.72 };
      startEatingActivity(item, { x: p.x + off.x, y: p.y + off.y });
    } else {
      const off = p.seatOffset || { x: 0, y: 0.72 };
      state.player.x = p.x + off.x;
      state.player.y = p.y + off.y;
      state.player.sitting = true;
      state.moveTarget = null;
      sound.playClick();
      hud.showToast('Duduk santai di meja Warung STK! Pesan ke Bang Dimas atau santap bekal dari Tas.');
    }
  } else if (p.action === 'ps_menu' || p.action === 'play_ps') {
    sound.playClick();
    const num = p.stationNum || 1;
    const meja = num === 1 ? 'Meja A' : 'Meja B';
    hud.openDialogue(
      { name: `STK Playbox — ${meja}`, role: 'Main PS Langsung di Meja Warkop', avatarColor: '#18181b' },
      {
        text: `Pilih mode mabar Playbox di ${meja}! Main langsung di meja Warkop STK sambil ngopi — bisa solo atau mabar 2P bareng Bimo & Dika!`,
        choices: [
          { label: 'Mabar Bareng Bimo (2P · Rp 5.000 · 14d)', action: `ps_mabar_bimo_${num}`, primary: true },
          { label: 'Mabar Bareng Dika Pro (2P · Rp 6.000 · 15d)', action: `ps_mabar_dika_${num}` },
          { label: 'Main Sendiri / Solo (Rp 5.000 · 12d)', action: `ps_solo_${num}` },
          { label: 'Batal', action: 'close' },
        ],
      }
    );
  } else if (p.action === 'pray_church' || p.action === 'pray_gua_maria') {
    const isGua = p.action === 'pray_gua_maria';
    sound.playCalmChime();
    startActivity({
      type: 'praying',
      title: isGua ? 'Berdoa di Gua Maria' : 'Berdoa di Altar Utama HKY',
      shortLabel: isGua ? 'Gua Maria' : 'Berdoa',
      subtitle: isGua ? 'Menyalakan lilin & berdoa damai di Gua Maria' : 'Berdoa dengan tenang di Katedral Hati Kudus Yesus',
      duration: 12,
      accentColor: isGua ? '#60a5fa' : '#facc15',
      seatPos: p.seatPos,
      sit: false,
      callouts: ['Damai sekali...', 'Amin~'],
      onTickSfx: () => sound.playCalmChime(),
      onComplete() {
        state.player.mood = clamp(state.player.mood + 38, 0, 100);
        state.player.energy = clamp(state.player.energy + 25, 0, 100);
        state.player.buff = { type: 'calm', label: 'Hati Damai', remaining: 60 };
        spawnFloatingText(state.player.x, state.player.y, 'Damai & Tenang! +Mood', isGua ? '#93c5fd' : '#fde047', 58);
        hud.showToast(isGua ? 'Selesai berdoa di Gua Maria. Hati terasa damai.' : 'Selesai berdoa di Altar Utama Katedral HKY.', 'success');
      },
    });
  } else if (p.action === 'pray') {
    sound.playCalmChime();
    playBgYouTubeAudio('adzan', 'Memutar Adzan Mekkah...');
    startActivity({
      type: 'praying',
      title: 'Sholat & Doa Tenang',
      shortLabel: 'Sholat',
      subtitle: 'Beribadah khusyuk di Mushola Al-Ikhlas · Mood +35, Energi +25',
      duration: 10,
      accentColor: '#10b981',
      seatPos: p.seatPos,
      sit: false,
      callouts: ['Khusyuk...', 'Tenang & damai~'],
      onTickSfx: () => sound.playCalmChime(),
      onComplete() {
        state.player.mood = clamp(state.player.mood + 35, 0, 100);
        state.player.energy = clamp(state.player.energy + 25, 0, 100);
        state.player.buff = { type: 'calm', label: 'Hati Tenang', remaining: 60 };
        spawnFloatingText(state.player.x, state.player.y, 'Hati Tenang! +Mood', '#6ee7b7', 54);
        if (state.quests.sholat_mushola.status !== 'done') {
          state.quests.sholat_mushola.status = 'done';
          state.money += state.quests.sholat_mushola.reward;
          sound.playCoin();
          spawnFloatingText(state.player.x, state.player.y, '+Rp 10.000 Berkah!', '#86efac', 76);
          hud.showToast('Misi selesai: Tenangkan Hati di Mushola! (+Rp 10.000)', 'success');
        } else {
          hud.showToast('Alhamdulillah, selesai sholat & doa. Hati terasa sangat tenang.', 'success');
        }
      },
    });
  } else if (p.action === 'read_quran') {
    sound.playCalmChime();
    playBgYouTubeAudio('al_fatihah', 'Memutar Surat Al-Fatihah sampai selesai...');
    startActivity({
      type: 'reading',
      title: 'Mengaji & Baca Tenang',
      shortLabel: 'Mengaji',
      subtitle: 'Mendengarkan Surat Al-Fatihah sampai selesai · Mood +26, Energi +16',
      duration: 55,
      accentColor: '#34d399',
      seatPos: p.seatPos,
      callouts: ['Adem banget...', 'Tenang~'],
      onTickSfx: () => sound.playCalmChime(),
      onComplete() {
        state.player.mood = clamp(state.player.mood + 26, 0, 100);
        state.player.energy = clamp(state.player.energy + 16, 0, 100);
        spawnFloatingText(state.player.x, state.player.y, 'Mood +26 · Energi +16', '#6ee7b7', 54);
        if (state.quests.sholat_mushola.status !== 'done') {
          state.quests.sholat_mushola.status = 'done';
          state.money += state.quests.sholat_mushola.reward;
          sound.playCoin();
          hud.showToast('Misi selesai: Tenangkan Hati di Mushola! (+Rp 10.000)', 'success');
        } else {
          hud.showToast('Selesai mengaji. Pikiran jernih dan segar!', 'success');
        }
      },
    });
  } else if (p.action === 'rest_calm') {
    sound.playClick();
    startActivity({
      type: 'resting',
      title: 'Istirahat Sejuk di Serambi',
      shortLabel: 'Istirahat',
      subtitle: 'Rehat sejenak memulihkan tenaga · Energi +32',
      duration: 6,
      accentColor: '#2dd4bf',
      seatPos: p.seatPos,
      callouts: ['Sejuk~', 'Lega...'],
      onComplete() {
        state.player.energy = clamp(state.player.energy + 32, 0, 100);
        state.player.mood = clamp(state.player.mood + 12, 0, 100);
        spawnFloatingText(state.player.x, state.player.y, 'Energi +32!', '#5eead4', 52);
        hud.showToast('Segar lagi setelah istirahat di serambi Mushola!', 'success');
      },
    });
  } else if (p.action === 'repair_bike') {
    sound.playWrench();
    startActivity({
      type: 'repairing',
      title: 'Bantu Servis Motor',
      shortLabel: 'Servis Motor',
      subtitle: 'Mengencangkan baut & cek mesin bersama Mas Agus · +Rp 15.000',
      duration: 10,
      accentColor: '#60a5fa',
      seatPos: p.seatPos,
      sit: false,
      callouts: ['Kencengin baut ⚙', 'Cek busi ✦', 'Mesin halus!'],
      onTickSfx: () => sound.playWrench(),
      onComplete() {
        state.money += 15000;
        state.player.energy = clamp(state.player.energy - 10, 5, 100);
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, '+Rp 15.000 Upah!', '#86efac', 54);
        hud.showToast('Mantap! Servis motor beres, Mas Agus memberi upah +Rp 15.000!', 'success');
      },
    });
  } else if (p.action === 'pump_tire') {
    sound.playWrench();
    startActivity({
      type: 'pumping',
      title: 'Pompa Ban & Cek Angin',
      shortLabel: 'Pompa Ban',
      subtitle: 'Mengisi tekanan angin ban · +Rp 8.000',
      duration: 6,
      accentColor: '#38bdf8',
      seatPos: p.seatPos,
      sit: false,
      callouts: ['Pssshhh~', 'Tekanan pas!'],
      onTickSfx: () => {
        sound.playSizzle();
        state.particles.push({
          kind: 'steam',
          x: state.player.x + 0.3,
          y: state.player.y - 0.2,
          z: 14,
          vx: 0.1,
          vy: -0.1,
          vz: 14,
          size: 4,
          alpha: 0.85,
          life: 0.9,
          maxLife: 0.9,
        });
      },
      onComplete() {
        state.money += 8000;
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, '+Rp 8.000!', '#86efac', 52);
        hud.showToast('Ban sudah kencang! Dapat tip +Rp 8.000 dari pelanggan bengkel.', 'success');
      },
    });
  } else if (p.action === 'play_chess') {
    sound.playChessClick();
    startActivity({
      type: 'chess',
      title: 'Main Catur vs Pak RT',
      shortLabel: 'Main Catur',
      subtitle: 'Duel strategi di Pos Ronda RT 04 · Mood +28, +Rp 10.000',
      duration: 10,
      accentColor: '#eab308',
      seatPos: p.seatPos,
      callouts: ['Skak! ♟', 'Langkah jitu!', 'Kuda maju!', 'Skakmat!'],
      onTickSfx: () => sound.playChessClick(),
      onComplete() {
        state.money += 10000;
        state.player.mood = clamp(state.player.mood + 28, 0, 100);
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, 'Skakmat! +Rp 10.000', '#fde047', 54);
        hud.showToast('Seru banget! Satu babak catur tuntas, Pak RT traktir +Rp 10.000!', 'success');
      },
    });
  } else if (p.action === 'guard_ronda') {
    sound.playClick();
    startActivity({
      type: 'guarding',
      title: 'Jaga Ronda & Minum Teh',
      shortLabel: 'Jaga Ronda',
      subtitle: 'Memantau keamanan kampung RT 04 · Energi +20, +Rp 12.000',
      duration: 8,
      accentColor: '#f59e0b',
      seatPos: p.seatPos,
      callouts: ['Kampung aman~', 'Sruput teh hangat'],
      onTickSfx: () => sound.playKentongan(),
      onComplete() {
        state.money += 12000;
        state.player.energy = clamp(state.player.energy + 20, 0, 100);
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, '+Rp 12.000 Kas Ronda!', '#86efac', 54);
        hud.showToast('Shift ronda beres! Terima kasih sudah menjaga Kampung STK (+Rp 12.000).', 'success');
      },
    });
  } else if (p.action === 'refuel') {
    const cost = p.price || 15000;
    if (state.money < cost) {
      hud.showToast(`Uang kurang untuk isi ${p.fuelName} (${formatRupiah(cost)})!`, 'warn');
      return;
    }
    const v = getCurrentVehicle();
    state.money -= cost;
    sound.playSizzle();
    startActivity({
      type: 'resting',
      title: `Isi Bensin: ${p.fuelName}`,
      shortLabel: 'Isi BBM',
      subtitle: `${p.label} · ${formatRupiah(cost)} · Mengisi penuh 100%`,
      duration: 5,
      accentColor: p.color || '#4ade80',
      sit: false,
      callouts: ['Isi penuh ya Mas!', 'Pasti pas!'],
      onTickSfx: () => sound.playSizzle(),
      onComplete() {
        if (v) v.fuel = 100;
        else (state.world.vehicles || []).forEach((veh) => { veh.fuel = 100; });
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, 'BBM PENUH 100%!', '#86efac', 58);
        hud.showToast(`${p.fuelName} terisi penuh 100%! Siap gas keliling Surabaya STK.`, 'success');
      },
    });
  } else if (p.action === 'mall_cinema') {
    const cost = 25000;
    if (state.money < cost) {
      hud.showToast(`Tiket Grand City XXI ${formatRupiah(cost)}! Cari uang dulu di Bengkel atau Fight.`, 'warn');
      return;
    }
    state.money -= cost;
    sound.playComplete();
    openCinemaCutscene();
  } else if (p.action === 'mall_foodcourt') {
    const cost = 18000;
    if (state.money < cost) {
      hud.showToast(`Paket makan Food Loft ${formatRupiah(cost)}!`, 'warn');
      return;
    }
    state.money -= cost;
    sound.playSizzle();
    startActivity({
      type: 'eating',
      title: 'Makan di Grand City Food Loft',
      shortLabel: 'Food Loft',
      subtitle: 'Nikmati kuliner lantai 4 · Kenyang +50, Energi +30',
      duration: 8,
      accentColor: '#f97316',
      foodColor: '#ea580c',
      seatPos: p.seatPos,
      callouts: ['Mantap pol!', 'Segar & kenyang~'],
      onTickSfx: () => sound.playEat(),
      onComplete() {
        state.player.hunger = clamp(state.player.hunger + 50, 0, 100);
        state.player.energy = clamp(state.player.energy + 30, 0, 100);
        state.player.mood = clamp(state.player.mood + 25, 0, 100);
        spawnFloatingText(state.player.x, state.player.y, 'Kenyang +50!', '#fde047', 58);
        hud.showToast('Kenyang banget habis makan di Grand City Food Loft!', 'success');
      },
    });
  } else if (p.action === 'mall_skate') {
    const cost = 20000;
    if (state.money < cost) {
      hud.showToast(`Tiket Ice Skating ${formatRupiah(cost)}!`, 'warn');
      return;
    }
    state.money -= cost;
    sound.playCalmChime();
    startActivity({
      type: 'resting',
      title: 'Main Ice Skating Atrium',
      shortLabel: 'Ice Skating',
      subtitle: 'Meluncur seru di arena es Grand City Mall · Mood +42',
      duration: 10,
      accentColor: '#38bdf8',
      seatPos: p.seatPos,
      sit: false,
      callouts: ['Wushhh ❄', 'Awas licin!', 'Keren banget!'],
      onTickSfx: () => sound.playClick(),
      onComplete() {
        state.player.mood = clamp(state.player.mood + 42, 0, 100);
        state.player.energy = clamp(state.player.energy - 8, 5, 100);
        state.player.buff = { type: 'speed', label: 'Lincah Ice Skate +20%', remaining: 50 };
        spawnFloatingText(state.player.x, state.player.y, 'Mood +42!', '#7dd3fc', 58);
        hud.showToast('Asyik banget main Ice Skating di Atrium Grand City Mall!', 'success');
      },
    });
  } else if (p.action === 'mall_shop') {
    const cost = 30000;
    if (state.money < cost) {
      hud.showToast(`Budget belanja ${formatRupiah(cost)}!`, 'warn');
      return;
    }
    state.money -= cost;
    sound.playCoin();
    startActivity({
      type: 'reading',
      title: 'Belanja di Miniso & Fashion',
      shortLabel: 'Belanja',
      subtitle: 'Borong outfit & aksesoris lucu · Mood +38',
      duration: 8,
      accentColor: '#ec4899',
      seatPos: p.seatPos,
      sit: false,
      callouts: ['Lucu banget!', 'Diskon 50%!'],
      onComplete() {
        state.player.mood = clamp(state.player.mood + 38, 0, 100);
        state.player.buff = { type: 'mood', label: 'Outfit Baru Kece!', remaining: 60 };
        spawnFloatingText(state.player.x, state.player.y, 'Outfit Baru!', '#f9a8d4', 58);
        hud.showToast('Belanjaan beres! Mood naik +38 dengan outfit baru.', 'success');
      },
    });
  } else if (p.action === 'mall_arcade') {
    const cost = 10000;
    if (state.money < cost) {
      hud.showToast(`Koin Fun World ${formatRupiah(cost)}!`, 'warn');
      return;
    }
    state.money -= cost;
    sound.playPsBlip();
    openTetrisArcade();
  } else if (p.action === 'mall_cafe') {
    const cost = 12000;
    if (state.money < cost) {
      hud.showToast(`Kopi & Donat Kafe Mall ${formatRupiah(cost)}!`, 'warn');
      return;
    }
    state.money -= cost;
    sound.playEat();
    startActivity({
      type: 'eating',
      title: 'Ngopi & Donat di Kafe Mall',
      shortLabel: 'Kafe Mall',
      subtitle: 'Santai ber-AC di Grand City · Energi +38, Mood +20',
      duration: 6,
      accentColor: '#22c55e',
      foodColor: '#78350f',
      seatPos: p.seatPos,
      callouts: ['Adem & wangi kopi~', 'Donatnya lembut!'],
      onComplete() {
        state.player.energy = clamp(state.player.energy + 38, 0, 100);
        state.player.mood = clamp(state.player.mood + 20, 0, 100);
        spawnFloatingText(state.player.x, state.player.y, 'Energi +38!', '#86efac', 58);
        hud.showToast('Selesai ngopi santai di Kafe Grand City Mall!', 'success');
      },
    });
  } else if (p.action === 'start_surfing') {
    dismountVehicle(false);
    sound.playCalmChime();
    state.camera.targetZoom = 0.96;
    startActivity({
      type: 'surfing',
      title: 'Surfing di Ombak Pantai Selatan',
      shortLabel: 'Surfing',
      subtitle: 'Meluncur di atas ombak laut biru · Mood +45, Bonus +Rp 15.000',
      duration: 12,
      accentColor: '#0ea5e9',
      seatPos: { x: 31.5, y: 65.5 },
      sit: false,
      callouts: ['WUSHHH! 🌊', 'CUTBACK!', 'OMBAK GEDE!', 'OH YEAH! 🏄'],
      onTickSfx: () => sound.playSizzle(),
      onComplete() {
        state.player.x = 31.5;
        state.player.y = 61.2;
        state.money += 15000;
        state.player.mood = clamp(state.player.mood + 45, 0, 100);
        state.player.energy = clamp(state.player.energy - 8, 5, 100);
        state.player.buff = { type: 'mood', label: 'Peselancar Keren!', remaining: 60 };
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, 'SURFING KEREN! +Rp 15.000', '#7dd3fc', 58);
        hud.showToast('Asyik banget Surfing di Pantai Selatan! Mood +45 & bonus +Rp 15.000!', 'success');
      },
    });
  } else if (p.action === 'start_banana_boat') {
    const cost = 20000;
    if (state.money < cost) {
      hud.showToast(`Tiket Banana Boat ${formatRupiah(cost)}!`, 'warn');
      return;
    }
    state.money -= cost;
    dismountVehicle(false);
    sound.playPsBlip();
    state.camera.targetZoom = 0.86;
    startActivity({
      type: 'banana_boat',
      title: 'Banana Boat Ngebut di Laut!',
      shortLabel: 'Banana Boat',
      subtitle: 'Muterin ombak laut biru · Mood +48',
      duration: 10,
      accentColor: '#facc15',
      seatPos: { x: 47.0, y: 66.2 },
      sit: true,
      callouts: ['AAA NGEBUT!!', 'PEGANGAN ERAT!', 'BASAH KUYUP!'],
      onTickSfx: () => sound.playSizzle(),
      onComplete() {
        state.player.x = 46.5;
        state.player.y = 61.2;
        state.player.mood = clamp(state.player.mood + 48, 0, 100);
        state.player.energy = clamp(state.player.energy - 6, 5, 100);
        state.player.buff = { type: 'speed', label: 'Adrenalin Banana Boat!', remaining: 55 };
        spawnFloatingText(state.player.x, state.player.y, 'SERU BANGET! Mood +48', '#fde047', 58);
        hud.showToast('Mantap! Banana Boat selesai muterin laut Pantai Selatan!', 'success');
      },
    });
  } else if (p.action === 'start_beach_volley') {
    dismountVehicle(false);
    sound.playChessClick();
    startActivity({
      type: 'playing_ps',
      title: 'Main Voli Pantai',
      shortLabel: 'Voli Pantai',
      subtitle: 'Tanding seru di lapangan pasir · Mood +36, +Rp 18.000',
      duration: 10,
      accentColor: '#ec4899',
      seatPos: { x: 22.0, y: 59.8 },
      sit: false,
      callouts: ['SMASH!! 🏐', 'OPER!', 'POIN!'],
      onTickSfx: () => sound.playChessClick(),
      onComplete() {
        state.money += 18000;
        state.player.mood = clamp(state.player.mood + 36, 0, 100);
        state.player.energy = clamp(state.player.energy - 10, 5, 100);
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, 'MENANG! +Rp 18.000', '#f9a8d4', 58);
        hud.showToast('Seru banget Voli Pantai! Dapat hadiah +Rp 18.000.', 'success');
      },
    });
  } else if (p.action === 'start_fishing') {
    dismountVehicle(false);
    sound.playCalmChime();
    startActivity({
      type: 'resting',
      title: 'Mancing di Ujung Dermaga',
      shortLabel: 'Mancing',
      subtitle: 'Menangkap ikan laut segar · +Rp 22.000, Kenyang +10',
      duration: 10,
      accentColor: '#4ade80',
      seatPos: { x: 41.2, y: 69.0 },
      callouts: ['Kena tarik!', 'Ikan gede nih~', 'Sabar...'],
      onTickSfx: () => sound.playClick(),
      onComplete() {
        state.money += 22000;
        state.player.mood = clamp(state.player.mood + 25, 0, 100);
        state.player.hunger = clamp(state.player.hunger + 10, 0, 100);
        sound.playCoin();
        spawnFloatingText(state.player.x, state.player.y, 'STRIKE! +Rp 22.000', '#86efac', 58);
        hud.showToast('Strike! Ikan kakap segar dari dermaga terjual +Rp 22.000!', 'success');
      },
    });
  } else if (p.action === 'drink_coconut') {
    const cost = 8000;
    if (state.money < cost) {
      hud.showToast(`Es Kelapa Muda ${formatRupiah(cost)}!`, 'warn');
      return;
    }
    state.money -= cost;
    sound.playEat();
    startActivity({
      type: 'eating',
      title: 'Minum Es Kelapa Muda',
      shortLabel: 'Es Kelapa',
      subtitle: 'Degan segar tepi pantai · Energi +40, Mood +22',
      duration: 6,
      accentColor: '#f59e0b',
      foodColor: '#f8fafc',
      seatPos: { x: 36.2, y: 60.1 },
      callouts: ['Seger pol!', 'Nikmatnya pantai~'],
      onComplete() {
        state.player.energy = clamp(state.player.energy + 40, 0, 100);
        state.player.hunger = clamp(state.player.hunger + 14, 0, 100);
        state.player.mood = clamp(state.player.mood + 22, 0, 100);
        spawnFloatingText(state.player.x, state.player.y, 'SEGAR! Energi +40', '#fde047', 58);
        hud.showToast('Segar banget minum Es Kelapa Muda di Pantai Selatan!', 'success');
      },
    });
  } else if (p.action === 'beach_bonfire') {
    sound.playCalmChime();
    startActivity({
      type: 'resting',
      title: 'Santai Api Unggun Pantai',
      shortLabel: 'Api Unggun',
      subtitle: 'Menikmati angin laut & api hangat · Energi +35, Mood +30',
      duration: 8,
      accentColor: '#f97316',
      seatPos: { x: 14.5, y: 61.1 },
      callouts: ['Hangat~', 'Adem banget...'],
      onComplete() {
        state.player.energy = clamp(state.player.energy + 35, 0, 100);
        state.player.mood = clamp(state.player.mood + 30, 0, 100);
        spawnFloatingText(state.player.x, state.player.y, 'Hangat & Tenang!', '#fdba74', 58);
        hud.showToast('Syahdu banget santai dekat api unggun pantai!', 'success');
      },
    });
  } else if (p.action === 'start_futsal') {
    startFutsalMatch();
  } else if (p.action === 'start_billiard') {
    startBilliardGame();
  } else if (p.action === 'start_race') {
    startDragRace();
  } else if (p.action === 'start_barista') {
    startBaristaGame();
  } else if (p.action === 'start_gofood') {
    startGofoodDelivery();
  } else if (p.action === 'visit_tugu') {
    state.money += 10000;
    state.player.mood = clamp(state.player.mood + 25, 0, 100);
    saveGame();
    sound.playCoin();
    spawnFloatingText(p.x, p.y, 'Surabaya Kota Pahlawan!', '#fde047', 65);
    hud.showToast('Foto bareng di Tugu Pahlawan Surabaya! Bonus wisata +Rp 10.000', 'success');
  } else if (p.action === 'visit_bungkul') {
    state.player.energy = clamp(state.player.energy + 30, 0, 100);
    state.player.mood = clamp(state.player.mood + 30, 0, 100);
    sound.playComplete();
    spawnFloatingText(p.x, p.y, 'Segar di Taman Bungkul!', '#4ade80', 60);
    hud.showToast('Santai di dekat air mancur Taman Bungkul! Energi +30, Senang +30', 'success');
  } else if (p.action === 'start_padel_menu') {
    sound.playClick();
    hud.openDialogue(
      { name: 'Padel Club STK', role: 'POV Belakang ala Game Tennis', avatarColor: '#0284c7' },
      {
        text: 'Pilih lawan main Padel! Bola bisa memantul di dinding kaca seperti padel sungguhan. Kontrol: A/D/W/S gerak, J/Spasi pukul, K lob tinggi, L Smash Padel!',
        choices: [
          { label: '🎾 Main vs Rafi Coach (+Rp 25.000)', action: 'padel_rafi', primary: true },
          { label: '🎾 Main vs Vina Pro (+Rp 35.000)', action: 'padel_vina' },
          { label: 'Batal', action: 'close' },
        ],
      }
    );
  } else if (p.action === 'start_psht_fight') {
    sound.playClick();
    hud.openDialogue(
      { name: 'Arena Latih Tanding PSHT', role: 'POV Samping · Tekken / Naruto Mode', avatarColor: '#18181b' },
      {
        text: 'Pilih lawan di Arena Padepokan PSHT! Kontrol: A/D gerak, W lompat, S tangkis, J pukul combo, K tendang, L Jurus Terate Emas!',
        choices: [
          { label: '⚔ Fight vs Mas Joko (Hadiah Rp 20.000)', action: 'fight_joko', primary: true },
          { label: '⚔ Fight vs Mas Bagus Pro (Hadiah Rp 30.000)', action: 'fight_bagus' },
          { label: 'Batal', action: 'close' },
        ],
      }
    );
  } else if (p.action === 'sit') {
    const off = p.seatOffset || { x: 0, y: 0.72 };
    state.player.x = p.x + off.x;
    state.player.y = p.y + off.y;
    state.player.sitting = true;
    state.moveTarget = null;
    sound.playClick();
    hud.showToast('Santai sejenak~ Tekan WASD untuk berdiri lagi.');
  } else if (p.action === 'bulletin') {
    sound.playClick();
    hud.openBulletinModal(state);
  } else if (p.action === 'kentongan') {
    sound.playKentongan(true);
    spawnFloatingText(p.x, p.y, 'TOK! TOK! TOK!', '#fde047');
    if (state.timePhase === 'malam' && state.quests.ronda_night.status !== 'done') {
      state.quests.ronda_night.status = 'done';
      state.money += state.quests.ronda_night.reward;
      sound.playCoin();
      hud.showToast('Ronda malam aman! Pak RT memberi uang lelah +Rp 15.000', 'success');
    } else if (state.timePhase !== 'malam') {
      hud.showToast('Tok! Tok! Tok! Suara kentongan bergema. Coba pukul saat malam untuk misi Ronda!');
    } else {
      hud.showToast('Tok! Tok! Tok! Kampung STK aman terkendali!');
    }
  } else if (p.action === 'bedug') {
    sound.playKentongan();
    hud.showToast('Mushola Al-Ikhlas terasa tenang — masuk lewat pintu hijau untuk Sholat & Mengaji!');
  } else if (p.action === 'gerobak') {
    sound.playClick();
    hud.showToast('Gerobak Martabak Cak Budi baru buka menjelang malam — mampir ke dalam Warung STK untuk makan & main PS!');
  } else if (p.action === 'collect') {
    p.collected = true;
    state.money += p.reward;
    sound.playCoin();
    spawnFloatingText(p.x, p.y, `+${formatRupiah(p.reward)}`, '#86efac');
    hud.showToast(`${p.trivia} (+${formatRupiah(p.reward)})`, 'success');
  }
}

// Input Listeners
window.addEventListener('resize', () => renderer.resize());

const MOVE_CODE_MAP = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

function getMoveDirFromEvent(e) {
  if (MOVE_CODE_MAP[e.code]) return MOVE_CODE_MAP[e.code];
  const k = e.key.toLowerCase();
  if (k === 'w' || k === 'arrowup') return 'up';
  if (k === 's' || k === 'arrowdown') return 'down';
  if (k === 'a' || k === 'arrowleft') return 'left';
  if (k === 'd' || k === 'arrowright') return 'right';
  return null;
}

const elChatFeed = document.getElementById('chat-feed');
const elChatTicker = document.getElementById('chat-ticker');
let chatTickerTimer = null;

function pushChatPreview(name, text, isSelf = false) {
  const safeName = String(name || 'Warga').slice(0, 16);
  const safeText = String(text || '').slice(0, 80);
  if (!safeText) return;

  // Desktop preview feed (keep latest 5 messages)
  if (elChatFeed) {
    const item = document.createElement('div');
    item.className = `chat-feed-item${isSelf ? ' is-self' : ''}`;
    const strong = document.createElement('strong');
    strong.textContent = `${safeName}:`;
    item.appendChild(strong);
    item.appendChild(document.createTextNode(safeText));
    elChatFeed.appendChild(item);
    while (elChatFeed.children.length > 5) {
      elChatFeed.removeChild(elChatFeed.firstElementChild);
    }
  }

  // Mobile one-shot left-to-right top ticker
  if (elChatTicker) {
    elChatTicker.classList.remove('is-running', 'is-hidden');
    elChatTicker.textContent = '';
    const strong = document.createElement('strong');
    strong.textContent = `${safeName}:`;
    elChatTicker.appendChild(strong);
    elChatTicker.appendChild(document.createTextNode(safeText));
    // Force reflow so animation replays cleanly for each new message
    void elChatTicker.offsetWidth;
    elChatTicker.classList.add('is-running');
    if (chatTickerTimer) clearTimeout(chatTickerTimer);
    chatTickerTimer = setTimeout(() => {
      elChatTicker.classList.remove('is-running');
      elChatTicker.classList.add('is-hidden');
    }, 5600);
  }
}

const elOnlineBadge = document.getElementById('online-count-badge');
const elOnlineNum = document.getElementById('online-count-num');

const net = new NetClient(
  (msg) => {
    pushChatPreview(msg.name, msg.text, false);
  },
  (isOnline, count) => {
    if (elOnlineBadge) {
      elOnlineBadge.classList.toggle('is-offline', !isOnline);
      elOnlineBadge.title = isOnline ? `${count} pemain online` : 'Mode lokal (offline)';
    }
    if (elOnlineNum) {
      elOnlineNum.textContent = String(isOnline ? Math.max(1, count) : 1);
    }
  }
);
state.remotePlayersInRoom = [];

const elChatBar = document.getElementById('chat-bar');
const elChatInput = document.getElementById('chat-input');
if (elChatBar && elChatInput) {
  elChatBar.addEventListener('submit', (e) => {
    e.preventDefault();
    const txt = elChatInput.value.trim();
    elChatInput.value = '';
    elChatInput.blur();
    if (!txt) return;
    state.player.bubbleText = txt;
    state.player.bubbleTimer = 5.2;
    pushChatPreview(state.player.name || 'Kamu', txt, true);
    sound.playClick();
    net.sendChat(txt, state);
  });
}

window.addEventListener('keydown', (e) => {
  // Let user type freely inside the chat input without triggering WASD/E hotkeys!
  if (document.activeElement === elChatInput) {
    if (e.key === 'Escape') {
      elChatInput.blur();
    }
    return;
  }
  if (state.started && e.key === 'Enter' && !hud.isAnyModalOpen() && !fight.active && !padel.active && !futsal.active && !billiard.active && !race.active) {
    e.preventDefault();
    elChatInput?.focus();
    return;
  }
  if (!elCinemaOverlay.classList.contains('is-hidden')) {
    if (e.key.toLowerCase() === 'escape') closeCinemaCutscene();
    return;
  }

  if (tetris.active) {
    if (e.key.toLowerCase() === 'escape') {
      closeTetrisArcade();
      return;
    }
    tetris.handleKeyDown(e);
    return;
  }

  if (orderPov.active) {
    if (e.key === 'Escape') {
      orderPov.stop(state);
      state.orderPov = null;
      canvas.style.cursor = 'default';
    }
    return;
  }

  if (barista.active) {
    if (e.key === 'Escape') {
      barista.exitGame();
    }
    return;
  }

  if (futsal.active) {
    if (e.key.toLowerCase() === 'escape') {
      exitFutsalMatch();
      return;
    }
    futsal.handleKeyDown(e);
    return;
  }

  if (billiard.active) {
    if (e.key.toLowerCase() === 'escape') {
      exitBilliardGame();
      return;
    }
    billiard.handleKeyDown(e);
    return;
  }

  if (race.active) {
    if (e.key.toLowerCase() === 'escape') {
      exitDragRace();
      return;
    }
    race.handleKeyDown(e);
    return;
  }

  if (padel.active) {
    if (e.key.toLowerCase() === 'escape') {
      exitPadelMatch();
      return;
    }
    padel.handleKeyDown(e);
    return;
  }

  if (fight.active) {
    if (e.key.toLowerCase() === 'escape') {
      exitPshtFight();
      return;
    }
    fight.handleKeyDown(e);
    return;
  }

  if (!state.started) {
    if (e.key === 'Enter' || e.key === ' ') {
      document.getElementById('btn-start-explore').click();
    }
    return;
  }

  const key = e.key.toLowerCase();
  if (key === 'escape') {
    if (state.activity) {
      cancelActivity(true);
      return;
    }
    hud.closeAllModals();
    return;
  }

  if (key === 'f' && state.player.ridingTraffic) {
    exitNebeng(true);
    return;
  }

  if (key === 'f' && state.player.vehicleId) {
    dismountVehicle(true);
    return;
  }

  if (key === 'tab') {
    e.preventDefault();
    hud.cb.onTogglePhone();
    return;
  }

  if (key === 'i') {
    hud.cb.onToggleBag();
    return;
  }

  if (key === 'q') {
    hud.cb.onToggleQuests();
    return;
  }

  if (key === 'm') {
    hud.cb.onToggleWorldMap();
    return;
  }

  if (hud.isAnyModalOpen() || state.activity) return;

  if (key === 'e' || key === ' ') {
    if (state.player.ridingTraffic) {
      e.preventDefault();
      exitNebeng(true);
      return;
    }
    if (state.player.vehicleId) {
      // If parked right at a gas station pump, trigger Refuel instead of dismounting!
      const nearPump = state.world.props.find(
        (pr) => pr.action === 'refuel' && dist(state.player.x, state.player.y, pr.x, pr.y) < 3.4
      );
      if (nearPump) {
        e.preventDefault();
        triggerInteraction({ kind: 'prop', ref: nearPump, x: nearPump.x, y: nearPump.y });
        return;
      }
      e.preventDefault();
      dismountVehicle(true);
      return;
    }
    if (state.nearestInteractable) {
      e.preventDefault();
      triggerInteraction(state.nearestInteractable);
    }
    return;
  }

  const dir = getMoveDirFromEvent(e);
  if (dir) {
    e.preventDefault();
    state.keys.add(dir);
    state.moveTarget = null;
    state.pendingInteract = null;
    if (state.player.sitting) state.player.sitting = false;
  }
});

window.addEventListener('keyup', (e) => {
  if (orderPov.active) {
    if (e.key === 'Escape') {
      orderPov.stop(state);
      state.orderPov = null;
      canvas.style.cursor = 'default';
    }
    return;
  }

  if (barista.active) {
    if (e.key === 'Escape') {
      barista.exitGame();
    }
    return;
  }

  if (futsal.active) {
    futsal.handleKeyUp(e);
    return;
  }
  if (race.active) {
    race.handleKeyUp(e);
    return;
  }
  if (padel.active) {
    padel.handleKeyUp(e);
    return;
  }
  if (fight.active) {
    fight.handleKeyUp(e);
    return;
  }
  const dir = getMoveDirFromEvent(e);
  if (dir) state.keys.delete(dir);
});

window.addEventListener('blur', () => {
  state.keys.clear();
  isPointerDown = false;
});

function screenToWorldPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const camIso = worldToIso(state.camera.x, state.camera.y, 0);
  const isoX = (sx - renderer.width / 2) / state.camera.zoom + camIso.x;
  const isoY = (sy - renderer.height / 2) / state.camera.zoom + camIso.y;
  return isoToWorld(isoX, isoY);
}

let isPointerDown = false;

canvas.addEventListener('pointerdown', (e) => {
  if (orderPov.active) {
    const rect = canvas.getBoundingClientRect();
    orderPov.handleClick(e.clientX - rect.left, e.clientY - rect.top, state);
    return;
  }
  if (barista.active) {
    const rect = canvas.getBoundingClientRect();
    barista.handleClick(e.clientX - rect.left, e.clientY - rect.top);
    return;
  }
  if (billiard.active) {
    const rect = canvas.getBoundingClientRect();
    const fit = Math.min(rect.width / 1000, rect.height / 580);
    const ox = (rect.width - 1000 * fit) * 0.5;
    const oy = (rect.height - 580 * fit) * 0.5;
    billiard.handlePointerMove((e.clientX - rect.left - ox) / fit, (e.clientY - rect.top - oy) / fit);
    billiard.shootAt(billiard.aimAngle, 0.9);
    return;
  }
  if (!state.started || hud.isAnyModalOpen() || state.activity) return;
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();

  isPointerDown = true;
  const worldPt = screenToWorldPoint(e.clientX, e.clientY);
  const map = getActiveMap();
  const npcs = getActiveNpcs();

  let clickedTarget = null;
  for (const npc of npcs) {
    if (dist(worldPt.x, worldPt.y, npc.x, npc.y) < 1.05) {
      clickedTarget = { kind: 'npc', ref: npc, x: npc.x, y: npc.y };
      break;
    }
  }
  if (!clickedTarget) {
    for (const p of map.props) {
      if (!p.interactable || p.collected) continue;
      if (dist(worldPt.x, worldPt.y, p.x, p.y) < 1.2) {
        clickedTarget = { kind: 'prop', ref: p, x: p.x, y: p.y };
        break;
      }
    }
  }

  state.player.sitting = false;

  const isInt = Boolean(state.activeInterior);
  const maxW = isInt ? map.width - 0.8 : WORLD_SIZE - 1.6;
  const maxH = isInt ? map.height - 0.8 : WORLD_SIZE - 1.6;

  if (clickedTarget) {
    isPointerDown = false;
    if (dist(state.player.x, state.player.y, clickedTarget.x, clickedTarget.y) < 2.15) {
      triggerInteraction(clickedTarget);
      return;
    }
    state.pendingInteract = clickedTarget;
    state.moveTarget = {
      x: clamp(clickedTarget.x, 1.0, maxW),
      y: clamp(clickedTarget.y + 0.68, 1.0, maxH),
    };
  } else {
    state.pendingInteract = null;
    state.moveTarget = {
      x: clamp(worldPt.x, 0.95, maxW),
      y: clamp(worldPt.y, 0.95, maxH),
    };
  }

  state.clickMarker = { x: worldPt.x, y: worldPt.y, alpha: 1.0 };
});

canvas.addEventListener('pointermove', (e) => {
  if (orderPov.active) {
    const rect = canvas.getBoundingClientRect();
    canvas.style.cursor = orderPov.handlePointerMove(e.clientX - rect.left, e.clientY - rect.top);
    return;
  }
  if (barista.active) {
    const rect = canvas.getBoundingClientRect();
    canvas.style.cursor = barista.handlePointerMove(e.clientX - rect.left, e.clientY - rect.top);
    return;
  }
  if (billiard.active) {
    const rect = canvas.getBoundingClientRect();
    const fit = Math.min(rect.width / 1000, rect.height / 580);
    const ox = (rect.width - 1000 * fit) * 0.5;
    const oy = (rect.height - 580 * fit) * 0.5;
    billiard.handlePointerMove((e.clientX - rect.left - ox) / fit, (e.clientY - rect.top - oy) / fit);
    return;
  }
  if (!isPointerDown || !state.started || hud.isAnyModalOpen() || state.activity) return;
  const worldPt = screenToWorldPoint(e.clientX, e.clientY);
  const map = getActiveMap();
  const isInt = Boolean(state.activeInterior);
  const maxW = isInt ? map.width - 0.8 : WORLD_SIZE - 1.6;
  const maxH = isInt ? map.height - 0.8 : WORLD_SIZE - 1.6;
  state.pendingInteract = null;
  state.moveTarget = {
    x: clamp(worldPt.x, 0.95, maxW),
    y: clamp(worldPt.y, 0.95, maxH),
  };
});

window.addEventListener('pointerup', () => {
  isPointerDown = false;
});

canvas.addEventListener(
  'wheel',
  (e) => {
    if (hud.isAnyModalOpen()) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.09 : 0.09;
    state.camera.targetZoom = clamp(state.camera.targetZoom + delta, 0.62, 1.65);
  },
  { passive: false }
);

let steamTimer = 0;
let hudSyncTimer = 0;

function update(dt) {
  state.time += dt;

  // Full-Screen First-Person POV Order Mode!
  if (orderPov.active) {
    orderPov.update(dt);
    return;
  }

  // Full-Screen First-Person POV Barista Mode!
  if (barista.active) {
    barista.update(dt);
    return;
  }

  // 5v5 Real-Time Arcade Futsal Mode!
  if (futsal.active) {
    futsal.update(dt);
    hud.updateFutsalHud(futsal);
    return;
  }

  // 2D Arcade 8-Ball Billiard Mode!
  if (billiard.active) {
    billiard.update(dt);
    hud.updateBilliardHud(billiard);
    return;
  }

  // Straight-Line Drag Race Mode!
  if (race.active) {
    race.update(dt);
    hud.updateRaceHud(race);
    return;
  }

  // Moving NPC Road Traffic (motor with riders, mobil!)
  if (!state.activeInterior && state.traffic) {
    for (const tv of state.traffic) {
      if (tv.axis === 'x') {
        tv.x += tv.dir * tv.speed * dt;
        tv.facing = { x: tv.dir, y: 0 };
        if (tv.x > tv.max) tv.x = tv.min;
        if (tv.x < tv.min) tv.x = tv.max;
      } else {
        tv.y += tv.dir * tv.speed * dt;
        tv.facing = { x: 0, y: tv.dir };
        if (tv.y > tv.max) tv.y = tv.min;
        if (tv.y < tv.min) tv.y = tv.max;
      }
      if (state.player.ridingTraffic === tv) {
        state.player.x = tv.x;
        state.player.y = tv.y;
      }
    }
  }

  // Dynamic Weather Lightning Flash
  if (state.lightningAlpha > 0) {
    state.lightningAlpha = Math.max(0, state.lightningAlpha - dt * 2.8);
  }
  if (state.weather === 'hujan') {
    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0) {
      state.lightningTimer = 4.5 + Math.random() * 6;
      state.lightningAlpha = 0.85;
    }
  }

  // Active GoFood Timed Delivery Check (requires FREE Pickup first!)
  if (state.gofood) {
    state.gofood.remaining -= dt;
    if (state.gofood.remaining <= 0) {
      hud.showToast(`Waktu habis! Orderan GoFood ke ${state.gofood.targetName} batal.`, 'warn');
      state.gofood = null;
      restoreGofoodOutfit();
    } else if (
      state.gofood.pickedUp &&
      !state.activeInterior &&
      dist(state.player.x, state.player.y, state.gofood.x, state.gofood.y) < 3.8
    ) {
      const bonus = state.gofood.reward;
      const tName = state.gofood.targetName;
      state.money += bonus;
      state.player.mood = clamp(state.player.mood + 20, 0, 100);
      saveGame();
      state.gofood = null;
      restoreGofoodOutfit();
      sound.playComplete();
      hud.showToast(`Orderan GoFood tiba di ${tName}! Upah +${formatRupiah(bonus)}`, 'success');
    }
  }

  // Behind-the-player Padel Tennis Mode!
  if (padel.active) {
    padel.update(dt);
    hud.updatePadelHud(padel);
    return;
  }

  // If in Tekken/Naruto PSHT Fight Mode, step fighting arena exclusively!
  if (fight.active) {
    fight.update(dt);
    hud.updateFightHud(fight);
    return;
  }

  // Smooth transition fade out
  if (state.transitionAlpha > 0) {
    state.transitionAlpha = Math.max(0, state.transitionAlpha - dt * 2.4);
  }

  // 1. Dynamic time-of-day progression
  // Always sync game clock to live universal Jakarta time (Asia/Jakarta, WIB)
  state.gameHour = getJakartaGameHour();
  state.timePhase = getTimePhase(state.gameHour);
  state.lighting = sampleLighting(state.gameHour);
  if (!state.activeInterior) {
    sound.tickAmbient(dt, state.timePhase);
  }

  // 2. Active Timed Activity Tick!
  if (state.activity) {
    state.activity.remaining -= dt;
    state.activity.effectTimer -= dt;
    // Animate smooth surfing & banana boat gliding across the deep ocean waves!
    if (state.activity.type === 'surfing' || state.activity.type === 'banana_boat') {
      const t = state.activity.duration - state.activity.remaining;
      const isBoat = state.activity.type === 'banana_boat';
      const baseX = isBoat ? 47.0 : 31.5;
      const baseY = isBoat ? 68.0 : 66.2;
      const ampX = isBoat ? 9.5 : 8.5;
      const ampY = isBoat ? 2.4 : 1.4;
      state.player.x = baseX + Math.sin(t * (isBoat ? 1.35 : 1.15)) * ampX;
      state.player.y = baseY + Math.cos(t * (isBoat ? 1.9 : 2.1)) * ampY;
      state.player.facing = { x: Math.cos(t * (isBoat ? 1.35 : 1.15)), y: 0 };
      if (Math.random() < 0.4) {
        state.particles.push({
          kind: 'steam',
          x: state.player.x - state.player.facing.x * 0.5,
          y: state.player.y,
          z: 4,
          vx: -state.player.facing.x * 0.35,
          vy: 0.05,
          vz: 8,
          size: (isBoat ? 5 : 3.5) + Math.random() * 2,
          alpha: 0.85,
          life: 0.7,
          maxLife: 0.7,
        });
      }
    }
    if (state.activity.effectTimer <= 0) {
      state.activity.effectTimer = 2.1;
      if (state.activity.onTickSfx) state.activity.onTickSfx();
      if (state.activity.onTickExtra) state.activity.onTickExtra(state.activity);
      if (state.activity.callouts.length) {
        const line = state.activity.callouts[Math.floor(Math.random() * state.activity.callouts.length)];
        spawnFloatingText(
          state.player.x + (Math.random() - 0.5) * 0.35,
          state.player.y + (Math.random() - 0.5) * 0.35,
          line,
          state.activity.accentColor,
          82
        );
      }
      if (state.activity.partner && state.activity.partnerCallouts?.length) {
        const pLine = state.activity.partnerCallouts[Math.floor(Math.random() * state.activity.partnerCallouts.length)];
        state.activity.partner.bubbleText = pLine;
        state.activity.partner.bubbleTimer = 2.0;
      }
    }
    if (state.activity.remaining <= 0) {
      completeActivity();
    }
  }

  // 3. Player Movement (disabled while executing a timed activity)
  let moveX = 0;
  let moveY = 0;
  if (state.started && !hud.isAnyModalOpen() && !state.activity) {
    const up = state.keys.has('up');
    const down = state.keys.has('down');
    const left = state.keys.has('left');
    const right = state.keys.has('right');

    if (up) { moveX -= 1; moveY -= 1; }
    if (down) { moveX += 1; moveY += 1; }
    if (left) { moveX -= 1; moveY += 1; }
    if (right) { moveX += 1; moveY -= 1; }
  }

  if (moveX === 0 && moveY === 0 && state.moveTarget && state.started && !hud.isAnyModalOpen() && !state.activity) {
    const dx = state.moveTarget.x - state.player.x;
    const dy = state.moveTarget.y - state.player.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.16) {
      state.moveTarget = null;
      if (state.pendingInteract) {
        triggerInteraction(state.pendingInteract);
        state.pendingInteract = null;
      }
    } else {
      moveX = dx / d;
      moveY = dy / d;
      if (state.pendingInteract && dist(state.player.x, state.player.y, state.pendingInteract.x, state.pendingInteract.y) < 1.95) {
        state.moveTarget = null;
        triggerInteraction(state.pendingInteract);
        state.pendingInteract = null;
      }
    }
  }

  const mag = Math.hypot(moveX, moveY);
  if (mag > 0.01) {
    const activeVeh = getCurrentVehicle();
    const speedBoost = state.player.buff?.type === 'speed' ? 1.25 : 1.0;
    const lowFuelMult = activeVeh && activeVeh.fuel <= 0 ? 0.35 : 1.0;
    const swimMult = !activeVeh && state.player.swimming && !state.activity ? 0.78 : 1.0;
    const speed = activeVeh ? activeVeh.maxSpeed * lowFuelMult : (state.activeInterior ? 4.0 : 4.8) * speedBoost * swimMult;
    const nx = moveX / mag;
    const ny = moveY / mag;
    const vx = nx * speed * dt;
    const vy = ny * speed * dt;

    let moved = false;
    const stepLen = speed * dt;
    if (isWalkable(state.player.x + vx, state.player.y, state.player.x, state.player.y)) {
      state.player.x += vx;
      moved = true;
    }
    if (isWalkable(state.player.x, state.player.y + vy, state.player.x, state.player.y)) {
      state.player.y += vy;
      moved = true;
    }
    if (!moved) {
      // Smooth multi-angle obstacle avoidance so click-to-move walks AROUND buildings/props!
      const baseAngle = Math.atan2(ny, nx);
      const preferredSign = state.steerDir || 1;
      const offsets = [0.55, 1.05, 1.57, 2.1, 2.55]; // ~31°, 60°, 90°, 120°, 146°
      for (const ang of offsets) {
        const signs = [preferredSign, -preferredSign];
        for (const sgn of signs) {
          const testAng = baseAngle + ang * sgn;
          const sx = Math.cos(testAng) * stepLen * 0.92;
          const sy = Math.sin(testAng) * stepLen * 0.92;
          if (isWalkable(state.player.x + sx, state.player.y + sy, state.player.x, state.player.y)) {
            state.player.x += sx;
            state.player.y += sy;
            state.steerDir = sgn;
            state.steerStuckTimer = 0;
            moved = true;
            break;
          }
        }
        if (moved) break;
      }
    } else {
      // Clear steering bias once walking straight freely toward target
      state.steerDir = 0;
      state.steerStuckTimer = 0;
    }

    state.player.facing = { x: nx, y: ny };
    state.player.isMoving = moved;

    if (activeVeh) {
      activeVeh.x = state.player.x;
      activeVeh.y = state.player.y;
      activeVeh.facing = { x: nx, y: ny };
      if (moved) {
        activeVeh.fuel = Math.max(0, (activeVeh.fuel ?? 100) - dt * (activeVeh.kind === 'car' ? 1.4 : 0.9));
        sound.playFootstep('road');
      }
    } else if (moved) {
      const map = getActiveMap();
      const tile = map.tiles[Math.floor(state.player.y)]?.[Math.floor(state.player.x)];
      const surface = tile === TILE.GRASS || tile === TILE.GRASS_DARK ? 'grass' : tile === TILE.ROAD ? 'road' : 'paving';
      if (tile === TILE.OCEAN && !state.activity) {
        if (Math.random() < 0.35) {
          state.particles.push({
            kind: 'steam',
            x: state.player.x - nx * 0.25,
            y: state.player.y - ny * 0.25,
            z: 4,
            vx: -nx * 0.2,
            vy: -ny * 0.2,
            vz: 6,
            size: 3.5 + Math.random() * 2,
            alpha: 0.85,
            life: 0.65,
            maxLife: 0.65,
          });
        }
      } else {
        sound.playFootstep(surface);
      }
    } else if (state.moveTarget && !isPointerDown) {
      state.steerStuckTimer = (state.steerStuckTimer || 0) + dt;
      if (state.steerStuckTimer > 0.9) {
        state.moveTarget = null;
        state.pendingInteract = null;
        state.steerDir = 0;
        state.steerStuckTimer = 0;
      }
    }
  } else {
    state.player.isMoving = false;
  }

  // Update swimming state whenever player is in the open ocean on foot!
  if (!state.activeInterior && !state.player.vehicleId && !state.activity) {
    const curTile = state.world.tiles[Math.floor(state.player.y)]?.[Math.floor(state.player.x)];
    const wasSwimming = state.player.swimming;
    state.player.swimming = curTile === TILE.OCEAN;
    if (state.player.swimming && !wasSwimming) {
      sound.playSizzle();
      hud.showToast('Byur! Berenang bebas di Laut Pantai Selatan~');
    }
  } else {
    state.player.swimming = false;
  }

  // Gentle stat decay & recovery
  if (state.started) {
    if (state.player.sitting && !state.activity) {
      state.player.energy = clamp(state.player.energy + dt * 3.0, 0, 100);
    } else if (state.player.isMoving) {
      state.player.hunger = clamp(state.player.hunger - dt * 0.2, 5, 100);
      state.player.energy = clamp(state.player.energy - dt * 0.14, 5, 100);
    }
    if (state.player.buff) {
      state.player.buff.remaining -= dt;
      if (state.player.buff.remaining <= 0) state.player.buff = null;
    }
  }

  // Update player chat bubble timer & multiplayer WebSocket client
  if (state.player.bubbleTimer > 0) state.player.bubbleTimer = Math.max(0, state.player.bubbleTimer - dt);
  net.update(dt, state);
  state.remotePlayersInRoom = net.getPlayersInRoom(state.activeInterior ? state.activeInterior.id : 'outdoor');

  // 4. Update active NPCs
  const npcs = getActiveNpcs();
  for (const npc of npcs) {
    if (npc.bubbleTimer > 0) npc.bubbleTimer -= dt;
    if (!npc.nextBubble) npc.nextBubble = 3 + Math.random() * 7;
    npc.nextBubble -= dt;
    if (npc.nextBubble <= 0) {
      npc.nextBubble = 10 + Math.random() * 10;
      const anyBubbleActive = npcs.some((n) => n.bubbleTimer > 0);
      if (!anyBubbleActive && dist(npc.x, npc.y, state.player.x, state.player.y) < 8.0 && npc.ambientLines?.length) {
        npc.bubbleText = npc.ambientLines[Math.floor(Math.random() * npc.ambientLines.length)];
        npc.bubbleTimer = 3.8;
      }
    }

    if (npc.stationary || state.activeInterior) continue;

    if (!npc.waitTimer) npc.waitTimer = 1 + Math.random() * 3;
    if (npc.target) {
      const dx = npc.target.x - npc.x;
      const dy = npc.target.y - npc.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.15) {
        npc.target = null;
        npc.isMoving = false;
        npc.waitTimer = 2.5 + Math.random() * 4;
      } else {
        const sp = npc.isCat ? 1.15 : 1.35;
        const nx = npc.x + (dx / d) * sp * dt;
        const ny = npc.y + (dy / d) * sp * dt;
        if (isWalkable(nx, ny)) {
          npc.x = nx;
          npc.y = ny;
          npc.facing = { x: dx / d, y: dy / d };
          npc.isMoving = true;
        } else {
          npc.target = null;
          npc.isMoving = false;
          npc.waitTimer = 1.5;
        }
      }
    } else {
      npc.waitTimer -= dt;
      if (npc.waitTimer <= 0) {
        const rad = npc.wanderRadius || 1.5;
        const tx = npc.patrolSidewalk
          ? clamp(npc.homeX + (Math.random() - 0.5) * rad * 2, 10, 27)
          : npc.homeX + (Math.random() - 0.5) * rad * 2;
        const ty = npc.patrolSidewalk ? npc.homeY : npc.homeY + (Math.random() - 0.5) * rad * 2;
        if (isWalkable(tx, ty)) npc.target = { x: tx, y: ty };
        else npc.waitTimer = 1.5;
      }
    }
  }

  // 5. Particles (outdoor wok steam OR indoor Warung STK stove steam)
  steamTimer -= dt;
  if (steamTimer <= 0) {
    steamTimer = 0.3;
    if (!state.activeInterior) {
      state.particles.push({
        kind: 'steam',
        x: 18.45 + (Math.random() - 0.5) * 0.25,
        y: 15.55 + (Math.random() - 0.5) * 0.2,
        z: 30,
        vx: 0.08 + Math.random() * 0.08,
        vy: -0.05,
        vz: 16 + Math.random() * 8,
        size: 3.5 + Math.random() * 2.5,
        alpha: 0.85,
        life: 1.9,
        maxLife: 1.9,
        outdoorOnly: true,
      });
    } else if (state.activeInterior.id === 'warung_stk' || state.activeInterior.id === 'warung_stk_kenjeran') {
      const sx = state.activeInterior.id === 'warung_stk_kenjeran' ? 6.8 : 3.8;
      const sy = state.activeInterior.id === 'warung_stk_kenjeran' ? 2.1 : 2.3;
      state.particles.push({
        kind: 'steam',
        x: sx + (Math.random() - 0.5) * 0.2,
        y: sy + (Math.random() - 0.5) * 0.2,
        z: 28,
        vx: 0.05,
        vy: -0.04,
        vz: 15,
        size: 3 + Math.random() * 2,
        alpha: 0.8,
        life: 1.5,
        maxLife: 1.5,
        indoorOnly: true,
      });
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    if (pt.persistent) {
      pt.x += Math.cos(state.time * 0.7 + pt.phase) * dt * 0.25;
      pt.y += Math.sin(state.time * 0.9 + pt.phase) * dt * 0.22;
      pt.z = 14 + Math.sin(state.time * 1.6 + pt.phase) * 7;
      pt.alpha = 0.45 + 0.55 * Math.abs(Math.sin(state.time * 2.4 + pt.phase));
      continue;
    }
    pt.life -= dt;
    if (pt.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    pt.x += (pt.vx || 0) * dt;
    pt.y += (pt.vy || 0) * dt;
    pt.z += (pt.vz || 0) * dt;
    if (pt.kind === 'steam') pt.size += dt * 3.2;
    pt.alpha = clamp(pt.life / pt.maxLife, 0, 1);
  }

  if (state.clickMarker) {
    state.clickMarker.alpha -= dt * 2.2;
    if (state.clickMarker.alpha <= 0) state.clickMarker = null;
  }

  // 6. Camera smooth tracking
  if (!state.started) {
    state.camera.x = 17.6 + Math.sin(state.time * 0.22) * 1.4;
    state.camera.y = 16.5 + Math.cos(state.time * 0.18) * 0.8;
    state.camera.zoom = lerp(state.camera.zoom, 1.02, dt * 3);
  } else if (state.activeInterior) {
    const targetX = lerp(state.activeInterior.width * 0.5, state.player.x, 0.55);
    const targetY = lerp(state.activeInterior.height * 0.5, state.player.y, 0.55);
    state.camera.x = lerp(state.camera.x, targetX, 1 - Math.exp(-7 * dt));
    state.camera.y = lerp(state.camera.y, targetY, 1 - Math.exp(-7 * dt));
    state.camera.zoom = lerp(state.camera.zoom, state.camera.targetZoom, 1 - Math.exp(-9 * dt));
  } else {
    state.camera.x = lerp(state.camera.x, state.player.x, 1 - Math.exp(-7 * dt));
    state.camera.y = lerp(state.camera.y, state.player.y, 1 - Math.exp(-7 * dt));
    state.camera.zoom = lerp(state.camera.zoom, state.camera.targetZoom, 1 - Math.exp(-9 * dt));
  }

  // 7. Zone & Nearest interactable
  state.zone = state.activeInterior
    ? { name: state.activeInterior.name, subtitle: state.activeInterior.subtitle }
    : getZoneAt(state.player.x, state.player.y);
  state.nearestInteractable = state.started && !hud.isAnyModalOpen() ? findNearestInteractable() : null;

  hudSyncTimer -= dt;
  if (hudSyncTimer <= 0) {
    hudSyncTimer = 0.08;
    hud.updateHud(state);
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  renderer.render(state);
  requestAnimationFrame(loop);
}

hud.updateHud(state);
fetchSurabayaWeather(false);
setInterval(() => fetchSurabayaWeather(false), 10 * 60 * 1000);
requestAnimationFrame(loop);
