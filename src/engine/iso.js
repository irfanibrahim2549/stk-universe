// Isometric projection utilities for 2.5D open world
// Tile ratio 2:1 (classic crisp isometric diamond)

export const TILE_W = 68;
export const TILE_H = 34;
export const HALF_W = TILE_W / 2;
export const HALF_H = TILE_H / 2;

/**
 * Convert world tile coordinates (wx, wy, wz) to screen coordinates relative to world origin.
 * wx increases down-right, wy increases down-left, wz increases straight up.
 */
export function worldToIso(wx, wy, wz = 0) {
  return {
    x: (wx - wy) * HALF_W,
    y: (wx + wy) * HALF_H - wz,
  };
}

/**
 * Convert iso coordinates (relative to world origin, wz = 0) back to fractional world tile coords.
 */
export function isoToWorld(ix, iy) {
  const wx = (ix / HALF_W + iy / HALF_H) / 2;
  const wy = (iy / HALF_H - ix / HALF_W) / 2;
  return { x: wx, y: wy };
}

/**
 * Depth sort key for painter's algorithm.
 */
export function depthKey(wx, wy, bias = 0) {
  return wx + wy + bias;
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}
