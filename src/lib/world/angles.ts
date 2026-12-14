const DEG = Math.PI / 180

/** Wraps degrees into [-180, 180). */
export function wrapDegrees(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180
}

/** The cs-movement yaw that looks along (dx, dz). Forward is (-sin yaw, -cos yaw). */
export function yawToward(dx: number, dz: number): number {
  return Math.atan2(-dx, -dz) / DEG
}

/** Absolute angle in degrees between looking at `yaw` and looking along (dx, dz). */
export function angleOff(yaw: number, dx: number, dz: number): number {
  return Math.abs(wrapDegrees(yawToward(dx, dz) - yaw))
}

export function forwardOf(yaw: number): { x: number; z: number } {
  return { x: -Math.sin(yaw * DEG), z: -Math.cos(yaw * DEG) }
}
