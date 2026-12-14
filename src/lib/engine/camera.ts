import type { LevelGrid } from "../contracts.ts"
import { CAMERA } from "./engine.config.ts"
import type { Camera, RayHit } from "./engine.types.ts"

const DEG = Math.PI / 180

/**
 * The camera basis for a view. Yaw is cs-movement's: degrees, forward = (-sin yaw, -cos yaw) on
 * (x, z), positive yaw turns left, so right = (cos yaw, -sin yaw). Pitch is degrees, positive looks
 * up, which moves the horizon down the screen. `fov` is horizontal, in degrees.
 */
export function makeCamera(
  yaw: number,
  pitch: number,
  fov: number,
  width: number,
  height: number,
  out: Camera,
): Camera {
  const y = yaw * DEG
  out.forwardX = -Math.sin(y)
  out.forwardZ = -Math.cos(y)
  out.rightX = Math.cos(y)
  out.rightZ = -Math.sin(y)
  out.tanHalf = Math.tan((fov * DEG) / 2)
  out.focal = width / 2 / out.tanHalf
  out.horizon = height / 2 + out.focal * Math.tan(pitch * DEG)
  return out
}

export function createCamera(): Camera {
  return { forwardX: 0, forwardZ: -1, rightX: 1, rightZ: 0, tanHalf: 1, focal: 1, horizon: 0 }
}

export function createRayHit(): RayHit {
  return { distance: 0, side: 0, u: 0, cell: -1, texture: 0 }
}

/**
 * Grid DDA from (px, pz) in cell units along (dx, dz). `distance` is in cell units along the ray
 * parameter, which is perpendicular depth when the direction's forward component is 1. Leaving the
 * grid counts as a wall, so open-edged levels never loop.
 */
export function castRay(
  grid: LevelGrid,
  px: number,
  pz: number,
  dx: number,
  dz: number,
  voidTexture: number,
  out: RayHit,
): RayHit {
  let mapX = Math.floor(px)
  let mapZ = Math.floor(pz)
  const deltaX = dx === 0 ? 1e30 : Math.abs(1 / dx)
  const deltaZ = dz === 0 ? 1e30 : Math.abs(1 / dz)
  const stepX = dx < 0 ? -1 : 1
  const stepZ = dz < 0 ? -1 : 1
  let sideX = dx < 0 ? (px - mapX) * deltaX : (mapX + 1 - px) * deltaX
  let sideZ = dz < 0 ? (pz - mapZ) * deltaZ : (mapZ + 1 - pz) * deltaZ
  let side: 0 | 1 = 0
  let cell = -1
  let texture = voidTexture
  for (let step = 0; step < CAMERA.maxRaySteps; step++) {
    if (sideX < sideZ) {
      sideX += deltaX
      mapX += stepX
      side = 0
    } else {
      sideZ += deltaZ
      mapZ += stepZ
      side = 1
    }
    if (mapX < 0 || mapZ < 0 || mapX >= grid.columns || mapZ >= grid.rows) {
      cell = -1
      texture = voidTexture
      break
    }
    const index = mapZ * grid.columns + mapX
    if ((grid.solid[index] ?? 1) !== 0) {
      cell = index
      texture = grid.wall[index] ?? voidTexture
      break
    }
  }
  const distance = side === 0 ? sideX - deltaX : sideZ - deltaZ
  let u = side === 0 ? pz + distance * dz : px + distance * dx
  u -= Math.floor(u)
  if ((side === 0 && dx > 0) || (side === 1 && dz < 0)) {
    u = 1 - u
  }
  out.distance = distance
  out.side = side
  out.u = u
  out.cell = cell
  out.texture = texture
  return out
}
