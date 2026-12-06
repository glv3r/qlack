# Input

Text field for player names and room codes, with an optional mono uppercase `label` above it.

- 68px tall, 3px `q-ink` border, `radius-input`, `q-card` fill. Focus adds `shadow-xs`.
- `variant="code"` uppercases what is typed and sets it in the `code` style (DM Mono, 0.22em tracking).
- The consumer provides `label`, `value`/`defaultValue` and `onChange` (receives the string, already uppercased for codes).
- Player names stay lowercase as typed; never transform them.
