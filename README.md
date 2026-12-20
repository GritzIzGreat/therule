# the rule.

A browser-based deduction game: test examples, infer a hidden rule, and prove your theory by classifying unseen inputs.

## Milestone 0.1

- Playable daily and unlimited modes
- 10 deterministic word/number rules
- Accepted/rejected feedback and experiment counter
- Three-question verification to finish a puzzle
- Browser-local progress and spoiler-free sharing
- Responsive, keyboard-friendly interface with reduced-motion support

## Run locally

Open `index.html` in a browser. No dependencies or API keys are required. To test from a local server: `python3 -m http.server 8000` then visit `http://localhost:8000`.

## Deployment

This is a static site. Connect the repository to Vercel as an **Other** framework with no build command, or enable GitHub Pages from the `main` branch/root directory.

## Prototype limitations

The first build has just ten puzzles; daily puzzles repeat after ten days. Progress lives in localStorage, and answer logic is visible to users. Multiplayer, accounts, server-side leaderboards, monetization, and anti-cheat are intentionally out of scope.
