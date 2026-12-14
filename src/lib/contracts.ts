/**
 * Shared contracts between the four modules. Change only with care: every module imports these.
 *
 *   engine  (src/lib/engine)   draws a RenderView into a Framebuffer. Owns textures and sprite art.
 *   world   (src/lib/world)    levels, collision, cs-movement, input, triggers, the stalker. Owns Session.
 *   story   (src/lib/story)    dialogue, the win path, scares, saves. Owns Story.
 *   shell   (src/components)   boot, title, settings, pause, HUD, dialogue box, ending screens.
 *
 * The game screen (src/components/game-screen) glues them: it steps the Session, feeds its
 * GameEvents to the Story, runs the StoryCommands in order, and renders.
 *
 * Coordinates: Source units, Y up. Map column -> +X, map row -> +Z. Cell (c, r) spans
 * x in [c * cellSize, (c + 1) * cellSize], z in [r * cellSize, (r + 1) * cellSize].
 * Yaw is cs-movement's: degrees, 0 looks down -Z (map "north", row decreasing), and
 * forward = (-sin yaw, 0, -cos yaw). Positive yaw turns left.
 */
import type { Frame, Key } from "tui"
import type { Settings } from "./settings/settings.schema.ts"

// ---------------------------------------------------------------------------------------------
// Ids

export const LEVEL_IDS = ["prologue", "hachiman", "koen", "minato", "kurokawa"] as const
export type LevelId = (typeof LEVEL_IDS)[number]

export const CHARACTER_IDS = ["conductor", "tanabe", "mio", "sora", "woman"] as const
export type CharacterId = (typeof CHARACTER_IDS)[number]

export const ITEM_IDS = ["watch", "phone", "boot"] as const
export type ItemId = (typeof ITEM_IDS)[number]

/** Everything the player can face and interact with. */
export const ENTITY_IDS = [...CHARACTER_IDS, ...ITEM_IDS, "brake"] as const
export type EntityId = (typeof ENTITY_IDS)[number]

export const SCARE_IDS = [
  "blackout-woman",
  "window-face",
  "phone-call",
  "conductor-face",
  "caught",
  "final-chase",
] as const
export type ScareId = (typeof SCARE_IDS)[number]

export const ENDING_IDS = ["true", "stay"] as const
export type EndingId = (typeof ENDING_IDS)[number]

/** Wall, floor and ceiling textures. The engine generates each one procedurally. */
export const TEXTURE_IDS = [
  // walls
  "tram-wall",
  "tram-window",
  "tram-door",
  "tram-cab",
  "tram-bench",
  "concrete",
  "platform-edge",
  "fence",
  "shrine-wood",
  "torii",
  "vending",
  "container-red",
  "container-blue",
  "brick",
  "konbini",
  "void",
  // floors
  "wood-floor",
  "concrete-floor",
  "water",
  "gravel",
  "tile-floor",
  // ceilings
  "tram-ceiling",
  "sky",
] as const
export type TextureId = (typeof TEXTURE_IDS)[number]

/** Billboard sprites and full-screen faces. The engine owns the pixel art. */
export const SPRITE_IDS = [
  "conductor",
  "conductor-back",
  "conductor-noface",
  "tanabe",
  "tanabe-awake",
  "mio",
  "sora",
  "woman",
  "woman-run",
  "watch",
  "phone",
  "boot",
  "brake",
  "strap",
  "lamp",
  "swing",
  "face-woman",
  "face-window",
  "face-phone",
  "face-conductor",
  "face-caught",
] as const
export type SpriteId = (typeof SPRITE_IDS)[number]

// ---------------------------------------------------------------------------------------------
// Levels (authored by world, read by engine through LevelGrid)

export interface TileDef {
  readonly solid: boolean
  /** Wall texture when solid, ignored otherwise. */
  readonly wall?: TextureId
  /** Floor texture under a walkable tile. */
  readonly floor?: TextureId
  /** Ceiling texture over a walkable tile. "sky" means outdoors: rain falls here. */
  readonly ceiling?: TextureId
  /** A door tile: solid with `wall` while closed, walkable with `floor` while open. */
  readonly door?: boolean
}

export interface EntitySpawn {
  readonly id: EntityId
  readonly cell: readonly [col: number, row: number]
  readonly sprite: SpriteId
  /** Hidden entities exist but are not drawn or interactable until the story shows them. */
  readonly visible: boolean
}

export interface PropSpawn {
  readonly sprite: SpriteId
  readonly cell: readonly [col: number, row: number]
  /** Height of the sprite's feet above the floor, units. Straps and lamps hang. */
  readonly lift?: number
}

export interface TriggerDef {
  readonly id: TriggerId
  /** Inclusive cell rectangle. */
  readonly from: readonly [col: number, row: number]
  readonly to: readonly [col: number, row: number]
  /** Seconds the player must stay inside before it fires. Default 0. */
  readonly dwellSeconds?: number
  /** If set, the player must also be facing a wall with this texture within 30 degrees. */
  readonly facing?: TextureId
  /** Fires once per level load. Default true. */
  readonly once?: boolean
}

export const TRIGGER_IDS = ["board", "platform", "aboard", "window-gaze", "cab", "chase-start"] as const
export type TriggerId = (typeof TRIGGER_IDS)[number]

export interface LevelDef {
  readonly id: LevelId
  readonly name: string
  readonly nameJp: string
  /** One string per row, one character per cell. */
  readonly map: readonly string[]
  readonly legend: Readonly<Record<string, TileDef>>
  readonly spawn: { readonly cell: readonly [number, number]; readonly yaw: number }
  /** Named cells the story can move entities to, such as "behind-player" or "far-end". */
  readonly markers: Readonly<Record<string, readonly [number, number]>>
  readonly entities: readonly EntitySpawn[]
  readonly props: readonly PropSpawn[]
  readonly triggers: readonly TriggerDef[]
  readonly ambience: {
    readonly fog: number // 0xrrggbb
    /** Distance in units where fog fully hides geometry. */
    readonly fogFar: number
    /** Base light level 0..1. */
    readonly light: number
  }
}

/** A level compiled to flat arrays for the renderer. Texture values index TEXTURE_IDS. */
export interface LevelGrid {
  readonly columns: number
  readonly rows: number
  /** 1 where a cell blocks movement and rays. Mutable: doors toggle it. */
  readonly solid: Uint8Array
  readonly wall: Uint8Array
  readonly floor: Uint8Array
  readonly ceiling: Uint8Array
  readonly fog: number
  readonly fogFar: number
}

// ---------------------------------------------------------------------------------------------
// Rendering (world builds the view, engine draws it)

export interface Vec3Like {
  readonly x: number
  readonly y: number
  readonly z: number
}

export interface SpriteInstance {
  readonly sprite: SpriteId
  readonly x: number
  readonly z: number
  /** Feet height, units. */
  readonly y: number
  /** 1 is the sprite's natural size. */
  readonly scale: number
  /** 0..1, for fading out. */
  readonly alpha: number
}

/** What a scare draws on top of the 3D view at one moment. Computed by story, drawn by engine. */
export interface ScareOverlay {
  /** Full-screen face, or null. Ignored in coward mode (card shows instead). */
  readonly face: SpriteId | null
  /** 0..1 how much of the screen the face fills. */
  readonly faceScale: number
  /** Solid colour flash over everything, or null. */
  readonly flash: number | null
  readonly flashAlpha: number
  /** Camera shake in pixels. */
  readonly shake: number
  /** 0..1 row tearing and colour noise. */
  readonly glitch: number
  /** Coward-mode text card, or null. */
  readonly card: string | null
}

export interface RenderView {
  readonly grid: LevelGrid
  readonly eye: Vec3Like
  readonly yaw: number
  readonly pitch: number
  /** Seconds since the session started. */
  readonly time: number
  readonly sprites: readonly SpriteInstance[]
  /** 0 is black, 1 is the level's normal light. Includes flicker. */
  readonly lights: number
  /** Lights outside the windows stream past while the tram moves. */
  readonly tramMoving: boolean
  /** 0..1 rain intensity (settings density times story intensity). */
  readonly rain: number
  readonly overlay: ScareOverlay | null
}

export interface RenderOptions {
  readonly fov: number
  readonly dither: boolean
  readonly wobble: boolean
  readonly scanlines: boolean
  readonly brightness: number
}

/** Pixels are 0xrrggbb. Width is the view's columns; height is rows * 2 (half blocks). */
export interface Framebuffer {
  readonly width: number
  readonly height: number
  readonly pixels: Uint32Array
  readonly depth: Float32Array
}

// ---------------------------------------------------------------------------------------------
// Session (world) <-> Story

export interface SessionInput {
  readonly forward: boolean
  readonly back: boolean
  readonly left: boolean
  readonly right: boolean
  readonly jump: boolean
  readonly duck: boolean
  /** -1 turns right, 1 turns left, matching cs-movement's yaw sign. */
  readonly turn: number
  /** -1 looks down, 1 looks up. */
  readonly look: number
}

export type GameEvent =
  | { readonly type: "trigger"; readonly id: TriggerId; readonly level: LevelId }
  | { readonly type: "interact"; readonly entity: EntityId }
  | { readonly type: "caught" }
  | { readonly type: "tick"; readonly dt: number; readonly speed: number }
  | { readonly type: "retry" }

export type StalkerMode =
  | { readonly mode: "hidden" }
  /** Visible at a marker, still. */
  | { readonly mode: "stand"; readonly at: string }
  /** Only moves toward the player while the lights are below 0.2. */
  | { readonly mode: "lurk"; readonly speed: number }
  | { readonly mode: "chase"; readonly speed: number }

/** Commands the session (world) applies. Subset of StoryCommand. */
export type WorldCommand =
  | { readonly type: "load-level"; readonly level: LevelId }
  | { readonly type: "doors"; readonly open: boolean }
  | {
      readonly type: "entity"
      readonly id: EntityId
      readonly visible?: boolean
      readonly at?: string
      readonly sprite?: SpriteId
      /** Seconds to fade out, then hide. */
      readonly fadeOut?: number
    }
  | { readonly type: "stalker"; readonly stalker: StalkerMode }
  | { readonly type: "lights"; readonly level: number; readonly flicker: boolean }
  | { readonly type: "tram"; readonly moving: boolean }
  | { readonly type: "rain"; readonly intensity: number }
  /** Freeze player input (cutscenes). */
  | { readonly type: "freeze"; readonly frozen: boolean }

export interface DialogueLine {
  readonly speaker: CharacterId | "aoi" | "narrator"
  readonly text: string
  /** Japanese original, shown small above the English. */
  readonly jp?: string
  readonly style?: "speech" | "announcement" | "thought" | "system"
}

/** Commands the game screen runs in order. Dialogue, wait and scare block until finished. */
export type StoryCommand =
  | WorldCommand
  | { readonly type: "dialogue"; readonly lines: readonly DialogueLine[] }
  | { readonly type: "wait"; readonly seconds: number }
  | { readonly type: "scare"; readonly id: ScareId }
  | { readonly type: "objective"; readonly text: string }
  | { readonly type: "stamp" }
  | { readonly type: "hold"; readonly item: ItemId | null }
  | { readonly type: "save" }
  | { readonly type: "game-over" }
  | { readonly type: "ending"; readonly id: EndingId }

export interface StorySnapshot {
  readonly level: LevelId
  readonly stamps: number
  readonly holding: ItemId | null
  readonly objective: string
}

export interface ScareDef {
  readonly id: ScareId
  readonly seconds: number
  /** The overlay at `t` seconds into the scare. `coward` swaps faces for a card. */
  overlayAt(t: number, coward: boolean): ScareOverlay | null
  /** Light level override at `t`, or null to leave the session's lights alone. */
  lightsAt(t: number): number | null
  /** Seconds into the scare when the terminal bell rings. */
  readonly bellAt: readonly number[]
}

export interface Story {
  /** Commands to begin: from the save's level, or the prologue. */
  start(): readonly StoryCommand[]
  handle(event: GameEvent): readonly StoryCommand[]
  /** Interaction prompt for an entity the player faces, or null when it does nothing now. */
  promptFor(entity: EntityId): string | null
  snapshot(): StorySnapshot
  serialize(): SaveData
}

export interface SaveData {
  readonly version: 1
  readonly level: LevelId
  readonly stamps: readonly ItemId[]
}

export interface Session {
  readonly level: LevelId
  readonly grid: LevelGrid
  /** Runs fixed ticks for `dt` seconds of input. Returns events that happened. */
  step(dt: number, input: SessionInput, settings: Settings): readonly GameEvent[]
  apply(command: WorldCommand): void
  /** The visible entity the player faces within reach, ignoring story rules. */
  focus(): EntityId | null
  view(rain: number, overlay: ScareOverlay | null): RenderView
  readonly player: { readonly speed: number; readonly onGround: boolean }
}

// ---------------------------------------------------------------------------------------------
// Screens (shell)

export type Screen =
  | { readonly kind: "boot" }
  | { readonly kind: "title" }
  | { readonly kind: "settings"; readonly back: "title" | "pause" }
  | { readonly kind: "playing" }
  | { readonly kind: "paused" }
  | { readonly kind: "game-over" }
  | { readonly kind: "ending"; readonly ending: EndingId }
  | { readonly kind: "credits" }

export interface ScreenContext {
  readonly settings: Settings
  setSettings(next: Settings): void
  go(next: Screen): void
  readonly hasSave: boolean
  newGame(): void
  continueGame(): void
  quit(): void
}

export interface ScreenModule {
  view(frame: Frame, ctx: ScreenContext): void
  keys?(key: Key, ctx: ScreenContext): boolean
}
