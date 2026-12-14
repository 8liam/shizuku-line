import type { DialogueLine } from "../../contracts.ts"

export const KUROKAWA = {
  arrival: [
    {
      speaker: "conductor",
      style: "announcement",
      text: "Kurokawa. Kurokawa. End of the line. Please mind the water. There is a great deal of it.",
      jp: "黒川。黒川。終点です。足元の水にご注意ください。かなりございます。",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "The carriage goes on and on. More cars than any tram could have. At the far end, a light in the cab.",
    },
  ],
  /** The conductor's human voice, for the first time. */
  reveal: [
    {
      speaker: "conductor",
      text: "You can stop listening to the announcements now. I'm tired of making them.",
      jp: "もう放送は聞かなくていい。私も、もう疲れた。",
    },
    {
      speaker: "conductor",
      text: "I was the conductor of No. 7. I punched your ticket that night. One child's fare, and one smaller.",
      jp: "私は七号車の車掌だった。あの夜、君の切符を切った。子供一枚と、もっと小さいのを一枚。",
    },
    {
      speaker: "conductor",
      text: "Kaede was driving. Shizuku Kaede. She said the brakes were wet. I told her we'd be fine.",
    },
    {
      speaker: "conductor",
      text: "I always told her we'd be fine.",
      jp: "いつも、大丈夫だって言ってたんだ。",
    },
    {
      speaker: "conductor",
      text: "She has driven the same three minutes for twenty years. None of us who stayed can stop it.",
    },
    {
      speaker: "conductor",
      text: "Only someone who got off can pull that lever. Only you. That's why we waited.",
      jp: "降りた人にしか、あのレバーは引けない。君だけだ。だから待っていた。",
    },
    {
      speaker: "conductor",
      text: "The cab is at the far end. She won't want you to reach it. She doesn't want to be alone again.",
    },
    {
      speaker: "conductor",
      text: "Run, Hanada-san. Or, if you're too tired to run, sit. Nobody will make you get off.",
      jp: "走りなさい、花田さん。疲れたなら座っていい。誰も降りろとは言わない。",
    },
  ],
  /** Talking to him again before the chase. */
  urge: [
    {
      speaker: "conductor",
      text: "Go on. I'll stay here. I'm good at staying.",
    },
  ],
  scream: [
    {
      speaker: "woman",
      text: "Don't get off!",
      jp: "降りないで！",
    },
    {
      speaker: "narrator",
      style: "system",
      text: "[screaming]",
    },
  ],
  brake: [
    {
      speaker: "narrator",
      text: "You pull. The lever is cold and very heavy, and then it isn't. Every wheel screams at once.",
    },
    {
      speaker: "narrator",
      text: "Through the windscreen: black water, an arm's length away. The tram does not go in.",
    },
  ],
  thanks: [
    {
      speaker: "woman",
      text: "Thank you.",
      jp: "ありがとう。",
    },
    {
      speaker: "woman",
      text: "I couldn't stop it.",
      jp: "止められなかった。",
    },
    {
      speaker: "narrator",
      text: "She sits down in the driver's seat and puts both hands in her lap. Water runs off her hair. Then it stops.",
    },
    {
      speaker: "conductor",
      text: "Last stop. Thank you for riding the Shizuku Line. Mind the step on your way out.",
      jp: "終点です。雫線をご利用いただき、ありがとうございました。お足元にお気をつけて。",
    },
  ],
} as const satisfies Record<string, readonly DialogueLine[]>
