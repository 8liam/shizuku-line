import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { SPRITE_IDS, TEXTURE_IDS, type RenderOptions, type RenderView, type SpriteInstance } from "../contracts.ts"
import { WORLD } from "../../game.config.ts"
import {
  castRay,
  createCamera,
  createFramebuffer,
  createRayHit,
  hasTexture,
  makeCamera,
  renderFrame,
  resizeFramebuffer,
  SPRITES,
  TEXTURE_INDEX,
} from "./index.ts"
import { buildGrid, type GridTile } from "./test-grid.ts"

const CS = WORLD.cellSize
const PLAIN: RenderOptions = { fov: 75, dither: false, wobble: false, scanlines: false, brightness: 1 }
const LEGEND: Readonly<Record<string, GridTile>> = {
  "#": { solid: true, wall: "concrete" },
  ".": { solid: false, floor: "wood-floor", ceiling: "tram-ceiling" },
}
const ROOM = ["#########", "#.......#", "#.......#", "#.......#", "#.......#", "#.......#", "#.......#", "#.......#", "#########"]

function view(overrides: Partial<RenderView> = {}): RenderView {
  return {
    grid: buildGrid(ROOM, LEGEND, 0x101418, 2000),
    eye: { x: 4.5 * CS, y: 64, z: 6.5 * CS },
    yaw: 0,
    pitch: 0,
    time: 1,
    sprites: [],
    lights: 1,
    tramMoving: false,
    rain: 0,
    overlay: null,
    ...overrides,
  }
}

function render(v: RenderView, opts: RenderOptions = PLAIN) {
  const fb = createFramebuffer(96, 54)
  renderFrame(fb, v, opts)
  return fb
}

describe("framebuffer", () => {
  it("sizes pixels and depth to width times height", () => {
    const fb = createFramebuffer(160, 90)
    assert.equal(fb.width, 160)
    assert.equal(fb.height, 90)
    assert.equal(fb.pixels.length, 160 * 90)
    assert.equal(fb.depth.length, 160 * 90)
  })

  it("keeps the same buffer when the size matches and replaces it otherwise", () => {
    const fb = createFramebuffer(40, 20)
    assert.equal(resizeFramebuffer(fb, 40, 20), fb)
    const bigger = resizeFramebuffer(fb, 80, 30)
    assert.notEqual(bigger, fb)
    assert.equal(bigger.pixels.length, 80 * 30)
  })
})

describe("camera and raycast", () => {
  it("hits the wall straight ahead at the expected distance", () => {
    const camera = makeCamera(0, 0, 75, 96, 54, createCamera())
    const grid = buildGrid(ROOM, LEGEND, 0, 2000)
    const hit = castRay(grid, 4.5, 6.5, camera.forwardX, camera.forwardZ, TEXTURE_INDEX.void, createRayHit())
    // North wall is row 0, so its face is at z = 1 cell: 5.5 cells ahead.
    assert.ok(Math.abs(hit.distance - 5.5) < 1e-9)
    assert.equal(hit.texture, TEXTURE_INDEX.concrete)
    assert.equal(hit.side, 1)
  })

  it("follows cs-movement yaw: 90 degrees faces -X", () => {
    const camera = makeCamera(90, 0, 75, 96, 54, createCamera())
    assert.ok(Math.abs(camera.forwardX + 1) < 1e-9)
    assert.ok(Math.abs(camera.forwardZ) < 1e-9)
    assert.ok(Math.abs(camera.rightZ + 1) < 1e-9)
  })

  it("puts the horizon below the middle when looking up", () => {
    const camera = makeCamera(0, 10, 75, 96, 54, createCamera())
    assert.ok(camera.horizon > 27)
  })

  it("draws a pillar ahead and to the right in the right half of the screen", () => {
    const room = ROOM.map((row, r) => (r === 3 ? "#.....#.#" : row))
    const fb = render(view({ grid: buildGrid(room, LEGEND, 0x101418, 2000) }))
    const row = Math.floor(fb.height / 2) * fb.width
    let left = Infinity
    let right = Infinity
    for (let x = 0; x < fb.width; x++) {
      const d = fb.depth[row + x] ?? Infinity
      if (x < fb.width / 2) left = Math.min(left, d)
      else right = Math.min(right, d)
    }
    assert.ok(right < left, `pillar depth ${right} should be nearer than ${left}`)
  })

  it("moves the picture when the eye rises, as in a jump", () => {
    const low = render(view())
    const high = render(view({ eye: { x: 4.5 * CS, y: 100, z: 6.5 * CS } }))
    assert.notDeepEqual(low.pixels, high.pixels)
  })
})

describe("sprites", () => {
  const ghost: SpriteInstance = { sprite: "woman", x: 4.5 * CS, z: 2.5 * CS, y: 0, scale: 1, alpha: 1 }

  it("draws a sprite in open space", () => {
    const without = render(view())
    const withSprite = render(view({ sprites: [ghost] }))
    assert.notDeepEqual(withSprite.pixels, without.pixels)
  })

  it("hides a sprite behind a wall", () => {
    const walled = ROOM.map((row, r) => (r === 4 ? "#########" : row))
    const grid = buildGrid(walled, LEGEND, 0x101418, 2000)
    const without = render(view({ grid }))
    const withSprite = render(view({ grid, sprites: [ghost] }))
    assert.deepEqual(withSprite.pixels, without.pixels)
  })
})

describe("lighting and overlay", () => {
  it("draws black with the lights off", () => {
    const fb = render(view({ lights: 0 }))
    assert.ok(fb.pixels.every((c) => c === 0))
  })

  it("darkens for a coward-mode card and draws a face otherwise", () => {
    const base = render(view())
    const card = render(view({ overlay: { face: null, faceScale: 0, flash: null, flashAlpha: 0, shake: 0, glitch: 0, card: "x" } }))
    const centre = Math.floor(base.height / 2) * base.width + Math.floor(base.width / 2)
    assert.ok((card.pixels[centre] ?? 0) < (base.pixels[centre] ?? 0) || base.pixels[centre] === 0)
    const face = render(view({ overlay: { face: "face-woman", faceScale: 1, flash: null, flashAlpha: 0, shake: 0, glitch: 0, card: null } }))
    assert.notDeepEqual(face.pixels, base.pixels)
  })
})

describe("art coverage", () => {
  for (const id of TEXTURE_IDS) {
    it(`texture ${id} has art`, () => assert.ok(hasTexture(id)))
  }
  for (const id of SPRITE_IDS) {
    it(`sprite ${id} has art`, () => {
      const art = SPRITES[id]
      assert.ok(art.width > 0 && art.height > 0)
      assert.ok(art.mask.some((m) => m > 0))
      if (id.startsWith("face-")) assert.ok(art.width >= 48 && art.height >= 48)
    })
  }
})
