/** Marker names the story can move entities to. Every level defines all of them. */
export const MARKERS = {
  conductorPost: "conductor-post",
  platformFar: "platform-far",
  aisleFar: "aisle-far",
  aisleNear: "aisle-near",
  ownerExit: "owner-exit",
  cab: "cab",
} as const

export type MarkerName = (typeof MARKERS)[keyof typeof MARKERS]

/** Not stored in any level: the session computes it from where the player looks. */
export const BEHIND_PLAYER = "behind-player"

export const REQUIRED_MARKERS: readonly MarkerName[] = Object.values(MARKERS)
