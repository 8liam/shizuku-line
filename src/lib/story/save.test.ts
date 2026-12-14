import assert from "node:assert/strict"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { after, test } from "node:test"
import { createStory } from "./story.ts"
import { defaultSavePath, loadSave, parseSave, writeSave } from "./save.ts"

const dir = mkdtempSync(join(tmpdir(), "shizuku-save-"))
after(() => rmSync(dir, { recursive: true, force: true }))

test("a save round-trips through disk", () => {
  const path = join(dir, "nested", "save.json")
  const data = { version: 1, level: "koen", stamps: ["watch"] } as const
  assert.equal(writeSave(data, path), true)
  assert.deepEqual(loadSave(path), data)
})

test("a story resumes from its own save", () => {
  const path = join(dir, "story.json")
  const story = createStory({ version: 1, level: "minato", stamps: ["watch", "phone"] })
  story.start()
  writeSave(story.serialize(), path)
  const loaded = loadSave(path)
  assert.ok(loaded)
  assert.equal(createStory(loaded).snapshot().level, "minato")
})

test("invalid saves are rejected without throwing", () => {
  const path = join(dir, "bad.json")
  for (const raw of [
    "not json",
    "{}",
    JSON.stringify({ version: 2, level: "koen", stamps: [] }),
    JSON.stringify({ version: 1, level: "atlantis", stamps: [] }),
    JSON.stringify({ version: 1, level: "koen", stamps: ["umbrella"] }),
  ]) {
    writeFileSync(path, raw)
    assert.equal(loadSave(path), null, raw)
    assert.equal(parseSave(raw), null, raw)
  }
  assert.equal(loadSave(join(dir, "missing.json")), null)
})

test("the default path is under the config folder", () => {
  assert.ok(defaultSavePath().endsWith(join(".config", "shizuku-line", "save.json")))
})
