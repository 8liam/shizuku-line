import assert from "node:assert/strict"
import { test } from "node:test"
import { createTestApp } from "tui"
import { createShell } from "./app.ts"

test("shell starts on the boot screen", () => {
  const shell = createShell(() => undefined)
  const app = createTestApp({ columns: 80, rows: 24, view: (f) => shell.view(f), keys: (k) => shell.keys(k) })
  assert.ok(app.screen().join("\n").includes("boot"))
})
