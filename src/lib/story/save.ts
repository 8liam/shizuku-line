import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, join } from "node:path"
import { z } from "zod"
import { CONFIG_PATH } from "../../game.config.ts"
import { ITEM_IDS, LEVEL_IDS, type SaveData } from "../contracts.ts"

export const saveSchema = z.object({
  version: z.literal(1),
  level: z.enum(LEVEL_IDS),
  stamps: z.array(z.enum(ITEM_IDS)),
})

export type SaveFile = z.infer<typeof saveSchema>

// Compile-time check that the schema and the contract agree in both directions.
const toContract = (data: SaveFile): SaveData => data
const fromContract = (data: SaveData): SaveFile => ({ ...data, stamps: [...data.stamps] })

export function defaultSavePath(): string {
  return join(homedir(), CONFIG_PATH.dir, CONFIG_PATH.save)
}

/** Parses untrusted JSON text. Null when it is not a valid save. */
export function parseSave(raw: string): SaveData | null {
  let json: unknown
  try {
    json = JSON.parse(raw)
  } catch {
    return null
  }
  const parsed = saveSchema.safeParse(json)
  return parsed.success ? toContract(parsed.data) : null
}

/** Reads the save. Null when the file is missing, unreadable or invalid. Never throws. */
export function loadSave(path: string = defaultSavePath()): SaveData | null {
  let raw: string
  try {
    raw = readFileSync(path, "utf8")
  } catch {
    return null
  }
  return parseSave(raw)
}

/** Writes the save, creating its folder. False when the write failed. Never throws. */
export function writeSave(data: SaveData, path: string = defaultSavePath()): boolean {
  try {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, `${JSON.stringify(fromContract(data), null, 2)}\n`, "utf8")
    return true
  } catch {
    return false
  }
}
