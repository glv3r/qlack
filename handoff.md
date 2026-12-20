# Qlack handoff

Written 20 December 2026. Branch `web`. PR #2 and [PR #3](https://github.com/glv3r/qlack/pull/3) are merged into `main`. Not in `main` yet: the Caps Lock hint and passage fix (`8964e02`). Uncommitted: all the tie work (`server/race.ts` and the results files in `web/`), this file and `CLAUDE.md`.

Read `CLAUDE.md` first: it has the working rules. In short:
- Claude writes `web/`. Daniel writes `engine/` and `server/`, and Claude explains and reviews there.
- Work in tiny steps, and stop after each one.
- Daniel commits. Never add Claude attribution to commits or PRs.

## Goal

Qlack is a typing race played live against friends in private rooms. The server is authoritative.

Phase 2 (the web app) is finished. The whole game works from start to finish: landing, avatar, setup, lobby, countdown, race, results, rematch. We are now in Phase 3. The next ticket is [GLO-243, the playtest with friends](https://linear.app/glovers-projects/issue/GLO-243/phase-3-lan-playtest-with-friends), then [GLO-244, deploying](https://linear.app/glovers-projects/issue/GLO-244/phase-3-deploy-to-hetzner-playqlackcom).

## Where we stand

GLO-231 to GLO-242 are done. `CLAUDE.md` lists what each one covers.

Checked on 20 December: the web typecheck passes, and `bun test` gives 31 pass, 0 fail.

## What has changed since the last handoff (19 December)

**Landing ribbon:** finished, all of it on an 8 second loop.

**Confetti:** the keys fall with GSAP's Physics2D.

**Ties**
- **Ranking (server):** higher wpm first (to 2 decimals), then higher accuracy. If both match, the racers share a place and the next one is skipped: 1, 1, 3. Someone who didn't finish never ties with someone who did.
- **Shared 1st:** one split card, "You tied for 1st." for the winners and "Dead heat." for everyone else, confetti in only the tied colours, and "Settle it" in place of Rematch. With reduced motion, a "Dead heat" stamp replaces the confetti.
- **Tie lower down:** a bracket joins the rows.
- **Reveal:** tied cards flip together. If the top racers have the same wpm, a bracket shows "124 = 124" and their places show "—" until they flip. That bracket depends on wpm only, so it also appears when accuracy then splits them.

**Race:** a "Caps Lock is on" hint. Capitals count as wrong, which is Daniel's decision. The passage no longer runs off the right edge between 1024 and 1279px wide.

**Results:** both halves now scale with the window.

## Next step: GLO-243

1. **Daniel, on the server:** list tied racers alphabetically. The `localeCompare` lines in both `endRace` sorts do nothing yet, because their result isn't used. Return accuracy only when it isn't 0, then return the name comparison last. It changes the order tied names appear in, not their ranks.
2. **The playtest:** Daniel and two friends on different machines finish a race and agree on who won. Play both modes and include a forced disconnect. Daniel has already raced one person over a tunnel.

## Still open

**Decisions for Daniel**
- The design's note says passage races rank by finish time. Ours rank by wpm in both modes.
- `MIN_HEIGHT` in `web/src/app/viewport.ts` is 768, measured on the page area. Browser toolbars take some of the height, so a 1366 × 768 laptop always gets the too-short screen.

**Server and engine (Daniel)**
- A passage race ends only when every player has finished or dropped out. Someone who is paused or stops typing but stays connected holds up the results for everyone.
- The "went backwards" test in `server/lobby/timing.test.ts` is commented out, on purpose for now.

**Web**
- The Caps Lock hint isn't in the lobby warm-up.
- A player who has already finished and then shrinks the window still sees "Your race is paused."
- The race pause was tested in a passage race, not a timer race. The clock keeps running while you are paused.
- A refresh mid-race can show the default night theme for a moment before the room's theme arrives.
- The lobby header is about 15px taller than the design.
- Later, with server work: a shared warm-up line with other racers' carets.

## Running and testing

- **Server:** `bun run --watch index.ts` in `server/`, on port 3000. The `server` entry in `.claude/launch.json` doesn't reload on changes.
- **Web:** `ng serve` on `http://127.0.0.1:4200`. It sends `/ws` to the server through `web/proxy.conf.json`.
- **Web typecheck**, from `web/` with Node 22.22 or later: `node_modules/.bin/ngc -p tsconfig.app.json --noEmit`
- **Tests:** `bun test` at the root.
- **Copy link** needs `https` or localhost. Over a Wi-Fi address the browser blocks it and the button does nothing.

**Testing traps**
- The race listens for keys on `document` and has no text field. From a browser tool, dispatch `keydown` events on `document`.
- Daniel often has his own tab open. Test in a separate tab and close it after.
- Saving a file reloads the page, which cuts off any script running in it.
- The bot script lives in a temporary folder and may be gone. To recreate it: each bot sends `join_room`, `pick_avatar` and ready, answers pings, then types after `countdown`.
- Our Tailwind spacing scale stops at 14, so `gap-16` does nothing. Use an explicit value.

## Files that matter

Results and ties:
- `web/src/app/results/results.ts` and `reveal.ts`: the settled page and the flips
- `web/src/app/ui/tie-card/`, `winner-card/` and `result-row/`
- `web/src/app/ui/confetti/confetti.ts`: the confetti, and an example of GSAP with reduced motion

Client state and shared pieces:
- `web/src/app/net/room.ts` and `socket.ts`: room, race, results, rejoin and the connection
- `web/src/app/app.ts` and `app.html`: rejoin on load, and the too-small overlay
- `web/src/app/viewport.ts`, `room-link.ts` and `ui/fit-scale.ts`: minimum size, share links and page scaling

Server and engine:
- `engine/protocol.ts`: every message type
- `engine/engine.ts` and `words.ts`: typing rules, `PALETTE` and `THEMES`
- `server/index.ts`: create, join, rejoin, settings, disconnect and grace
- `server/race.ts`: start, keys, `endRace`, rematch
- `server/lobby/`: clock sync, key checks, rooms

Design and rules:
- `CLAUDE.md`, `web/design/README.md` and `web/design/tokens.json`
- `web/design/system/components/`: the JSX to port from
- `web/src/styles/tokens.css` and `semantic.css`
- `web/src/app/sheet/`: shows the UI components

## Files that don't matter here

- `qlack-brand-film/`: a separate video project, git-ignored
- `AGENTS.md`: general Bun advice, already in `CLAUDE.md`
- `server/README.md`: install boilerplate
- `web/design/system/README.md` and `tokens.json`: these differ slightly from the copies in `web/design/`, which are the source of truth
