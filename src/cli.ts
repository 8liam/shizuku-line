#!/usr/bin/env node
import { runApp } from "tui"
import { createShell } from "./app.ts"
import { GAME } from "./game.config.ts"

const HELP = `${GAME.title} (${GAME.titleJp})
A first-person horror game for your terminal.

Usage: ${GAME.packageName} [--help] [--version]

Best in a truecolor terminal at 120x40 or larger (kitty, Ghostty, WezTerm, iTerm2).`

function main(argv: readonly string[]): void {
  if (argv.includes("--help") || argv.includes("-h")) {
    process.stdout.write(`${HELP}\n`)
    return
  }
  if (argv.includes("--version") || argv.includes("-v")) {
    process.stdout.write(`${process.env.npm_package_version ?? "0.1.0"}\n`)
    return
  }
  let exit: () => void = () => process.exit(0)
  const shell = createShell(() => exit())
  const app = runApp({
    fps: GAME.fps,
    heldKeys: true,
    view: (frame) => shell.view(frame),
    keys: (key) => shell.keys(key),
  })
  exit = () => app.exit(0)
}

main(process.argv.slice(2))
