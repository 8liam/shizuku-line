import type { Lines, StopDialogue } from "./dialogue.types.ts"

export const MINATO = {
  arrival: [
    {
      speaker: "conductor",
      style: "announcement",
      text: "Next stop, Minato. Minato. Keep your hands inside the windows. Something outside wants them.",
      jp: "次は、港。港。窓から手を出さないでください。外の何かが欲しがっています。",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "A child in a yellow raincoat, swinging their legs on the bench. One red boot. One bare foot.",
    },
  ],
  ask: [
    {
      speaker: "sora",
      text: "Aoi! You came. I knew you'd come.",
      jp: "あおい！来てくれた。来るって知ってた。",
    },
    {
      speaker: "sora",
      text: "Let's play tag. But I can't run. I lost my boot. The red one.",
      jp: "鬼ごっこしよう。でも走れないの。長靴なくしちゃった。赤いの。",
    },
    {
      speaker: "sora",
      text: "It's out by the big boxes. The lady is out there too. Don't let her tag you, okay?",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "I know this voice. I've known it the whole time.",
    },
  ],
  remind: [
    {
      speaker: "sora",
      text: "Between the big boxes. Be quick. She's it.",
      jp: "おっきい箱のあいだ。早くね。あの人が鬼だよ。",
    },
  ],
  platform: [
    {
      speaker: "aoi",
      style: "thought",
      text: "Containers stacked like a maze. Somewhere in the fog, water dripping off a coat.",
    },
  ],
  pickup: [
    {
      speaker: "narrator",
      text: "A small red rubber boot, left foot. Inside, in marker, in a careful adult hand: SORA.",
    },
  ],
  afterPickup: [],
  memory: [
    {
      speaker: "sora",
      text: "My boot! Now I have two. No, wait. You have the other one, don't you?",
      jp: "長靴！これで二つ。あ、ちがう。もう一つはあおいが持ってるんでしょ？",
    },
    {
      speaker: "sora",
      text: "You keep it in a box at home. You never open the box. I know. I'm not cross.",
    },
    {
      speaker: "sora",
      text: "Aoi. You climbed out the window. I saw you. I'm glad one of us did.",
      jp: "あおい。窓から出たよね。見てたよ。どっちかが出られてよかった。",
    },
    {
      speaker: "sora",
      text: "The water was so cold, and then it wasn't. It didn't hurt. I promise it didn't hurt.",
    },
    {
      speaker: "sora",
      text: "It wasn't your fault. You were five. Five is really small.",
      jp: "あおいのせいじゃないよ。五歳だったもん。五歳ってすごく小さいよ。",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "I let go of your hand. I let go.",
    },
    {
      speaker: "sora",
      text: "You had to let go to climb. That's how climbing works, silly.",
    },
  ],
  farewell: [
    {
      speaker: "sora",
      text: "Okay. You're it.",
      jp: "じゃあね。あおいが鬼だよ。",
    },
    {
      speaker: "narrator",
      text: "Sora hops off the tram in two red boots and runs into the fog, laughing. You don't chase. Not yet.",
    },
  ],
  depart: [
    {
      speaker: "aoi",
      style: "thought",
      text: "The conductor has his back to me. He's been facing the cab all night. He's turning around.",
    },
  ],
  afterScare: [
    {
      speaker: "conductor",
      style: "announcement",
      text: "Next stop, Kurokawa.",
      jp: "次は、黒川。",
    },
  ],
} as const satisfies StopDialogue

/** She is close in the dark. Played when the lurk starts. */
export const MINATO_LURK = [
  {
    speaker: "aoi",
    style: "thought",
    text: "She moves when the lights go out. Keep them on. Keep moving.",
  },
] as const satisfies Lines
