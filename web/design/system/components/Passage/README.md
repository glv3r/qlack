# Passage

The race word field, set the way Monkeytype sets it. Keep it centred and alone; every other piece of race UI sits at the screen edges.

- Words come from the generator: lowercase, no punctuation. Pass them as an array or a space-separated string; `position` and `errors` are character indices into the words joined by single spaces.
- Type: the `passage` style, Roboto Mono 32px. Each word is its own wrapping box with a one-character gap (0.3em each side), on a 52px pitch, three lines visible (`lines`) and the rest clipped. 60 characters wide (`passage-w`, 1152px), left-aligned, ragged right.
- Untyped words in `q-night-fg-4`; typed in `q-night-fg`. A wrong letter turns `q-error` and its word keeps a 2px `q-error` underline, so mistakes stay behind. Mistakes are never corrected.
- Your caret is a 3px `q-lime` bar (`block` and `underline` exist for testing). Opponents are 2px bars in their colour at 70%, each with a 16px avatar above; names live on the rail.
- `blurred` is the disconnected state: 22% opacity, 1.5px blur, every caret grey.
