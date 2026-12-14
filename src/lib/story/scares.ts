import type { ScareDef, ScareId, ScareOverlay, SpriteId } from "../contracts.ts"
import {
  BLACKOUT_WOMAN,
  CAUGHT,
  COLOR,
  CONDUCTOR_FACE,
  COWARD,
  COWARD_CARDS,
  type FaceBeat,
  FINAL_CHASE,
  PHONE_CALL,
  WINDOW_FACE,
} from "./scares.config.ts"

/** One moment of a scare before coward mode is applied. `intense` marks where the card shows. */
interface Beat {
  readonly face: SpriteId | null
  readonly faceScale: number
  readonly flash: number | null
  readonly flashAlpha: number
  readonly shake: number
  readonly glitch: number
  readonly intense: boolean
}

const QUIET: Beat = { face: null, faceScale: 0, flash: null, flashAlpha: 0, shake: 0, glitch: 0, intense: false }

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number): number => a + (b - a) * clamp01(t)

function inFace(beat: FaceBeat, t: number): boolean {
  return t >= beat.start && t < beat.end
}

function faceScale(beat: FaceBeat, t: number): number {
  return lerp(beat.from, beat.to, beat.grow <= 0 ? 1 : (t - beat.start) / beat.grow)
}

/** Fades from 1 to 0 across the face beat, for flashes that decay. */
function decay(beat: FaceBeat, t: number): number {
  return 1 - clamp01((t - beat.start) / (beat.end - beat.start))
}

function finish(id: ScareId, beat: Beat | null, coward: boolean): ScareOverlay | null {
  if (beat === null) return null
  if (!coward) {
    return {
      face: beat.face,
      faceScale: beat.face === null ? 0 : beat.faceScale,
      flash: beat.flash,
      flashAlpha: beat.flash === null ? 0 : beat.flashAlpha,
      shake: beat.shake,
      glitch: beat.glitch,
      card: null,
    }
  }
  return {
    face: null,
    faceScale: 0,
    flash: beat.flash,
    flashAlpha: beat.flash === null ? 0 : beat.flashAlpha * COWARD.flashScale,
    shake: 0,
    glitch: beat.glitch * COWARD.glitchScale,
    card: beat.intense ? COWARD_CARDS[id] : null,
  }
}

function define(
  id: ScareId,
  seconds: number,
  bellAt: readonly number[],
  beatAt: (t: number) => Beat | null,
  lightsAt: (t: number) => number | null,
): ScareDef {
  return {
    id,
    seconds,
    bellAt,
    overlayAt: (t, coward) => (t < 0 || t >= seconds ? null : finish(id, beatAt(t), coward)),
    lightsAt: (t) => (t < 0 || t >= seconds ? null : lightsAt(t)),
  }
}

const blackoutWoman = define(
  "blackout-woman",
  BLACKOUT_WOMAN.seconds,
  BLACKOUT_WOMAN.bellAt,
  (t) => {
    const f = BLACKOUT_WOMAN.face
    if (!inFace(f, t)) return null
    return {
      face: f.face,
      faceScale: faceScale(f, t),
      flash: BLACKOUT_WOMAN.flash,
      flashAlpha: BLACKOUT_WOMAN.flashAlpha * decay(f, t),
      shake: BLACKOUT_WOMAN.shake,
      glitch: BLACKOUT_WOMAN.glitch,
      intense: true,
    }
  },
  (t) => (t < BLACKOUT_WOMAN.dark ? 0 : BLACKOUT_WOMAN.returnLight),
)

const windowFace = define(
  "window-face",
  WINDOW_FACE.seconds,
  WINDOW_FACE.bellAt,
  (t) => {
    const f = WINDOW_FACE.face
    if (!inFace(f, t)) return null
    const flashing = t < WINDOW_FACE.flashFor
    return {
      face: f.face,
      faceScale: faceScale(f, t),
      flash: flashing ? WINDOW_FACE.flash : null,
      flashAlpha: flashing ? WINDOW_FACE.flashAlpha : 0,
      shake: t < WINDOW_FACE.flashFor * 2 ? WINDOW_FACE.shake : 0,
      glitch: WINDOW_FACE.glitch,
      intense: true,
    }
  },
  () => null,
)

const phoneCall = define(
  "phone-call",
  PHONE_CALL.seconds,
  PHONE_CALL.bellAt,
  (t) => {
    const f = PHONE_CALL.face
    if (t < PHONE_CALL.staticFor) {
      return { ...QUIET, glitch: PHONE_CALL.staticGlitch * (t / PHONE_CALL.staticFor) }
    }
    if (!inFace(f, t)) return null
    return {
      face: f.face,
      faceScale: faceScale(f, t),
      flash: PHONE_CALL.flash,
      flashAlpha: PHONE_CALL.flashAlpha * decay(f, t),
      shake: PHONE_CALL.shake,
      glitch: PHONE_CALL.glitch,
      intense: true,
    }
  },
  () => null,
)

const conductorFace = define(
  "conductor-face",
  CONDUCTOR_FACE.seconds,
  CONDUCTOR_FACE.bellAt,
  (t) => {
    const f = CONDUCTOR_FACE.face
    if (!inFace(f, t)) return null
    return { ...QUIET, face: f.face, faceScale: faceScale(f, t), glitch: CONDUCTOR_FACE.glitch, intense: true }
  },
  () => CONDUCTOR_FACE.light,
)

const caught = define(
  "caught",
  CAUGHT.seconds,
  CAUGHT.bellAt,
  (t) => {
    const f = CAUGHT.face
    if (t >= CAUGHT.blackFrom) {
      return { ...QUIET, flash: COLOR.black, flashAlpha: 1, intense: true }
    }
    return {
      face: f.face,
      faceScale: faceScale(f, t),
      flash: CAUGHT.flash,
      flashAlpha: CAUGHT.flashAlpha * decay(f, t),
      shake: CAUGHT.shake,
      glitch: lerp(CAUGHT.glitchFrom, CAUGHT.glitchTo, t / CAUGHT.blackFrom),
      intense: true,
    }
  },
  () => null,
)

const finalChase = define(
  "final-chase",
  FINAL_CHASE.seconds,
  FINAL_CHASE.bellAt,
  (t) => {
    const peak = t >= FINAL_CHASE.peakAt
    return {
      ...QUIET,
      flash: FINAL_CHASE.flash,
      flashAlpha: FINAL_CHASE.flashAlpha * (peak ? 1 : t / FINAL_CHASE.peakAt),
      shake: peak ? FINAL_CHASE.shake : 0,
      glitch: peak ? FINAL_CHASE.glitch : 0,
      intense: peak,
    }
  },
  () => FINAL_CHASE.light,
)

export const SCARES: Record<ScareId, ScareDef> = {
  "blackout-woman": blackoutWoman,
  "window-face": windowFace,
  "phone-call": phoneCall,
  "conductor-face": conductorFace,
  caught,
  "final-chase": finalChase,
}
