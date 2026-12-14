/** Renderer constants. Units are Source units, colours 0xrrggbb. */

export const CAMERA = {
  /** Most grid cells a ray walks before it gives up and calls it a wall. */
  maxRaySteps: 96,
  /** Sprites nearer than this to the eye plane are skipped. */
  nearPlane: 4,
  /** Floor and ceiling distances are clamped to this, so rows at the horizon stay finite. */
  maxPlaneDistance: 100000,
} as const

export const TEXTURE = {
  /** Every texture is this many texels across and down. One wall face or one floor cell. */
  width: 32,
  height: 64,
  /** The city-lights strip seen through tram windows. */
  cityWidth: 128,
  /** Texels a second the city streams past while the tram moves. */
  cityMovingSpeed: 46,
  cityIdleSpeed: 1.5,
  /** Texels a second the droplets on the glass run down. */
  dropSpeed: 7,
  /** Texels a second the two water ripple layers drift. */
  waterSpeedA: 3.1,
  waterSpeedB: 2.3,
  /** How hard the konbini and vending lights flicker, 0..1. */
  flicker: 0.18,
  /** Times the sky texture repeats around a full turn. */
  skyRepeat: 3,
} as const

export const LIGHT = {
  /** Light level that survives at any distance before fog. */
  ambient: 0.42,
  /** Distance at which the near-light boost has halved. */
  falloff: 260,
  /** Darkening for walls facing along Z, so corners read. */
  sideShade: 0.76,
  /** Fog never fully hides the sky, so the horizon glows. */
  skyFog: 0.55,
} as const

export const RAIN = {
  /** Screen-space streaks at rain 1. */
  maxDrops: 260,
  /** Streak length in pixels at the nearest depth. */
  maxLength: 5,
  /** Fraction of the screen height a drop falls per second. */
  minSpeed: 1.6,
  maxSpeed: 2.6,
  /** Depth range in units given to drops, for occlusion by walls. */
  nearDepth: 20,
  farDepth: 420,
  /** Streak colour and how much it lightens what is under it, 0..1. */
  colour: 0xa8b8c8,
  strength: 0.55,
  /** Sideways drift in pixels per second, for wind. */
  wind: 6,
} as const

export const POST = {
  /** Darkening of every other pixel row when scanlines are on. */
  scanline: 0.8,
  /** Texture coordinate jitter in texels when wobble is on. */
  wobbleTexels: 0.45,
  /** How fast the wobble swims, radians per second. */
  wobbleSpeed: 5,
  /** Radians of wobble phase per pixel row and per pixel column: low, so it swims, not zigzags. */
  wobbleRowFrequency: 0.13,
  wobbleColumnFrequency: 0.09,
  /** 4x4 Bayer thresholds, 0..15, added before each channel drops its low four bits. */
  bayer: [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
} as const

export const OVERLAY = {
  /** Darkening applied when a coward-mode card shows. */
  cardDarken: 0.25,
  /** Scene darkening behind a full-scale face. */
  faceBackdrop: 0.55,
  /** Chance a row tears at glitch 1. */
  glitchRowChance: 0.35,
  /** Largest tear in pixels at glitch 1, as a share of the width. */
  glitchShift: 0.18,
  /** Chance a pixel turns to colour noise at glitch 1. */
  glitchNoiseChance: 0.02,
  /** Shake and glitch change pattern this many times a second. */
  jitterRate: 30,
} as const
