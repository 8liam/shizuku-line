import type { Lines, StopDialogue } from "./dialogue.types.ts"

export const KOEN = {
  arrival: [
    {
      speaker: "conductor",
      style: "announcement",
      text: "Next stop, Kōen-dōri. Kōen-dōri. Please do not look at the passenger behind you.",
      jp: "次は、公園通り。公園通り。後ろのお客様を見ないでください。",
    },
    {
      speaker: "conductor",
      style: "announcement",
      text: "The vending machine at this stop has been out of order since 1983. Thank you for your patience.",
      jp: "この駅の自動販売機は一九八三年から故障中です。ご了承ください。",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "The old man's seat is empty. A schoolgirl is sitting further down, earphones in. Humming.",
    },
  ],
  ask: [
    {
      speaker: "mio",
      text: "Oh my god, finally, someone normal. Hi. Sorry. Hi. I'm Mio.",
      jp: "やっと普通の人いた！あ、ごめん。神崎美緒です。",
    },
    {
      speaker: "mio",
      text: "I lost my phone. Pink, flip, little frog strap. I had it, like, one second ago.",
    },
    {
      speaker: "mio",
      text: "It keeps ringing. Can you hear it? Out in the park. I'm not going out there. The swings are moving.",
    },
    {
      speaker: "mio",
      text: "If it's my mom, tell her I'm on the tram. Tell her I'm on the tram. Tell her I'm on the tram.",
      jp: "ママだったら、電車に乗ってるって言って。電車に乗ってるって。電車に乗ってるって。",
    },
    {
      speaker: "narrator",
      text: "She hums a song. It stops at the same bar every time, like a scratched CD, and starts again.",
    },
  ],
  remind: [
    {
      speaker: "mio",
      text: "It's ringing by the swings. Or the vending machine. It's ringing. It's ringing. It's ringing.",
    },
  ],
  platform: [
    {
      speaker: "aoi",
      style: "thought",
      text: "A phone is ringing somewhere in the dark. The ringtone is a song I haven't heard in twenty years.",
    },
  ],
  pickup: [
    {
      speaker: "narrator",
      style: "system",
      text: "You open the phone. Static.",
    },
    {
      speaker: "woman",
      text: "...why did you get off?",
      jp: "...どうして降りたの？",
    },
  ],
  afterPickup: [
    {
      speaker: "narrator",
      text: "The screen says: 1 missed call. Mom. 14/06/1983, 23:51.",
    },
  ],
  memory: [
    {
      speaker: "mio",
      text: "You got it! Thank you thank you. Did she call? Mom always calls when it rains.",
      jp: "あった！ありがとう！ママから電話あった？雨の日はいつもかけてくるの。",
    },
    {
      speaker: "mio",
      text: "I was on the phone with her that night. Telling her I missed the early tram because of cram school.",
    },
    {
      speaker: "mio",
      text: "Then the radio up front crackled, and the driver said, really quiet, 'The brakes are wet.'",
      jp: "そしたら前の無線で、運転手さんが小さい声で「ブレーキが濡れてる」って。",
    },
    {
      speaker: "mio",
      text: "Mom said, 'Mio? You're breaking up.' And then it was just the rain. Just the rain. Just the rain.",
    },
    {
      speaker: "mio",
      text: "We'd had a fight that morning. About a skirt. It was so stupid. I never said sorry.",
      jp: "朝、ケンカしたの。スカートのことで。バカみたい。ごめんって言えなかった。",
    },
  ],
  farewell: [
    {
      speaker: "mio",
      text: "I'm gonna call her back. From outside. The signal's better outside.",
      jp: "外からかけ直す。外の方が電波いいし。",
    },
    {
      speaker: "narrator",
      text: "She walks out past the swings with the phone at her ear, still humming. The song finishes this time.",
    },
  ],
  depart: [
    {
      speaker: "aoi",
      style: "thought",
      text: "The lights are going. Here it comes.",
    },
  ],
  afterScare: [
    {
      speaker: "aoi",
      style: "thought",
      text: "Nothing. Just the lights.",
    },
    {
      speaker: "conductor",
      style: "announcement",
      text: "Passengers who have already died may remain seated.",
      jp: "すでにお亡くなりのお客様は、そのままお座りください。",
    },
  ],
} as const satisfies StopDialogue

/** Facing a window too long. */
export const KOEN_WINDOW = [
  {
    speaker: "aoi",
    style: "thought",
    text: "Hand prints. On the outside of the glass.",
  },
] as const satisfies Lines

/** After she shows up in a blackout. */
export const KOEN_BLACKOUT = [
  {
    speaker: "aoi",
    style: "thought",
    text: "There was someone at the end of the carriage. In the dark. Standing very still.",
  },
] as const satisfies Lines
