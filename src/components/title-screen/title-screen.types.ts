import type { TITLE_ITEMS } from "./title-screen.config.ts"

export type TitleItemId = (typeof TITLE_ITEMS)[number]["id"]

export type TitlePhase = "press" | "menu"
