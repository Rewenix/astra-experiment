# Next Token

[Play Next Token on GitHub Pages](https://rewenix.github.io/astra-experiment/)

A seven-prompt pixel game about generating language. Guide a bedtime conversation through word limits, plausible mistakes, missing evidence and a new chat that starts with no memories.

Click, tap or press **1–3** to add text. Use **Context** to read the earlier turns still available. Press **Esc** for settings, including optional 12-second speed mode. You have three hearts. A flawless run earns 930 points.

The story, probabilities and feedback are hand-authored. Choices may group multiple tokens together. This is a fictional analogy for language generation, with no model API, tracking or server-side storage. Best scores and preferences stay in local browser storage.

## Local play

Open `index.html` or run `python3 -m http.server 3000` in this directory and visit http://localhost:3000. There is no build step.

- `story.js` defines the prompts, candidate text and branches.
- `game.js` handles the conversation, score, controls and sound effects.
- `scene.js` and `logo.js` draw the pixel artwork.
- Jersey 10 and IBM Plex Mono are bundled under the SIL Open Font License. License files are in `fonts/`.
