import assert from "node:assert/strict"
import { test } from "node:test"
import { reportsKeyReleases } from "./terminal.ts"

test("kitty-protocol terminals report releases, others and tmux do not", () => {
  assert.equal(reportsKeyReleases({ TERM: "xterm-kitty" }), true)
  assert.equal(reportsKeyReleases({ TERM_PROGRAM: "ghostty" }), true)
  assert.equal(reportsKeyReleases({ TERM_PROGRAM: "Apple_Terminal", TERM: "xterm-256color" }), false)
  assert.equal(reportsKeyReleases({ TERM: "xterm-kitty", TMUX: "/tmp/x" }), false)
})
