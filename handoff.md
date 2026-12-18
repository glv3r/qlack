# Qlack handoff

Written 17 December 2026. Branch `web`. The last commit is `3ddf26b`, which is pushed. Everything listed under "What has changed" is uncommitted.

Read `CLAUDE.md` first: it has the working rules. In short:
- Claude writes `web/`. Daniel writes `engine/` and `server/`, and Claude explains and reviews there.
- Work in tiny steps, and stop after each one.
- Daniel commits. Never add Claude attribution to commits or PRs.

## Goal

Qlack is a typing race played live against friends in private rooms. The server is authoritative.

We are in Phase 2 (the web app), on [GLO-241, the results reveal](https://linear.app/glovers-projects/issue/GLO-241/phase-2-results-reveal). When a race ends:
1. The screen goes dark and the rows flip from last place up to 1st.
2. It settles on the winner's card and the ranked rows.
3. Players can ask for a rematch or leave.

The ticket is finished when every client reveals in the same order, taken from the server's `results`.

## Where we stand

GLO-231 to GLO-240 are done. GLO-241 is In Progress:

| Step | What | State |
|---|---|---|
| 0 | Server items carried from GLO-240 that block the results | Done |
| 1 | `ResultRow` | Done |
| 2 | `Sticker` | Done |
| 3 | `WinnerCard` | Done |
| 4 | Static `/results` page (the settled layout) | Done |
| 5 | The reveal | **Next** |
| 6 | Space skips the reveal | To do |
| 7 | Keycap confetti on the winner's screen, static stamp for reduced motion | To do |
| 8 | Rematch and Leave room | To do |

Checked on 17 December: the server and web typechecks pass, and `bun test` gives 32 pass, 0 fail. Step 4 was checked in two real 15s races with bots, from the winner's screen and from a losing one.

## What has changed

Committed in `3ddf26b`:
- **Rejoining mid-race:** the server sends `countdown`, then `resume` with the keys it accepted from you. The client replays them.
- **Rejoining after the race:** the server resends the stored `results`.
- `joined` now carries `phase`, and `player_status` on a rejoin uses `seat.name`.

Uncommitted, server and engine (Daniel):
- **Colours:** the server gives each player a random free colour. `PALETTE` and `PlayerColor` now live in the engine.
- **Result rows:** they include `avatar` and `color`, so they still work if a player leaves.
- **Clock check:** `MIN_ERROR_BOUND = 5` in `server/lobby/sync.ts` (see "What failed").

Uncommitted, web (Claude):
- New `ResultRow`, `Sticker` and `WinnerCard`, all shown on `/sheet`.
- `/results` rewritten to the design's settled layout.
- Player colours come from the server instead of join order.
- `Tag` has a `night-outline` variant, and the lobby's group-chat sticker uses `Sticker`.
- The design's results screen is saved as `Results.jsx`.

`.gitignore` also has an uncommitted line for `qlack-brand-film`.

## What failed, and why

**Fixed**
- **Bots scored 0 WPM with 5–12% accuracy.** The server rejected many keys as "from the future". The allowed error was half the best round trip, a fraction of a millisecond on localhost, but client stamps are whole milliseconds. With the 5ms floor, the same race gave 100% accuracy and no rejections.
- **The first colour picker could repeat a colour.** It indexed the full palette by the number of colours used. It now picks from the free ones.
- **The large `ResultRow` didn't fit the `/sheet` columns.** Its fixed columns need about 610px and the column had 576px, so the rows moved to full-width strips.
- **`gap-16` did nothing.** Our Tailwind spacing scale stops at 14. Use `gap-13` (64px) or an explicit value.

**Still open (found by reading the code, not reproduced)**
- **A DNF player who rejoins after the race gets no results.** In `server/index.ts`, `if (seat.dnf) return` runs before the `results` branch, so the client keeps `rejoining` true. That check should only guard the countdown and racing branch.
- **A DNF player who never returns can block the next race.** When the grace period ends mid-race they are marked DNF but stay in `room.players`. After a rematch they are not ready, and `start` needs everyone ready.
- **A rematch would loop the client.** The server sends only `lobby_update`, and the client keeps its old `race` and `results`. `/results` would stay put, and `/lobby` would redirect to `/countdown`. Step 8 has to clear both.

**Testing traps**
- Typing through the browser tool doesn't reach the race, because no field has focus. Dispatch `keydown` events on `document` instead.
- The `server` entry in `.claude/launch.json` doesn't reload on changes. `bun run --watch index.ts` in `server/` does, and that is what was running on port 3000 when this was written.
- The bot script `bots.ts` is gone; its temporary folder was cleared. Recreate it: each bot sends `join_room`, `pick_avatar` and ready, answers pings, then types after `countdown`.

## Next step

**Step 5, the reveal (web only, so Claude writes it).** `/results` opens in a dark phase, then switches to the layout built in step 4. From `Results.jsx`:
- **Surface:** `q-night`, with the wordmark top left and "CODE · race over" top right.
- **Heading:** "Who’s who?" at 120px, with "flipping from last place up" below it.
- **Rows:** large `ResultRow`s, 1000px wide with a 22px gap, all starting `hidden`.
- **Timing:** 0.8s before each flip, 1.6s before 1st, then 1.2s before the settled page. Each flip takes 420ms, ease-out, with a perspective of 900.
- **Footer:** "space · skip the drama". The key itself is step 6, so add this line then.

Also in step 5: mark DNF rows with a small "dnf" tag in place of the accuracy. `ResultRow` has no DNF state yet, and the design doesn't show one.

Settle these along the way:
- **Eight players:** the rows start 332px down and are 100px tall, so a full room won't fit a 900px-high screen. The design doesn't cover this.
- **Refresh on `/results`:** decide whether the reveal plays again.
- **Ties (step 7):** the ticket gives confetti to everyone tied for 1st, but `endRace` ranks by position, so two players never share a rank.
- **Leave room (step 8):** it needs a `leave_room` message from Daniel. `handleRematch` already exists and is host-only.

The rest of the carried backlog is in the GLO-241 description. Some of it is already done: race state and results on rejoin, `seat.name`, and server colours.

## Files that matter

Results work:
- `web/src/app/results/results.ts`: the page step 5 changes
- `web/src/app/ui/result-row/result-row.ts`: has the `hidden` and `lg` states the reveal needs
- `web/src/app/ui/winner-card/winner-card.ts` and `web/src/app/ui/sticker/sticker.ts`
- `web/design/system/ui_kits/qlack-web/Results.jsx`: the design for both phases

Client state:
- `web/src/app/net/room.ts`: room, race, results and rejoin state
- `web/src/app/net/socket.ts`: connection and auto-reconnect
- `web/src/app/ui/countdown-numeral/countdown-numeral.ts`: an existing animation with reduced motion handled, useful as a pattern

Server and engine:
- `engine/protocol.ts`: every message type
- `engine/engine.ts`: typing rules, `replay`, `PALETTE`
- `server/index.ts`: create, join, rejoin, disconnect and grace
- `server/race.ts`: start, keys, `endRace`, `handleRematch`
- `server/lobby/sync.ts`, `timing.ts` and `rooms.ts`: clock sync, key checks, room and player types

Design and rules:
- `CLAUDE.md`
- `web/design/README.md` and `web/design/tokens.json`
- `web/design/system/components/`: the JSX to port from
- `web/src/styles/tokens.css` and `semantic.css`
- `web/src/app/sheet/`: shows the UI components

## Files that don't matter here

- `qlack-brand-film/`: a separate video project, 376MB and git-ignored
- `AGENTS.md`: general Bun advice, already in `CLAUDE.md`
- `server/README.md`: install boilerplate
- `web/design/system/README.md` and `tokens.json`: these differ slightly from the copies in `web/design/`, which are the source of truth. Comparing them is on the backlog.
- `node_modules/` and `bun.lock`
- Finished screens that step 5 doesn't touch: `landing/`, `pick/`, `setup/`, `countdown/` and `race/` in `web/src/app/`
