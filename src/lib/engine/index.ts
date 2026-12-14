import { drawShader, type Frame, type Rect } from "tui"
import type { Framebuffer } from "../contracts.ts"

export { createFramebuffer, resizeFramebuffer } from "./framebuffer.ts"
export { renderFrame } from "./render.ts"
export { castRay, createCamera, createRayHit, makeCamera } from "./camera.ts"
export { SPRITES } from "./sprites.ts"
export { TEXTURE_INDEX, hasTexture } from "./textures.ts"
export { isOutdoors } from "./rain.ts"
export type { Camera, RayHit, SpriteArt } from "./engine.types.ts"

/**
 * Draws a framebuffer into a tui rect, one pixel per column and two per row. A framebuffer smaller
 * than the rect (resolution scale 2 or 3) is stretched with nearest sampling.
 */
export function drawFramebuffer(frame: Frame, rect: Rect, fb: Framebuffer): void {
  const sx = fb.width / Math.max(1, rect.columns)
  const sy = fb.height / Math.max(1, rect.rows * 2)
  const { pixels, width } = fb
  drawShader(frame, rect, (x, y) => pixels[Math.floor(y * sy) * width + Math.floor(x * sx)] ?? 0)
}
