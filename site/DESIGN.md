# Demo design notes

The demo is an 8-bit fighting game screen. Yesterday's you stands on the night side of a city
rooftop, today's you on the sunrise side, and every day is a three round bout between them.

## Principles

- **Pixels stay square.** Canvases are drawn at a low resolution and scaled by a whole number.
  CSS images use `image-rendering: pixelated`.
- **Motion moves in steps.** Animations use `steps()` timing, like frame-by-frame sprites.
  Nothing glides.
- **Yesterday is a memory.** Its sprite uses a cold, faded palette, floats a little and leaves
  an afterimage. Today is warm and solid.
- **The rules are real.** Every number the page shows comes from the TypeScript port of the
  app's rules, which is tested against [`spec/rule-cases.json`](../spec/rule-cases.json).
- **Calm when asked.** With reduced motion on, the attract loop pauses, particles stop and
  callouts appear without animation.

## Tokens

| Token      | Value     | Use                                       |
| ---------- | --------- | ----------------------------------------- |
| `--ink`    | `#0b0d1a` | page background                           |
| `--panel`  | `#161a34` | cards and corners                         |
| `--line`   | `#2e3566` | pixel borders                             |
| `--text`   | `#eef1ff` | body text                                 |
| `--muted`  | `#a2a9cc` | secondary text                            |
| `--teal`   | `#3fd6bf` | today, wins, the app's accent             |
| `--ghost`  | `#a3b1d6` | yesterday                                 |
| `--orange` | `#ff8a3d` | primary actions, the headband, the streak |
| `--sun`    | `#ffe066` | ties, focus rings, highlights             |

Display text uses [Galmuri11](https://github.com/quiple/galmuri), a pixel font with full Korean
coverage. Body text uses [Pretendard](https://github.com/orioncactus/pretendard). Both are under
the SIL Open Font License.

Pixel borders are four hard `box-shadow`s around a box, which leaves notched corners like a
sprite. Buttons sink by two pixels when pressed.

## Files

| Path                  | What it holds                                                      |
| --------------------- | ------------------------------------------------------------------ |
| `src/rules/`          | TypeScript port of the Kotlin rules in `:core`                     |
| `src/game/sprites.ts` | hand drawn sprites as rows of palette characters                   |
| `src/game/scene.ts`   | the dithered sky, city and rooftop                                 |
| `src/game/stage.ts`   | integer scaling, fighters, particles and the match timeline        |
| `src/ui/`             | the hero loop, the simulator, the streak board and the screenshots |
| `scripts/make-art.ts` | writes the README banner, the link preview and the favicon         |

Run `npm run art` after changing a sprite to redraw `docs/banner.svg`, `public/og.png` and
`public/favicon.svg`.
