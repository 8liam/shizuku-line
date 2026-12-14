#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { runApp } from "tui"
import { createShell } from "./app.ts"
import { GAME } from "./game.config.ts"
import { loadSettings } from "./lib/settings/settings-store.ts"

const HELP = `${GAME.title} (${GAME.titleJp})
The last tram runs in the rain. A first-person horror game for your terminal.

Usage: ${GAME.packageName} [--help] [--version]

Controls: WASD move, arrows or Q/E turn, up/down look, space jump (hold to bhop),
C crouch, F or Enter interact, Esc pause.

Best in a truecolor terminal at 120x40 or larger (kitty, Ghostty, WezTerm, iTerm2).`

function version(): string {
  const raw: unknown = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  if (typeof raw === "object" && raw !== null && "version" in raw && typeof raw.version === "string") return raw.version
  return "unknown"
}

function main(argv: readonly string[]): void {
  if (argv.includes("--help") || argv.includes("-h")) {
    process.stdout.write(`${HELP}\n`)
    return
  }
  if (argv.includes("--version") || argv.includes("-v")) {
    process.stdout.write(`${version()}\n`)
    return
  }
  let exit: () => void = () => process.exit(0)
  const shell = createShell({ quit: () => exit(), settings: loadSettings() })
  const app = runApp({
    fps: GAME.fps,
    heldKeys: true,
    view: (frame) => shell.view(frame),
    keys: (key) => shell.keys(key),
  })
  exit = () => app.exit(0)
}

main(process.argv.slice(2))
