# Button

The Qlack button: thick ink border and a hard offset shadow. Use `primary` once per screen, for the main action.

- `primary`: `q-ink` fill, `q-paper` text, `shadow-cta` (lime offset ringed in ink). Sizes `lg` (80px) and `xl` (92px, for Start race and Rematch, with `shadow-cta-xl`).
- `secondary`: `q-card` fill, ink shadow. `accent`: `q-sky` fill, used only for Join.
- `link`: underlined Familjen Grotesk 600, for Leave room and other exits.
- Hover lifts 2px with a bigger shadow; press pushes into the shadow (`motion-press`, 80ms). Disabled sits at 45% opacity with no shadow.
- Labels are sentence case and name the outcome: "Create room", "Start race", "Rematch". Arrows as glyphs: `→` forward, `↻` rematch, `←` back.

```jsx
<Button variant="primary" size="lg" trailing="→">Create room</Button>
<Button variant="secondary" size="sm">Copy link</Button>
```
