/** Objective text for every step of the win path. Shown in the HUD. */
export const OBJECTIVES = {
  prologue: {
    wait: "Wait at the tram stop.",
    board: "Get on the tram.",
    riding: "Ride the tram.",
  },
  hachiman: {
    talk: "Talk to the old man asleep on the bench.",
    find: "Find Tanabe's pocket watch on the platform. Try the torii.",
    return: "Bring the watch back to Tanabe.",
    depart: "Stay on the tram.",
  },
  koen: {
    talk: "Talk to the girl with the earphones.",
    find: "Find Mio's phone. It is ringing somewhere in the park.",
    return: "Bring the phone back to Mio.",
    depart: "Stay on the tram.",
  },
  minato: {
    talk: "Talk to the child in the yellow raincoat.",
    find: "Find Sora's red boot between the containers.",
    return: "Bring the boot back to Sora.",
    depart: "Stay on the tram.",
  },
  kurokawa: {
    reveal: "Talk to the conductor.",
    run: "Reach the driver's cab at the far end. Pull the brake.",
    chase: "Run. Reach the cab.",
    cab: "Pull the brake lever.",
    stopped: "It stopped.",
  },
  caught: "You will ride the Shizuku Line forever.",
  stay: "Stay.",
} as const
