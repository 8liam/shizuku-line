import { type Frame, type Key, type Rect, drawBox, matchesShortcut, paint, text, truncate, widthOf, wrap } from "tui"
import type { DialogueLine } from "../../lib/contracts.ts"
import { SPEAKER_NAMES } from "../../lib/story/dialogue/names.ts"
import { type BoxLook, DIALOGUE_BOX, LOOKS } from "./dialogue-box.config.ts"
import type { DialogueBoxState, DialogueController } from "./dialogue-box.types.ts"

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })

function graphemes(value: string): string[] {
  return Array.from(segmenter.segment(value), (part) => part.segment)
}

function lookOf(line: DialogueLine): BoxLook {
  return LOOKS[line.style ?? DIALOGUE_BOX.defaultStyle]
}

function titleOf(line: DialogueLine): string {
  if (line.style === "announcement") return ` ${DIALOGUE_BOX.announcementTitle} `
  const name = SPEAKER_NAMES[line.speaker]
  if (name.en === "") return ""
  return ` ${name.en}  ${name.jp} `
}

/**
 * Cuts wrapped rows down to the first `shown` graphemes of the text. A row break swallows one
 * space, so each break counts as one grapheme.
 */
function revealRows(rows: readonly string[], shown: number): string[] {
  let left = shown
  const out: string[] = []
  for (const row of rows) {
    if (left <= 0) break
    const parts = graphemes(row)
    out.push(parts.slice(0, left).join(""))
    left -= parts.length + 1
  }
  return out
}

/** Draws one dialogue line in `rect`: speaker, muted Japanese above, typewriter English, ▼ hint. */
export function drawDialogueBox(frame: Frame, rect: Rect, state: DialogueBoxState): void {
  if (rect.columns < 4 || rect.rows < 3) return
  const { line } = state
  const look = lookOf(line)
  const style = (input: Parameters<typeof frame.styles.style>[0]): number => frame.styles.style(input)

  paint(frame, rect, look.fill)
  const inner = drawBox(frame.cells, rect, {
    border: look.border,
    style: style(look.frame),
    title: titleOf(line),
    titleStyle: style(look.name),
  })
  const pad = DIALOGUE_BOX.padX
  const width = inner.columns - pad * 2
  if (width <= 0 || inner.rows <= 0) return
  const x = inner.x + pad
  const place = (row: string): number => (look.centred ? x + Math.max(0, Math.floor((width - widthOf(row)) / 2)) : x)

  let y = inner.y
  const bottom = inner.y + inner.rows
  if (line.jp !== undefined) {
    const jpRows = wrap(line.jp, width)
    const kept = jpRows.slice(0, DIALOGUE_BOX.maxJpRows)
    const cut = jpRows.length > kept.length
    kept.forEach((row, i) => {
      if (y >= bottom) return
      const shown = cut && i === kept.length - 1 ? truncate(`${row}${jpRows[i + 1] ?? ""}`, width) : row
      text(frame, place(shown), y, shown, look.jp, inner)
      y += 1
    })
  }
  const rows = wrap(line.text, width)
  const visible = state.complete ? rows : revealRows(rows, state.shown)
  for (const row of visible) {
    if (y >= bottom) break
    text(frame, place(row), y, row, look.text, inner)
    y += 1
  }
  if (state.complete) {
    const glyph = DIALOGUE_BOX.continueGlyph
    text(frame, inner.x + inner.columns - widthOf(glyph), bottom - 1, glyph, look.name, inner)
  }
}

export function createDialogueController(): DialogueController {
  let lines: readonly DialogueLine[] = []
  let index = 0
  let progress = 0

  const current = (): DialogueLine | undefined => lines[index]
  const total = (): number => {
    const line = current()
    return line === undefined ? 0 : graphemes(line.text).length
  }

  const advance = (): void => {
    if (current() === undefined) return
    if (progress < total()) {
      progress = total()
      return
    }
    index += 1
    progress = 0
  }

  return {
    open: (next) => {
      lines = next
      index = 0
      progress = 0
    },
    update: (dt, textSpeed) => {
      const all = total()
      progress = textSpeed <= 0 ? all : Math.min(all, progress + dt * textSpeed)
    },
    advance,
    keys: (key: Key) => {
      if (key.event === "release" || current() === undefined) return false
      if (!DIALOGUE_BOX.advanceKeys.some((shortcut) => matchesShortcut(key, shortcut))) return false
      advance()
      return true
    },
    state: () => {
      const line = current()
      if (line === undefined) return null
      const shown = Math.floor(progress)
      return { line, shown, complete: shown >= total() }
    },
    done: () => current() === undefined,
  }
}
