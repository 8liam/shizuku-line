# Shizuku Line (雫線)

The last tram runs in the rain. It stopped running in 1983.

A first-person horror game that runs in your terminal. It is drawn with half-block pixels and dithered like a cheap 2003 console game, and you move with Counter-Strike physics. You can bunny-hop down the aisle of a haunted tram. The conductor will ask you not to.

![The tram at Hachiman-mae](docs/tram.png)

## Play

```console
npx github:8liam/shizuku-line
```

Needs Node.js 24 or later and a truecolor terminal at 120x40 or bigger.

Use kitty, Ghostty or WezTerm. They speak the kitty keyboard protocol, so the game knows when you let go of a key and you can hold W and Space together to bunny-hop. Other terminals (Terminal.app, iTerm2, anything inside tmux) only repeat the last key you pressed, so holding two keys at once does not work there. The game shows a tip when it thinks you are in one of those.

## The story

June 2003, rainy season, Amagiri. You are Aoi Hanada and you missed the last train after a night shift at the konbini. A green tram pulls up at a stop that should not exist. The Shizuku Line closed twenty years ago, after tram No. 7 failed to brake on the flooded Kurokawa underpass.

You get on. The passengers have each lost something. The conductor has no face. Something wet follows you between the stops.

Find what they lost, give it back, and get your ticket stamped. Get to the end of the line.

There are two endings. One of them is a secret.

## Controls

| Action | Keys |
|---|---|
| Move | W A S D |
| Turn | Left and right arrows, or Q and E |
| Look up and down | Up and down arrows |
| Jump, hold to bunny-hop | Space |
| Crouch | C |
| Interact, next line | F or Enter |
| Pause | Escape or P |

Auto bhop and the bhop speed clamp are always on. They show up in the settings menu as locked rows, because movement is not a setting.

## Settings

FOV, turn speed, look sensitivity, the cheap-console filter (dither, wobble, scanlines), resolution scale, rain density, brightness, text speed, terminal bell, speedometer, and coward mode. Coward mode swaps every jumpscare face for a polite card.

![A jumpscare](docs/scare.png)

Settings live in `~/.config/shizuku-line/settings.json` and progress in `~/.config/shizuku-line/save.json`.

## How it is built

| Part | Where | What it does |
|---|---|---|
| Engine | `src/lib/engine` | Grid raycaster with floor and ceiling casting, billboard sprites, rain, fog, Bayer dither, texture wobble and scare overlays. Every texture and sprite is generated in code. |
| World | `src/lib/world`, `src/lib/input` | Five levels as character grids. Each wall cell becomes a brush for [`@unsurf/cs-movement`](https://www.npmjs.com/package/@unsurf/cs-movement), which runs at 64 ticks a second. Triggers, doors and the stalker's pathfinding live here too. |
| Story | `src/lib/story` | A pure state machine: game events in, ordered commands out. All dialogue, jumpscare timelines and saves. |
| Shell | `src/components` | Boot screen, menus, HUD and dialogue box, drawn with [`tui`](https://www.npmjs.com/package/tui). |

`src/lib/game/game-runner.ts` joins them up. `src/lib/game/playthrough.test.ts` proves the game can be beaten: an autopilot drives the real physics and story from the prologue to the true ending with nothing but movement keys and the interact key.

`DESIGN.md` holds the full design, spoilers included.

## Develop

```console
npm install
npm run dev      # run from source
npm run check    # typecheck, lint, tests
npm run build    # compile to dist/
```

## Licence

MIT
