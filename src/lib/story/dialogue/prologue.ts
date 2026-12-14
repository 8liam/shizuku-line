import type { DialogueLine } from "../../contracts.ts"

export const PROLOGUE = {
  intro: [
    {
      speaker: "narrator",
      text: "Amagiri 3-chome. 23:47. The konbini sign buzzes behind you. Your shift ended an hour ago.",
    },
    {
      speaker: "narrator",
      text: "It has rained for nine days. The forecast says it will rain for nine more.",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "Why am I standing at the tram stop? The trams stopped running before I was born.",
    },
    {
      speaker: "narrator",
      text: "A bell rings down the street. Two headlights in the rain. Green and cream.",
    },
  ],
  arrival: [
    {
      speaker: "conductor",
      style: "announcement",
      text: "This tram is bound for Kurokawa. Please board quickly. Please do not run for it.",
      jp: "この電車は黒川行きです。お早めにご乗車ください。駆け込み乗車はおやめください。",
    },
    {
      speaker: "aoi",
      style: "thought",
      text: "No. 7, painted on the side. Why do I know that number?",
    },
  ],
  boarding: [
    {
      speaker: "conductor",
      style: "announcement",
      text: "The doors are closing. Thank you for riding the Shizuku Line. We have been expecting you.",
      jp: "ドアが閉まります。雫線をご利用いただき、ありがとうございます。お待ちしておりました。",
    },
    {
      speaker: "narrator",
      text: "The konbini light slides away into the rain. You sit down. You are so tired.",
    },
    {
      speaker: "narrator",
      text: "The bulb above you flickers in time with the wheels. You close your eyes for one second.",
    },
  ],
} as const satisfies Record<string, readonly DialogueLine[]>
