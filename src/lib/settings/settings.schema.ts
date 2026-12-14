import { z } from "zod"

/**
 * Player-editable settings. Movement is not here on purpose: auto bhop and the bhop speed clamp
 * are always on (see `src/lib/world/movement.config.ts`), and no menu may change them.
 */
export const settingsSchema = z.object({
  fov: z.number().int().min(60).max(110).default(75),
  turnSpeed: z.number().min(0.25).max(3).default(1),
  lookSensitivity: z.number().min(0.25).max(3).default(1),
  /** Ordered dithering on the final image. */
  dither: z.boolean().default(true),
  /** Affine texture wobble and vertex jitter, the cheap-console look. */
  wobble: z.boolean().default(true),
  /** Darken every other pixel row. */
  scanlines: z.boolean().default(false),
  /** 1 renders one pixel per half-cell. 2 renders half that and scales up. */
  resolutionScale: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
  rainDensity: z.number().min(0).max(1).default(0.7),
  brightness: z.number().min(0.5).max(1.5).default(1),
  /** Characters revealed per second in dialogue. 0 shows the line at once. */
  textSpeed: z.number().int().min(0).max(120).default(45),
  /** Replace full-screen faces with a polite card. */
  cowardMode: z.boolean().default(false),
  /** Ring the terminal bell on scares. */
  bell: z.boolean().default(true),
  showSpeed: z.boolean().default(true),
})

export type Settings = z.infer<typeof settingsSchema>

export const DEFAULT_GAME_SETTINGS: Settings = settingsSchema.parse({})
