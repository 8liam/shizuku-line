import type { SpriteId } from "../contracts.ts"
import type { SpriteArt, SpriteSource } from "./engine.types.ts"
import { FACE_PAINTERS, type FaceId, paintFace } from "./faces.ts"
import {
  EMISSIVE,
  FULL_ART,
  HALF_ART,
  PALETTE,
  type PaletteKey,
  SPRITE_HEIGHTS as H,
} from "./sprite-art.config.ts"

function isPaletteKey(char: string): char is PaletteKey {
  return Object.hasOwn(PALETTE, char)
}

function isFaceId(id: string): id is FaceId {
  return Object.hasOwn(FACE_PAINTERS, id)
}

/** Mirrors the left half of a symmetric sprite into a full one. */
function mirror(rows: readonly string[]): string[] {
  return rows.map((row) => row + [...row].reverse().join(""))
}

/** Compiles string art. Throws on ragged rows or unknown palette characters. */
export function compileArt(name: string, source: SpriteSource): SpriteArt {
  const height = source.rows.length
  const width = source.rows[0]?.length ?? 0
  const pixels = new Uint32Array(width * height)
  const mask = new Uint8Array(width * height)
  source.rows.forEach((row, y) => {
    if (row.length !== width) {
      throw new Error(`sprite ${name}: row ${y} is ${row.length} wide, expected ${width}`)
    }
    for (let x = 0; x < width; x++) {
      const char = row[x] ?? "."
      if (char === ".") continue
      if (!isPaletteKey(char)) throw new Error(`sprite ${name}: unknown palette key "${char}"`)
      pixels[y * width + x] = PALETTE[char]
      mask[y * width + x] = EMISSIVE.includes(char) ? 2 : 1
    }
  })
  return { width, height, worldHeight: source.worldHeight, pixels, mask }
}

const SOURCES = {
  conductor: { worldHeight: H.conductor, rows: mirror(HALF_ART.conductor) },
  "conductor-back": { worldHeight: H.conductor, rows: mirror(HALF_ART["conductor-back"]) },
  "conductor-noface": { worldHeight: H.conductor, rows: mirror(HALF_ART["conductor-noface"]) },
  tanabe: { worldHeight: H.tanabe, rows: FULL_ART.tanabe },
  "tanabe-awake": { worldHeight: H.tanabe, rows: FULL_ART["tanabe-awake"] },
  mio: { worldHeight: H.mio, rows: mirror(HALF_ART.mio) },
  sora: { worldHeight: H.sora, rows: FULL_ART.sora },
  woman: { worldHeight: H.woman, rows: mirror(HALF_ART.woman) },
  "woman-run": { worldHeight: H.woman, rows: FULL_ART["woman-run"] },
  watch: { worldHeight: H.watch, rows: FULL_ART.watch },
  phone: { worldHeight: H.phone, rows: FULL_ART.phone },
  boot: { worldHeight: H.boot, rows: FULL_ART.boot },
  brake: { worldHeight: H.brake, rows: FULL_ART.brake },
  strap: { worldHeight: H.strap, rows: FULL_ART.strap },
  lamp: { worldHeight: H.lamp, rows: FULL_ART.lamp },
  swing: { worldHeight: H.swing, rows: FULL_ART.swing },
  "face-woman": "face",
  "face-window": "face",
  "face-phone": "face",
  "face-conductor": "face",
  "face-caught": "face",
} as const satisfies Record<SpriteId, SpriteSource | "face">

/** Every sprite, compiled once at load. */
export const SPRITES: Readonly<Record<SpriteId, SpriteArt>> = Object.fromEntries(
  (Object.keys(SOURCES) as SpriteId[]).map((id) => {
    const source = SOURCES[id]
    if (source !== "face") return [id, compileArt(id, source)]
    if (!isFaceId(id)) throw new Error(`sprite ${id}: marked as a face but has no painter`)
    return [id, paintFace(id)]
  }),
) as Record<SpriteId, SpriteArt>
