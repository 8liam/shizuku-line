# Shizuku Line: design bible

Every delegate reads this before writing code or dialogue. Contracts live in `src/lib/contracts.ts`. Constants live in `src/game.config.ts`.

## Pitch

The last tram runs in the rain. It stopped running in 1983.

A first-person horror game drawn in the terminal with half-block pixels. It looks like a cheap 2003 PS2 game on purpose: dithered colour, wobbly textures, fog hiding the draw distance, a boot screen for a console that never existed. Movement is Counter-Strike movement through `@unsurf/cs-movement`, with auto bunny-hop and the takeoff speed clamp locked on. You can bhop down the aisle of a haunted tram. The conductor will ask you not to.

## Setting

- City: Amagiri (雨霧, "rain fog"), a fictional port city in Japan. The game takes place in June 2003, during tsuyu, the rainy season.
- The Shizuku Line (雫線, "droplet line"): a tram line closed in June 1983, after tram No. 7 failed to brake on the flooded Kurokawa underpass and went under the water with five people aboard.
- The tram: a green and cream 1960s single-car tram. Wooden floor, long bench seats along both walls, hanging straps, rain on every window, one bulb that flickers. A driver's cab at the front end behind a door.
- It rains in every scene. It never stops until the true ending.

## The player

Aoi Hanada (花田 葵), 25, night shift at a 24-hour konbini. Never seen, first person only. Use "you" in prompts. Other characters call them "Aoi" or "Hanada-san". Never use gendered words for Aoi.

What Aoi does not remember at the start: at five years old, Aoi was on tram No. 7 with their little sibling Sora. Aoi climbed out through a broken window. Sora did not.

## Characters

| Id | Name | Role | Voice |
|---|---|---|---|
| `conductor` | The Conductor (車掌) | Faceless man in a navy uniform, cap, white gloves. Hub character. Punches your ticket at each stop. | Formal station announcements. "Next stop, Hachiman-mae. Hachiman-mae. Please mind the water." Slips into a tired, kind human voice near the end. |
| `tanabe` | Tanabe Genzō (田辺 源三) | Retired salaryman, 60s, asleep on the bench with his briefcase. Talks in his sleep. | Rambling, polite, half-dreaming. Mentions his wife waiting with dinner. |
| `mio` | Kanzaki Mio (神崎 美緒) | High-school student, 17, sailor uniform, earphones. | Bright, fast, then repeats herself like a skipping CD. Hums a song that cuts off at the same bar. |
| `sora` | Sora (空) | Small child in a yellow raincoat, one red rubber boot missing. | Simple words. Wants to play tag. Knows Aoi's name. |
| `woman` | The Wet Woman (濡れた女) | Long black hair, dripping coat, no visible face. Antagonist. She is Shizuku Kaede (雫 楓), the driver of tram No. 7. | Almost never speaks. When she does, it is one or two words in Japanese with a translation: 見ないで ("don't look"), 降りないで ("don't get off"). |

The Wet Woman is not evil. She has driven the same three minutes for twenty years trying to stop the tram before the water. She keeps passengers aboard because if they get off she is alone in the dark again. When she catches you, you ride with her forever (game over, retry from the last stop).

## Structure and win path

The game is five levels. Each level after the prologue is the tram carriage plus the platform of one stop, joined by the tram's side doors. The doors open when the conductor announces the stop and the tram halts.

1. `prologue`: Amagiri 3-chome, a street tram stop beside a konbini at 23:47. Rain. A tram arrives that should not exist. Walk on. The doors close. Fade, and you wake up aboard.
2. `hachiman`: Hachiman-mae, a flooded shrine stop with a red torii standing in black water. Owner: Tanabe. Item: his pocket watch, stopped at 23:47. It is on the platform at the foot of the torii.
3. `koen`: Kōen-dōri, a park stop with rusted swings and a dead vending machine. Owner: Mio. Item: her pink flip phone. It is ringing somewhere in the park. Answering it triggers the phone scare.
4. `minato`: Minato, the docks, shipping containers and a crane in the fog. Owner: Sora. Item: one red rubber boot, between two containers.
5. `kurokawa`: Kurokawa underpass, the end of the line. The carriage is impossibly long, many cars coupled. The Wet Woman chases you. Reach the driver's cab at the far end and pull the brake lever.

Loop per stop:

1. Conductor announces the stop. Tram halts, doors open.
2. Talk to the owner (on the tram). They describe what they lost.
3. Find the item on the platform and pick it up (interact).
4. Return it to the owner (interact). They tell one memory of the night of the crash, the conductor stamps your ticket, the owner walks off the tram into the rain and fades out.
5. Get back on. The doors close. Lights flicker. Scare. Next stop.

The tram gets darker and emptier as you go. The Wet Woman gets bolder: stop 1 she is only a shape on the platform, stop 2 she appears in blackouts, stop 3 she stalks slowly when the lights go out, stop 4 she runs.

Memories, in order, rebuild the night of 14 June 1983:

- Tanabe: the tram was full, the rain was loud, he was going home late because of a retirement party. He saw a little child with a sibling, holding hands.
- Mio: she heard the driver say "the brakes are wet" on the radio. She was on the phone with her mother. The call cut out.
- Sora: "Aoi. You climbed out the window. I saw you. I'm glad one of us did. It wasn't your fault." Sora gives back the second boot memory: Aoi has always kept one red boot in a box at home.

The final level:

- The Conductor speaks in a human voice for the first time: he was the conductor of No. 7. He has been waiting for the one passenger who got off to come back, because only someone who left can stop it.
- The Wet Woman chases. Bhop down the endless carriage. Bhop speed is clamped, so you cannot just outrun her forever: doors between cars close behind you and slow her.
- Pull the brake lever in the cab (interact). The tram stops before the water. She stops. She says ありがとう ("thank you"). Then: "I couldn't stop it."

## Endings

| Id | How | What happens |
|---|---|---|
| `true` | Pull the brake in `kurokawa` with all three stamps. | Dawn. The rain stops. You are at Amagiri 3-chome on a bench, holding a wet ticket with four stamps. Credits. |
| `caught` | The Wet Woman reaches you. | Game-over card: "You will ride the Shizuku Line forever." Retry from the start of the current stop. Not a real ending. |
| `stay` | In `kurokawa`, sit down on the bench and wait instead of running (stand still for 20 s while she is not chasing). | Secret ending. You ride with them. Bittersweet credits. |

The game is beaten when the `true` ending plays. It saves progress per stop.

## Jumpscares

All scares are designed and owned by the story module and drawn by the engine. Each has a "coward mode" fallback: instead of the face, a polite grey card that reads "A jumpscare happened here. Please imagine it."

| Id | When | What |
|---|---|---|
| `blackout-woman` | Doors close after `hachiman`. | Lights cut for about 1.2 s. When they come back, the Wet Woman stands 2 cells in front of you. Bell, red flash, screen shake, her face fills the screen for 0.4 s, then she is gone. |
| `window-face` | In `koen`, facing a tram window for 3 s. | A pale face slams into the glass from outside. Hand prints stay on the window. |
| `phone-call` | Picking up Mio's phone. | Static, then the subtitle "...why did you get off?" and a full-screen face. |
| `conductor-face` | After `minato`, the conductor turns around slowly. | No face under the cap. Close-up. Not a lunge, a long stare. Then he says "Next stop, Kurokawa." |
| `caught` | The Wet Woman reaches you. | Full-screen face, heavy glitch, bell, game-over card. |
| `final-chase` | Start of the chase in `kurokawa`. | All lights go red, she screams (subtitle), sprint animation. |

Fake-outs are fine and encouraged. The rain gets louder (denser) before scares.

## Tone and PS2 piss-take

- The boot screen is a parody of an early-2000s console boot. The console is the "PRAYSTATION 2" by "Shoddy Computer Entertainment". Never use the real console's name, its maker's name or its logo.
- Boot: black, a low hum (terminal bell is the only sound we have, use it once), then towers of translucent cubes rising out of a blue void, then the "PRAYSTATION 2" wordmark. Then a memory-card screen: "Memory card (8MB) in MEMORY CARD slot 1 is damp. Continue anyway?" with only "Yes" and "Yes". Then the publisher card "AMAGIRI SOFT presents".
- The game takes itself seriously. The menus do not. Settings descriptions can be dry jokes.
- Announcements use the format: "Next stop, <stop>. <stop>. <rule>." Rules get stranger: "Please do not bunny-hop in the aisle." "Please do not look at the passenger behind you." "Passengers who have already died may remain seated."

## Controls (fixed)

| Action | Keys |
|---|---|
| Move | W A S D |
| Turn | Left and right arrows, or Q and E |
| Look up and down | Up and down arrows |
| Jump (hold to auto-bhop) | Space |
| Crouch | C |
| Interact, advance dialogue | F or Enter |
| Pause | Escape or P |

Auto bhop is on and the bhop speed clamp is on. Neither appears as an editable setting. The settings menu shows them as locked rows to make the point.

## Settings (editable)

FOV, turn speed, look sensitivity, cheap console filter ("cheap console": dither, wobble, scanlines), resolution scale, rain density, brightness, text speed, coward mode, terminal bell, show speedometer. Persist to `~/.config/shizuku-line/settings.json`, validated with zod.
