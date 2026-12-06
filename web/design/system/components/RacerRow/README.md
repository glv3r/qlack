# RacerRow

One racer in the lobby list. The row colour is that racer's colour for the whole session: lobby row, rail avatar and caret, result card.

- 80px tall, 3px border, `radius-row`, `shadow-md`. The key inside is `card`.
- Tags: "you" (outline) for the viewer, "HOST" (solid) for the host.
- Empty seats: 64px, dashed `q-line-dashed`, label "N seats open" in `q-ink-5` (flagged: 4.0:1). Rooms hold up to 8.
