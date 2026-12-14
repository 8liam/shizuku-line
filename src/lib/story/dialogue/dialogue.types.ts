import type { DialogueLine } from "../../contracts.ts"

export type Lines = readonly DialogueLine[]

/** Everything said at one stop, in the order it plays. */
export interface StopDialogue {
  /** Announcement and first look, while the tram pulls in. */
  readonly arrival: Lines
  /** First talk with the owner: what they lost. */
  readonly ask: Lines
  /** Talking to the owner again before the item is found. */
  readonly remind: Lines
  /** First step onto the platform while searching. */
  readonly platform: Lines
  /** Picking up the item. */
  readonly pickup: Lines
  /** After the pickup scare, if the stop has one. Empty otherwise. */
  readonly afterPickup: Lines
  /** Handing it back: the memory of 14 June 1983. */
  readonly memory: Lines
  /** The owner leaves. Plays while they fade into the rain. */
  readonly farewell: Lines
  /** After the doors close, before the scare (or the fake-out). */
  readonly depart: Lines
  /** After the scare, before the next stop. */
  readonly afterScare: Lines
}
