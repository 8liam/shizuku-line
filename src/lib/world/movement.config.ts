import { DEFAULT_SETTINGS, type Settings as MovementSettings } from "@unsurf/cs-movement"

/**
 * cs-movement settings for every session. Auto bhop and the takeoff speed clamp are locked on.
 * Nothing the player can change reaches this object: build a fresh copy per player.
 */
export function movementSettings(): MovementSettings {
  const settings = structuredClone(DEFAULT_SETTINGS)
  settings.autobhop = true
  settings.bhopSpeedClamp = true
  return settings
}
