import type { CharacterId, DialogueLine, ItemId } from "../../contracts.ts"

export type Speaker = DialogueLine["speaker"]

/** Display names for the dialogue box. Narrator has none. */
export const SPEAKER_NAMES = {
  conductor: { en: "Conductor", jp: "車掌" },
  tanabe: { en: "Tanabe Genzō", jp: "田辺 源三" },
  mio: { en: "Kanzaki Mio", jp: "神崎 美緒" },
  sora: { en: "Sora", jp: "空" },
  woman: { en: "The wet woman", jp: "濡れた女" },
  aoi: { en: "Aoi", jp: "葵" },
  narrator: { en: "", jp: "" },
} as const satisfies Record<Speaker, { en: string; jp: string }>

/** How prompts name a character: "[F] Talk to Tanabe". */
export const PROMPT_NAMES = {
  conductor: "the conductor",
  tanabe: "Tanabe",
  mio: "Mio",
  sora: "Sora",
  woman: "her",
} as const satisfies Record<CharacterId, string>

export const ITEM_NAMES = {
  watch: "the pocket watch",
  phone: "the pink phone",
  boot: "the red boot",
} as const satisfies Record<ItemId, string>
