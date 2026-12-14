/** Layout and keys for the in-game screen. */
export const GAME_SCREEN = {
  /** Rows the dialogue box takes at the bottom of the screen. */
  dialogueRows: 7,
  /** Side margin around the dialogue box, cells. */
  dialogueMargin: 2,
  interactKeys: ["f", "enter"],
  pauseKeys: ["escape", "p"],
} as const

/** Shown when the terminal never reports key releases, so held keys cannot combine. */
export const HELD_KEYS_TIP = {
  text: "Tip: this terminal cannot hold two keys at once. kitty, Ghostty or WezTerm can.",
  /** Seconds of play with no key release seen before the tip shows. */
  afterSeconds: 4,
  /** Seconds the tip stays up. */
  forSeconds: 10,
} as const
