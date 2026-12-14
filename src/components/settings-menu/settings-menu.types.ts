import type { Settings } from "../../lib/settings/settings.schema.ts"

type KeysOf<T> = { [K in keyof Settings]: Settings[K] extends T ? K : never }[keyof Settings]

export type NumberKey = Exclude<KeysOf<number>, "resolutionScale">
export type ToggleKey = KeysOf<boolean>

export interface NumberRow {
  readonly kind: "number"
  readonly key: NumberKey
  readonly label: string
  readonly description: string
  readonly min: number
  readonly max: number
  readonly step: number
  readonly decimals: number
  readonly suffix: string
  /** Display multiplier, 100 for a percentage. */
  readonly display?: number
  /** Shown instead of the number when the value is 0. */
  readonly zeroLabel?: string
}

export interface ToggleRow {
  readonly kind: "toggle"
  readonly key: ToggleKey
  readonly label: string
  readonly description: string
}

export interface ChoiceRow {
  readonly kind: "choice"
  readonly key: "resolutionScale"
  readonly label: string
  readonly description: string
  readonly options: readonly { readonly value: Settings["resolutionScale"]; readonly label: string }[]
}

/** Shown, never changed. Movement is not a setting. */
export interface LockedRow {
  readonly kind: "locked"
  readonly label: string
  readonly value: string
  readonly description: string
}

export type SettingsRow = NumberRow | ToggleRow | ChoiceRow | LockedRow

export type SettingsBack = "title" | "pause"

export interface SettingsMenuOptions {
  /** Persists settings on leaving. Defaults to `saveSettings` at the config path. */
  readonly save?: (settings: Settings) => boolean
}
