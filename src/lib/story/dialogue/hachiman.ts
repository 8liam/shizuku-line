import type { StopDialogue } from "./dialogue.types.ts"

export const HACHIMAN = {
  arrival: [
    {
      speaker: "conductor",
      style: "announcement",
      text: "Next stop, Hachiman-mae. Hachiman-mae. Please mind the water.",
      jp: "次は、八幡前。八幡前。足元の水にご注意ください。",
    },
    {
      speaker: "conductor",
      style: "announcement",
      text: "Please do not bunny-hop in the aisle.",
      jp: "車内でのバニーホップはご遠慮ください。",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "I fell asleep. There's an old man on the bench across from me. Also asleep. Also holding a briefcase.",
    },
  ],
  ask: [
    {
      speaker: "tanabe",
      text: "Mm? Is this my stop? No... no. Hachiman-mae is not mine. Mine is later. Much later.",
      jp: "ん？わしの駅かね？いや...八幡前じゃない。わしのはもっと先だ。",
    },
    {
      speaker: "tanabe",
      text: "My wife is keeping dinner warm. Saba miso. She gets cross if I'm late, so I must not be late.",
    },
    {
      speaker: "tanabe",
      text: "Ah. My watch. It was my father's. I had it in my hand a moment ago, and now...",
      jp: "おや、時計がない。親父の形見なんだが...",
    },
    {
      speaker: "tanabe",
      text: "I think I dropped it out there, by the torii. Would you look? My knees are no good in the wet.",
    },
  ],
  remind: [
    {
      speaker: "tanabe",
      text: "By the torii, I think. It ticks very loudly. Or it used to.",
    },
  ],
  platform: [
    {
      speaker: "aoi",
      style: "thought",
      text: "Someone is standing at the far end of the platform. Long hair. Dripping. Not moving.",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "Don't look at her. Just find the watch.",
    },
  ],
  pickup: [
    {
      speaker: "narrator",
      text: "A silver pocket watch in the black water. The hands are stopped at 23:47. The glass is full of rain.",
    },
  ],
  afterPickup: [],
  memory: [
    {
      speaker: "tanabe",
      text: "Oh. Oh, you found it. Thank you... Hanada-san, isn't it? I'm sorry. I don't know how I know that.",
      jp: "ああ、見つけてくれたか。ありがとう...花田さん、だったかな。",
    },
    {
      speaker: "tanabe",
      text: "I remember now. It was raining like this. I'd come from my retirement party. Forty-one years at one firm.",
    },
    {
      speaker: "tanabe",
      text: "The tram was full. Wet umbrellas, everyone steaming. I had a small cake for my wife on my knees.",
    },
    {
      speaker: "tanabe",
      text: "There was a little one by the door with a smaller one. Holding hands the whole way.",
    },
    {
      speaker: "tanabe",
      text: "The older one kept saying, 'Nearly home, nearly home.' I meant to tell their mother how good they were.",
    },
    {
      speaker: "tanabe",
      text: "I never did. We didn't get to the stop.",
      jp: "言えずじまいだった。駅に着かなかったからな。",
    },
    {
      speaker: "tanabe",
      text: "She'll have kept dinner warm. She always does. Twenty years is a long time to keep a fish warm.",
    },
  ],
  farewell: [
    {
      speaker: "tanabe",
      text: "This is my stop after all. Goodnight, Hanada-san. Get home safe.",
      jp: "ここで降ります。おやすみ、花田さん。気をつけて帰りなさい。",
    },
    {
      speaker: "narrator",
      text: "He steps off into the rain with the watch held to his ear. By the torii, he is gone.",
    },
  ],
  depart: [
    {
      speaker: "aoi",
      style: "thought",
      text: "The platform is empty now. Where did she go?",
    },
  ],
  afterScare: [
    {
      speaker: "aoi",
      style: "thought",
      text: "She was right there. Two steps away. There's a puddle on the floor where she stood.",
    },
  ],
} as const satisfies StopDialogue
