import assert from "node:assert/strict"
import { test } from "node:test"
import type { DialogueLine } from "../../contracts.ts"
import { CONDUCTOR } from "./conductor.ts"
import { ENDINGS } from "./endings.ts"
import { HACHIMAN } from "./hachiman.ts"
import * as koen from "./koen.ts"
import { KUROKAWA } from "./kurokawa.ts"
import * as minato from "./minato.ts"
import { PROLOGUE } from "./prologue.ts"

const MAX_LENGTH = 110
const BANNED = /[—…‘’“”]/

function collect(value: unknown, out: DialogueLine[]): DialogueLine[] {
  if (Array.isArray(value)) {
    for (const item of value) collect(item, out)
  } else if (typeof value === "object" && value !== null) {
    if ("speaker" in value && "text" in value) out.push(value as DialogueLine)
    else for (const item of Object.values(value)) collect(item, out)
  }
  return out
}

const ALL = collect([CONDUCTOR, ENDINGS, HACHIMAN, koen, KUROKAWA, minato, PROLOGUE], [])

test("there is plenty of dialogue", () => {
  assert.ok(ALL.length > 80, `${ALL.length} lines`)
})

test("every line is short and uses plain punctuation", () => {
  for (const line of ALL) {
    assert.ok(line.text.length < MAX_LENGTH, `too long: ${line.text}`)
    assert.ok(!BANNED.test(line.text), `banned character: ${line.text}`)
    if (line.jp !== undefined) assert.ok(!BANNED.test(line.jp), `banned character: ${line.jp}`)
  }
})

test("every announcement has a Japanese original", () => {
  for (const line of ALL.filter((l) => l.style === "announcement")) {
    assert.ok(line.jp !== undefined, `no jp: ${line.text}`)
  }
})
