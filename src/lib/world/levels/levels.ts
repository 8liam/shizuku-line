import type { LevelDef, LevelId } from "../../contracts.ts"
import { HACHIMAN_LEVEL } from "./hachiman.level.ts"
import { KOEN_LEVEL } from "./koen.level.ts"
import { KUROKAWA_LEVEL } from "./kurokawa.level.ts"
import { MINATO_LEVEL } from "./minato.level.ts"
import { PROLOGUE_LEVEL } from "./prologue.level.ts"

export const LEVELS = {
  prologue: PROLOGUE_LEVEL,
  hachiman: HACHIMAN_LEVEL,
  koen: KOEN_LEVEL,
  minato: MINATO_LEVEL,
  kurokawa: KUROKAWA_LEVEL,
} as const satisfies Record<LevelId, LevelDef>
