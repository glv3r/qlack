# Card

Base container for every loud-screen panel.

- `flat`: 3px border, no shadow. `raised`: `shadow-card`. `selected`: `shadow-selected`, lifted 4px up-left, usually `q-lime`. `hero`: 4px border, `radius-hero`, `shadow-hero`.
- Fill is `q-card` or a player colour. No gradients, no coloured left-border accents.
- The consumer provides children and padding (40 by default; 44 on hero cards, 28 on mode cards).
