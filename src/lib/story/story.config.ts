import type { CharacterId, ItemId, LevelId, ScareId, SpriteId } from "../contracts.ts"

/** Level markers the world defines. The story only moves entities to these. */
export const MARKERS = [
  "conductor-post",
  "behind-player",
  "platform-far",
  "aisle-far",
  "aisle-near",
  "owner-exit",
  "cab",
] as const
export type Marker = (typeof MARKERS)[number]

/** The three stops where a passenger gets off. */
export const STOP_LEVELS = ["hachiman", "koen", "minato"] as const satisfies readonly LevelId[]
export type StopLevel = (typeof STOP_LEVELS)[number]

export const LEVEL_ORDER = ["prologue", "hachiman", "koen", "minato", "kurokawa"] as const satisfies readonly LevelId[]

/** Stamps a player must hold when a level begins. A save's stamps are derived from this. */
export const STAMPS_AT_START = {
  prologue: [],
  hachiman: [],
  koen: ["watch"],
  minato: ["watch", "phone"],
  kurokawa: ["watch", "phone", "boot"],
} as const satisfies Record<LevelId, readonly ItemId[]>

export interface StopDef {
  readonly owner: CharacterId
  readonly ownerSprite: SpriteId
  /** Sprite while talking, if it changes (Tanabe wakes up). */
  readonly ownerTalkSprite: SpriteId | null
  readonly item: ItemId
  /** Scare played the moment the item is picked up, if any. */
  readonly pickupScare: ScareId | null
  /** Scare played after the doors close, if any. */
  readonly departScare: ScareId | null
  readonly next: LevelId
}

export const STOPS = {
  hachiman: {
    owner: "tanabe",
    ownerSprite: "tanabe",
    ownerTalkSprite: "tanabe-awake",
    item: "watch",
    pickupScare: null,
    departScare: "blackout-woman",
    next: "koen",
  },
  koen: {
    owner: "mio",
    ownerSprite: "mio",
    ownerTalkSprite: null,
    item: "phone",
    pickupScare: "phone-call",
    departScare: null,
    next: "minato",
  },
  minato: {
    owner: "sora",
    ownerSprite: "sora",
    ownerTalkSprite: null,
    item: "boot",
    pickupScare: null,
    departScare: "conductor-face",
    next: "kurokawa",
  },
} as const satisfies Record<StopLevel, StopDef>

/** Ambience per level: light 0..1, flicker, rain 0..1. The tram gets darker as you go. */
export const AMBIENCE = {
  prologue: { light: 0.9, flicker: false, rain: 0.7 },
  hachiman: { light: 0.85, flicker: false, rain: 0.7 },
  koen: { light: 0.7, flicker: true, rain: 0.8 },
  minato: { light: 0.55, flicker: true, rain: 0.9 },
  kurokawa: { light: 0.4, flicker: true, rain: 1 },
} as const satisfies Record<LevelId, { light: number; flicker: boolean; rain: number }>

export const STALKER = {
  /** Minato: she creeps forward while the lights are out. Units per second. */
  lurkSpeed: 60,
  /** Kurokawa: she runs. Clamped bhop speed is a little faster, so doors decide it. */
  chaseSpeed: 260,
} as const

export const TIMING = {
  /** Seconds the prologue tram takes to pull in. */
  prologueArrive: 2.5,
  /** Seconds the owner takes to fade into the rain. */
  ownerFade: 3,
  /** Pause after the doors close, before the scare or the fake-out. */
  afterDoors: 1.2,
  /** A blackout in Kōen-dōri, when she shows up in the aisle. */
  koenBlackout: 0.9,
  /** Light level during a story blackout. */
  blackoutLight: 0.03,
  /** Light level in the departure flicker. */
  flickerLight: 0.25,
  /** Rain intensity just before a scare. Rain gets louder first. */
  preScareRain: 1,
  /** Pause after the brake, before she speaks. */
  brakeSettle: 2,
  /** Pause on the bench before the stay ending rolls. */
  staySettle: 1.5,
  /** Red light level during the chase. */
  chaseLight: 0.35,
} as const

export const STAY = {
  /** Seconds of standing still before the chase that end the game as `stay`. */
  seconds: 20,
  /** Speeds at or below this count as standing still. Units per second. */
  stillSpeed: 5,
} as const

/** "[F] Talk to Tanabe". Key label and verbs. */
export const PROMPT = {
  key: "[F]",
  talk: "Talk to",
  pickUp: "Pick up",
  give: "Give",
  brake: "Pull the brake",
} as const
