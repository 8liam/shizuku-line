import type { SettingsRow } from "./settings-menu.types.ts"

export const SETTINGS_TEXT = {
  title: "SETTINGS",
  subtitle: "Changes apply at once. Esc saves.",
  on: "On",
  off: "Off",
  locked: "LOCKED",
  footer: "up/down: choose   left/right: change   esc: save and back",
  arrowLeft: "◂ ",
  arrowRight: " ▸",
  lockedOpen: "[",
  lockedClose: "]",
} as const

export const SETTINGS_LAYOUT = {
  width: 64,
  labelWidth: 24,
  valueWidth: 16,
  /** Rows used by the header, description and footer around the list. */
  chrome: 9,
  lockedFlashMs: 700,
  shakeHz: 38,
  shakeCells: 1,
} as const

export const SETTINGS_ROWS = [
  { kind: "number", key: "fov", label: "Field of view", description: "How much of the tram you are willing to see.", min: 60, max: 110, step: 5, decimals: 0, suffix: "°" },
  { kind: "number", key: "turnSpeed", label: "Turn speed", description: "How fast you can look away.", min: 0.25, max: 3, step: 0.25, decimals: 2, suffix: "x" },
  { kind: "number", key: "lookSensitivity", label: "Look sensitivity", description: "Up is where the straps are. Down is the water.", min: 0.25, max: 3, step: 0.25, decimals: 2, suffix: "x" },
  { kind: "toggle", key: "dither", label: "Cheap console: dither", description: "Ordered dithering, like the old days. The old days were grainy." },
  { kind: "toggle", key: "wobble", label: "Cheap console: wobble", description: "Textures wobble because the console could not afford maths." },
  { kind: "toggle", key: "scanlines", label: "Cheap console: scanlines", description: "Every other row goes dark. Authentic, if your telly was." },
  {
    kind: "choice",
    key: "resolutionScale",
    label: "Resolution scale",
    description: "Fewer pixels. Less to be scared of, technically.",
    options: [
      { value: 1, label: "Full" },
      { value: 2, label: "Half" },
      { value: 3, label: "Third" },
    ],
  },
  { kind: "number", key: "rainDensity", label: "Rain density", description: "It always rains. This decides how much.", min: 0, max: 1, step: 0.1, decimals: 0, suffix: "%", display: 100 },
  { kind: "number", key: "brightness", label: "Brightness", description: "Turning it up does not make anything less there.", min: 0.5, max: 1.5, step: 0.1, decimals: 0, suffix: "%", display: 100 },
  { kind: "number", key: "textSpeed", label: "Text speed", description: "Characters per second. The conductor reads slower.", min: 0, max: 120, step: 15, decimals: 0, suffix: " cps", zeroLabel: "Instant" },
  { kind: "toggle", key: "cowardMode", label: "Coward mode", description: "Replaces faces with a polite card. No one will know." },
  { kind: "toggle", key: "bell", label: "Terminal bell", description: "Rings on scares. It is our only sound card." },
  { kind: "toggle", key: "showSpeed", label: "Show speedometer", description: "Units per second, bottom right. For the bhop crowd." },
  { kind: "locked", label: "Auto bhop", value: "ON", description: "Movement is not a setting. It is a lifestyle." },
  { kind: "locked", label: "Bhop speed clamp", value: "ON", description: "The conductor insists. So does the physics." },
] as const satisfies readonly SettingsRow[]
