import type { DialogueLine } from "../../contracts.ts"

/** The conductor's routine lines. Same voice at every stop until Kurokawa. */
export const CONDUCTOR = {
  doorsClosing: [
    {
      speaker: "conductor",
      style: "announcement",
      text: "The doors are closing. Please stand clear of the doors.",
      jp: "ドアが閉まります。ドアから離れてください。",
    },
  ],
  /** Cycled, one per chat, when you talk to him at a stop. */
  chatter: [
    [
      {
        speaker: "conductor",
        style: "announcement",
        text: "Tickets will be inspected at every stop. Please keep yours dry.",
        jp: "切符は各駅で拝見します。濡らさないようお願いします。",
      },
    ],
    [
      {
        speaker: "conductor",
        style: "announcement",
        text: "Please do not bunny-hop in the aisle. We have asked nicely. We will not ask again.",
        jp: "車内でのバニーホップはご遠慮ください。二度は申し上げません。",
      },
    ],
    [
      {
        speaker: "conductor",
        style: "announcement",
        text: "Umbrellas left aboard become property of the Shizuku Line. We have eleven thousand.",
        jp: "お忘れの傘は雫線のものになります。現在一万一千本ございます。",
      },
    ],
    [
      {
        speaker: "conductor",
        style: "announcement",
        text: "Please do not lean on the doors. They lead outside.",
        jp: "ドアに寄りかからないでください。外につながっております。",
      },
    ],
  ],
  stamp: [
    {
      speaker: "conductor",
      style: "speech",
      text: "Ticket, please.",
      jp: "切符を拝見します。",
    },
    {
      speaker: "narrator",
      text: "The conductor punches your ticket with a white-gloved hand. The hole is shaped like a raindrop.",
    },
  ],
} as const satisfies Record<string, readonly DialogueLine[] | readonly (readonly DialogueLine[])[]>
