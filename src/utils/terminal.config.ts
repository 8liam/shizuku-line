/** Terminals known to speak the kitty keyboard protocol, so they report key releases. */
export const RELEASE_TERMINALS = {
  termPrograms: ["ghostty", "wezterm", "kitty", "foot", "rio"],
  terms: ["xterm-kitty", "xterm-ghostty", "wezterm", "foot", "rio"],
  envFlags: ["KITTY_WINDOW_ID", "GHOSTTY_RESOURCES_DIR", "WEZTERM_PANE"],
} as const
