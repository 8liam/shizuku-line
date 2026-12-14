/** Mutable camera basis, filled once per frame. */
export interface Camera {
  forwardX: number
  forwardZ: number
  rightX: number
  rightZ: number
  /** tan(fov / 2). */
  tanHalf: number
  /** Pixels per unit at depth 1. */
  focal: number
  /** Screen row of the horizon, after pitch. */
  horizon: number
}

/** What one ray found. Reused between columns. */
export interface RayHit {
  /** Cell units along the ray parameter. */
  distance: number
  /** 0 when the ray crossed an X boundary, 1 for a Z boundary. */
  side: 0 | 1
  /** 0..1 across the wall face. */
  u: number
  /** Index of the hit cell, -1 when the ray left the grid. */
  cell: number
  /** Index into TEXTURE_IDS. */
  texture: number
}

/** Pixel art compiled for drawing. */
export interface SpriteArt {
  readonly width: number
  readonly height: number
  /** Height in world units at scale 1. */
  readonly worldHeight: number
  readonly pixels: Uint32Array
  /** 0 transparent, 1 lit by the scene, 2 emissive (ignores darkness, still fogged). */
  readonly mask: Uint8Array
}

/** String art: one string per row, one palette character per pixel, "." transparent. */
export interface SpriteSource {
  readonly worldHeight: number
  readonly rows: readonly string[]
}
