# AvatarTile

Tile in the avatar picker: a six-column grid of 168px columns with a 24px gap.

- `free`: `q-card`, 3px border. `selected`: the chosen colour on the key, lifted with `shadow-lg` and a "you" sticker. `taken`: `q-taken`, dashed `q-line-dashed` border, key at 40%, a struck line and the owner's name in their colour.
- The consumer provides `onClick` for free tiles; taken tiles ignore clicks.
