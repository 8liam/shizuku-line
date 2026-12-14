import type {
  EndingId,
  EntityId,
  LevelId,
  RenderView,
  SaveData,
  ScareDef,
  ScareOverlay,
  Session,
  SessionInput,
  Story,
  StorySnapshot,
} from "../contracts.ts"
import type { Settings } from "../settings/settings.schema.ts"
import type { DialogueController } from "../../components/dialogue-box/dialogue-box.types.ts"

/** The one command that is holding up the queue, if any. */
export type Blocking =
  | { readonly kind: "none" }
  | { readonly kind: "dialogue" }
  | { readonly kind: "wait"; left: number }
  | { readonly kind: "scare"; readonly def: ScareDef; t: number; bells: number }

/** What the runner asks of the app. Kept as callbacks so tests can run without a terminal. */
export interface RunnerHooks {
  bell(): void
  save(data: SaveData): void
  clearSave(): void
  gameOver(): void
  ending(id: EndingId): void
}

export interface RunnerOptions {
  readonly save?: SaveData | null
  readonly settings: () => Settings
  readonly hooks: RunnerHooks
}

export interface GameRunner {
  readonly session: Session
  readonly story: Story
  readonly dialogue: DialogueController
  /** Advances everything by `dt` seconds of input. */
  update(dt: number, input: SessionInput): void
  /** The player pressed interact. Advances dialogue when one is open. */
  interact(): void
  /** The player chose retry on the game-over screen. */
  retry(): void
  /** The entity under the crosshair that does something now, and its prompt. */
  focus(): { readonly entity: EntityId; readonly prompt: string } | null
  view(): RenderView
  overlay(): ScareOverlay | null
  snapshot(): StorySnapshot
  readonly level: LevelId
  readonly blocking: Blocking
}
