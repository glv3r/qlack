# Qlack handoff

Written 19 December 2026. Branch `web`, caught up with `main`. [PR #2](https://github.com/glv3r/qlack/pull/2) merged everything up to the room links (`bd258bb`). The GLO-242 ribbon is committed (`07ef58e`). Uncommitted: the new confetti fall, this file and `CLAUDE.md`.

Read `CLAUDE.md` first: it has the working rules. In short:
- Claude writes `web/`. Daniel writes `engine/` and `server/`, and Claude explains and reviews there.
- Work in tiny steps, and stop after each one.
- Daniel commits. Never add Claude attribution to commits or PRs.

## Goal

Qlack is a typing race played live against friends in private rooms. The server is authoritative.

We are in Phase 2 (the web app). The whole game works from start to finish: landing, avatar, setup, lobby, countdown, race, results, rematch. The next ticket is [GLO-242, the landing ribbons](https://linear.app/glovers-projects/issue/GLO-242/phase-2-landing-hero-racing-ribbons-animation). It is In Progress.

## Where we stand

GLO-231 to GLO-241 are done, and so are the UI changes Daniel made in the design file after GLO-241. `CLAUDE.md` lists what each one covers.

Checked on 19 December: the engine, server and web typechecks pass, and `bun test` gives 31 pass, 0 fail.

## What has changed since the last handoff (17 December)

**GLO-241, results**
- The reveal: rows flip from last place up to 1st (GSAP), Space skips it, and the page scrolls with the flips when the room is full.
- The settled page scrolls like the lobby. DNF rows have a tag.
- The winner gets keycap confetti when "you take it" appears.
- Rematch sends everyone back to the lobby to ready up. Leave room works.

**UI changes from the design**
- Landing, picker, setup and lobby scale with the window.
- Lobby: the big code card becomes a small ticket once a second player joins, next to a solo typing warm-up.
- Race themes: the host picks one on `/setup`, and the server keeps `mode` and `theme` on the room.
- Too-small screen: shown under 1024 × 768. Mid-race it becomes "Your race is paused.", keeps your progress and ignores keys.
- Room links: `/r/CODE` opens the landing page with the code filled in. Phones get a card to copy the link.

**Open bugs from the last handoff, now fixed in the code:** a DNF player who rejoins after the race gets the results, a rematch removes players who never came back, and a rematch no longer loops the client.

## Next step: GLO-242

Work continues on `web` (Daniel's choice). The ribbon is finished (all five steps below). The confetti is done too. What's left in the ticket is ties for 1st.

**What to build:** a curving ribbon of grey text along the bottom of the landing page. Four avatar chips race along it and paint the text in their colour. It loops every 8 seconds.

**The design:** the "01 Landing" frames in the artifact linked in `CLAUDE.md`. The animation is the `makeA` function in the 1440 × 900 frame. Its main numbers:
- **Band:** pinned to the bottom, full width, `clamp(300px, 37.8% of the height, 420px)` tall. It sits below the card and ignores clicks.
- **Ribbon:** an SVG path, 42px wide with a 4px ink edge and a small hard shadow. It is drawn for 1440 × 900, then stretched so it always ends under the bottom edge of the Create room card.
- **Text:** DM Mono 18px along the path, starting "the ferry leaves at nine…". Words are dropped from the end until the first letter is at least 16px onto the screen.
- **Racers:** priya (caps, pink), jules (tab, sky), nadia (enter, lime), otto (bksp, lilac), with 44px avatars.
- **Beats:** start at 0.6s, jules leads early, priya overtakes, otto wobbles at 2.4s and leaves a red typo, priya finishes at 6.2s with a "1st" stamp at 6.25s, fade at 7.3s.
- **Reduced motion:** a still frame at 6.8s.

**A possible order, one step at a time:**
1. The band and the static ribbon, ending under the card at every size (**done**, `web/src/app/ui/ribbon/ribbon.ts`)
2. The grey text and the checkered finish (**done**)
3. The racers moving and painting the text (**done**, with a still frame for reduced motion)
4. The overtake, wobble, typo and "1st" stamp (**done**; unlike the design, Otto stays on top while he wobbles, and the typo skips spaces)
5. The loop and fade (**done**; it pauses behind the too-small screen)

**Also in the ticket, carried from GLO-241:**
- **Confetti physics (done):** the keys fall with GSAP's Physics2D instead of our own drag maths, so they keep speeding up. Daniel compared both and chose this one.
- **Ties for 1st:** `endRace` ranks by position, so equal WPM still gives ranks 1 and 2. It needs a server change (Daniel), then a decision on the headline and winner card.

## Still open

**Decisions for Daniel**
- `MIN_HEIGHT` in `web/src/app/viewport.ts` is 768, measured on the page area. Browser toolbars take some of the height, so a 1366 × 768 laptop always gets the too-short screen.

**Server and engine (Daniel)**
- A passage race ends only when every player has finished or dropped out. Someone who is paused or stops typing but stays connected holds up the results for everyone.
- The "went backwards" test in `server/lobby/timing.test.ts` is commented out, on purpose for now.

**Web**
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

For GLO-242:
- `web/src/app/landing/landing.html` and `landing.ts`: the page the ribbon goes on
- `web/src/app/ui/ribbon/ribbon.ts`: the ribbon
- `web/src/app/ui/avatar/`: the racer chips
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
