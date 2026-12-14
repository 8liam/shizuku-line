import type { Framebuffer } from "../contracts.ts"

/** A framebuffer of `width` by `height` pixels with a per-pixel depth buffer. */
export function createFramebuffer(width: number, height: number): Framebuffer {
  const w = Math.max(1, Math.floor(width))
  const h = Math.max(1, Math.floor(height))
  return {
    width: w,
    height: h,
    pixels: new Uint32Array(w * h),
    depth: new Float32Array(w * h),
  }
}

/** The same framebuffer when the size already matches, else a fresh one. */
export function resizeFramebuffer(fb: Framebuffer, width: number, height: number): Framebuffer {
  const w = Math.max(1, Math.floor(width))
  const h = Math.max(1, Math.floor(height))
  return fb.width === w && fb.height === h ? fb : createFramebuffer(w, h)
}
