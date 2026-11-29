# StatusPanel

System status card. Copy states what happened and what was kept.

- `night`: on the race, 480px, `q-night-card`, `shadow-night`, a lime three-square loader, title in `q-paper`, body in `q-night-fg-2`, meta in `q-night-fg-3`.
- `light`: on loud screens, `q-sunk` with an ink loader; children render below the header.
- The three-square loader (100%, 45%, 20% opacity) is Qlack's only waiting indicator. Ellipsis only for in-progress states: "Reconnecting…".
