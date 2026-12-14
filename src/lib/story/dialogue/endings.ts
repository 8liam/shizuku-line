import type { DialogueLine } from "../../contracts.ts"

export const ENDINGS = {
  true: [
    {
      speaker: "narrator",
      text: "Dawn. The rain has stopped. You are on the bench at Amagiri 3-chome.",
    },
    {
      speaker: "narrator",
      text: "In your hand is a wet tram ticket with four stamps. Each hole is shaped like a raindrop.",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "When I get home, I'm going to open the box.",
    },
  ],
  stay: [
    {
      speaker: "narrator",
      text: "You sit down on the bench. The seat is warm, as if someone just left it.",
    },
    {
      speaker: "woman",
      text: "...stay.",
      jp: "...いて。",
    },
    {
      speaker: "sora",
      text: "Aoi! You're it.",
      jp: "あおい、つかまえた！",
    },
    {
      speaker: "narrator",
      text: "The tram goes down into the water, and it isn't cold. Nobody aboard is alone.",
    },
  ],
} as const satisfies Record<string, readonly DialogueLine[]>
