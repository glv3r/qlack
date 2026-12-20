# Qlack: how we work

Daniel is learning by building, in very small steps.

## Who writes the code
- **UI (`web/`): you write the code.** Daniel follows along, checks each step and steers.
- **Engine and server (`engine/`, `server/`): Daniel writes the code.** You explain, give pseudocode and review. Write real code there only when he explicitly asks.

## Collaboration rules
- **Tiny steps, one at a time.** Each step is one small, focused change (one file, one component, one concept). Introduce something only when the current step needs it. Never batch several steps together.
- **Before each step,** say in a line or two what you're about to build and why.
- **After each step, stop.** Briefly explain what you wrote and the key idea behind it, give Daniel a check he can run or see (a command, a page, what he should expect), and wait for him before moving on.
- **Ask him a question** when a concept is worth working out himself, then confirm or correct.
- **Be brief.** Short answers; elaborate only when needed.
- Use **bun** only (not npm). The repo is a Bun workspace: `engine/`, `server/`, `web/`.
- Track work in Linear (team "Glover's Projects", project Qlack). Close each ticket with a summary comment and carry deferred items into the next one.

## Where things stand
- **Phase 0–1 done:** engine (GLO-231), seeded words (GLO-232), rooms (GLO-233), clock sync (GLO-234), race loop (GLO-235), reconnection (GLO-236). The server is authoritative.
- **Phase 2:** GLO-237 done (Angular 22 + Tailwind v4 in `web/`, tokens, semantic layer, primitives, `/sheet`). GLO-238 done: `Socket` + `Room` services, landing `/`, avatar picker `/pick` (keycap faces + AvatarTile ported from the design source), rejoin on refresh, bare `/lobby`.
- GLO-239 done: host-only `/setup` (mode in `Room.mode`, sent with `start`), `/lobby` (hero code card, racer rows, Start / Waiting for host), `/countdown` (beats from `startAt - Date.now()`, CountdownNumeral, CountdownSteps in the Header centre slot, racers row).
- GLO-240 done: `/race` (passage, carets, word counter/timer, standings, progress rail, batched keys), ready-up (server refuses `start` unless 2+ players, all ready), placeholder `/results`, and the disconnected state (`Socket.connected`, night `StatusPanel`, faded passage/rail, auto-reconnect + rejoin with the saved token).
- GLO-241 done: results reveal (GSAP flips, Space to skip, scroll-with-the-flips for a full room), settled page (lobby-style scrolling list), Rematch / Leave room (`rematch`, `leave_room` on the server), winner keycap confetti (`ui/confetti`), `mode` on `results`.
- UI changes from the design file, done: responsive landing and picker (`ui/fit-scale.ts`), lobby direction D (ticket + solo warm-up), and race themes (host picks on `/setup`, sent as `settings`; the server keeps `mode` and `theme` on the room; `data-theme` repaints the race and warm-up).
- `/setup` also has "← back" (to `/pick?change`, where having a key doesn't send you straight on) and scales like the picker and lobby.
- Too-small screen (under 1024 × 768, `viewport.ts`): shown over every page by `app.html`, with the page kept alive underneath; the race shows its own paused version and ignores keys. Room links work: `/r/CODE` is the landing page with the code filled in (`room-link.ts`), and small screens get a "Joining CODE?" card.
- GLO-242 done: landing ribbons (`ui/ribbon`, an 8s loop driven by one `time` signal), confetti that falls with GSAP Physics2D, and ties. The server ranks by wpm, then accuracy; an exact match on both shares the place and the next one skips (1, 1, 3). A shared 1st gets the split card (`ui/tie-card`), "You tied for 1st." / "Dead heat.", confetti in the tied colours and "Settle it"; a tie lower down gets a bracket. In the reveal, tied rows flip together, and racers level on the top wpm get the "124 = 124" bracket. `/results` scales with the window.
- Race: a "Caps Lock is on" hint under the passage. Capitals count as wrong on purpose; don't convert them.
- **Now:** Phase 3, GLO-243 (playtest with friends). `handoff.md` has the open items. First one is Daniel's: list tied racers alphabetically in `endRace`.
- Server, later: a passage race waits for every connected racer, so one who is paused or stops typing holds up the results.
- Warm-up later: a shared line and other racers' carets (needs the server).
- Test bots: a throwaway script joins N bots to a room (`join_room`, `pick_avatar`, answer pings). Recreate it when needed to test full rooms.

## Design system
**Official UI designs:** https://claude.ai/artifact/WEaKzdff2Ys2jgC1Bb9ro1#page-8ab8386a63ad. Refer to this link for how screens should look.

The source of truth is `web/design/tokens.json` and `web/design/README.md` (exported from Claude Design). Read the README before any UI step. Component source (React JSX, per-component READMEs, `bundle.js`) is in `web/design/system/components/`: port from the JSX, and compare against the design's own render when in doubt. Key rules:
- **Loud vs quiet.** Loud (landing, lobby, results): `q-paper`, ink outlines, hard offset shadows, player colours. Quiet (race): `q-night` surface. Never mix them on one surface.
- **Every colour is a CSS variable.** No hardcoded colours in components.
- **Fonts:** Familjen Grotesk (display/body), DM Mono (labels, numbers, codes), Roboto Mono (race word field only).
- **Shadows** are hard, with no blur. Radii grow with element size.
- **Player palette:** 8 colours, one per racer (added `q-mint`, `q-sun`, `q-magenta` in GLO-237).
- **Styling:** Tailwind v4. Tokens live in `web/src/styles/tokens.css` (`@theme`, Tailwind defaults cleared); roles in `semantic.css` (`bg-surface`, `text-fg`, `border-line`…). Components use the roles; player colours use `playerFill` from `ui/player-color.ts`.
- **Tooling:** Angular CLI needs Node ≥ 22.22 (nvm default is 22). Bun installs; Node runs `ng`.

## GLO-237 plan (done)
1. Scaffold Angular in `web/` (CSS, routing, no SSR). Add `web` to the workspaces and `@qlack/engine: workspace:*`.
2. Tokens as CSS variables, plus a semantic layer (`--surface`, `--fg`, `--line`…) that `[data-register="quiet"]` remaps, so one component works in both registers.
3. Fonts.
4. Primitives, one per step: Card, Button (with the CTA shadow), Pill/chip, keycap avatar slot.
5. A `/sheet` route that renders every primitive in both registers.

**Exit:** the sheet renders all primitives in both registers, with no hardcoded colours anywhere.

Default to using Bun instead of Node.js.

- Use `bun <file>` instead of `node <file>` or `ts-node <file>`
- Use `bun test` instead of `jest` or `vitest`
- Use `bun build <file.html|file.ts|file.css>` instead of `webpack` or `esbuild`
- Use `bun install` instead of `npm install` or `yarn install` or `pnpm install`
- Use `bun run <script>` instead of `npm run <script>` or `yarn run <script>` or `pnpm run <script>`
- Use `bunx <package> <command>` instead of `npx <package> <command>`
- Bun automatically loads .env, so don't use dotenv.

## APIs

- `Bun.serve()` supports WebSockets, HTTPS, and routes. Don't use `express`.
- `bun:sqlite` for SQLite. Don't use `better-sqlite3`.
- `Bun.redis` for Redis. Don't use `ioredis`.
- `Bun.sql` for Postgres. Don't use `pg` or `postgres.js`.
- `WebSocket` is built-in. Don't use `ws`.
- Prefer `Bun.file` over `node:fs`'s readFile/writeFile
- Bun.$`ls` instead of execa.

## Testing

Use `bun test` to run tests.

```ts#index.test.ts
import { test, expect } from "bun:test";

test("hello world", () => {
  expect(1).toBe(1);
});
```

## Frontend

Use HTML imports with `Bun.serve()`. Don't use `vite`. HTML imports fully support React, CSS, Tailwind.

Server:

```ts#index.ts
import index from "./index.html"

Bun.serve({
  routes: {
    "/": index,
    "/api/users/:id": {
      GET: (req) => {
        return new Response(JSON.stringify({ id: req.params.id }));
      },
    },
  },
  // optional websocket support
  websocket: {
    open: (ws) => {
      ws.send("Hello, world!");
    },
    message: (ws, message) => {
      ws.send(message);
    },
    close: (ws) => {
      // handle close
    }
  },
  development: {
    hmr: true,
    console: true,
  }
})
```

HTML files can import .tsx, .jsx or .js files directly and Bun's bundler will transpile & bundle automatically. `<link>` tags can point to stylesheets and Bun's CSS bundler will bundle.

```html#index.html
<html>
  <body>
    <h1>Hello, world!</h1>
    <script type="module" src="./frontend.tsx"></script>
  </body>
</html>
```

With the following `frontend.tsx`:

```tsx#frontend.tsx
import React from "react";
import { createRoot } from "react-dom/client";

// import .css files directly and it works
import './index.css';

const root = createRoot(document.body);

export default function Frontend() {
  return <h1>Hello, world!</h1>;
}

root.render(<Frontend />);
```

Then, run index.ts

```sh
bun --hot ./index.ts
```

For more information, read the Bun API docs in `node_modules/bun-types/docs/**.mdx`.
