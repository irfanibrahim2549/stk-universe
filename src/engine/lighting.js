// Dynamic Day-Afternoon-Sunset-Night Atmospheric Lighting System
import { clamp, lerp } from './iso.js';

// Keyframes across 24 hours: [hour, skyBgHex, tintR, tintG, tintB, tintAlpha, lampStrength, shadowLen, shadowAlpha]
const KEYFRAMES = [
  { h: 0,    bg: '#0b1021', r: 14,  g: 22,  b: 54,  a: 0.64, lamp: 1.0,  shadowAlpha: 0.14 },
  { h: 4.5,  bg: '#101830', r: 18,  g: 26,  b: 60,  a: 0.58, lamp: 0.95, shadowAlpha: 0.15 },
  { h: 6.2,  bg: '#3f3d56', r: 245, g: 168, b: 120, a: 0.22, lamp: 0.45, shadowAlpha: 0.22 },
  { h: 8.5,  bg: '#c7e5f5', r: 255, g: 244, b: 220, a: 0.06, lamp: 0.0,  shadowAlpha: 0.24 },
  { h: 12.5, bg: '#bfe3f2', r: 255, g: 255, b: 255, a: 0.0,  lamp: 0.0,  shadowAlpha: 0.26 },
  { h: 15.5, bg: '#d4dfda', r: 255, g: 215, b: 160, a: 0.10, lamp: 0.05, shadowAlpha: 0.26 },
  { h: 17.4, bg: '#5a3a4a', r: 235, g: 118, b: 62,  a: 0.30, lamp: 0.58, shadowAlpha: 0.24 },
  { h: 18.8, bg: '#1b1d3a', r: 28,  g: 30,  b: 72,  a: 0.54, lamp: 0.95, shadowAlpha: 0.16 },
  { h: 21.0, bg: '#0c1226', r: 14,  g: 22,  b: 54,  a: 0.64, lamp: 1.0,  shadowAlpha: 0.14 },
  { h: 24.0, bg: '#0b1021', r: 14,  g: 22,  b: 54,  a: 0.64, lamp: 1.0,  shadowAlpha: 0.14 },
];

function hexToRgb(hex) {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

export function getTimePhase(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5.5 && h < 10.5) return 'pagi';
  if (h >= 10.5 && h < 15.2) return 'siang';
  if (h >= 15.2 && h < 18.3) return 'sore';
  return 'malam';
}

export function getPhaseLabel(phase) {
  switch (phase) {
    case 'pagi': return 'Pagi Cerah';
    case 'siang': return 'Siang Hangat';
    case 'sore': return 'Senja Golden Hour';
    default: return 'Malam Syahdu';
  }
}

export function formatClock(hour) {
  const hNorm = ((hour % 24) + 24) % 24;
  const hh = Math.floor(hNorm);
  const mm = Math.floor((hNorm - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function sampleLighting(hour) {
  const h = ((hour % 24) + 24) % 24;
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (h >= KEYFRAMES[i].h && h <= KEYFRAMES[i + 1].h) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, k1.h - k0.h);
  const t = clamp((h - k0.h) / span, 0, 1);
  // Smoothstep for natural transitions
  const s = t * t * (3 - 2 * t);

  const bg0 = hexToRgb(k0.bg);
  const bg1 = hexToRgb(k1.bg);
  const bg = `rgb(${Math.round(lerp(bg0[0], bg1[0], s))}, ${Math.round(lerp(bg0[1], bg1[1], s))}, ${Math.round(lerp(bg0[2], bg1[2], s))})`;

  return {
    bg,
    tintR: Math.round(lerp(k0.r, k1.r, s)),
    tintG: Math.round(lerp(k0.g, k1.g, s)),
    tintB: Math.round(lerp(k0.b, k1.b, s)),
    tintAlpha: lerp(k0.a, k1.a, s),
    lampStrength: lerp(k0.lamp, k1.lamp, s),
    shadowAlpha: lerp(k0.shadowAlpha, k1.shadowAlpha, s),
    phase: getTimePhase(h),
    isNightish: lerp(k0.lamp, k1.lamp, s) > 0.35,
  };
}
