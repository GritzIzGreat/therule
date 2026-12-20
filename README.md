# the rule

Open index.html in a browser or serve this folder with python3 -m http.server 8000. Production uses static hosting. No build step, dependencies or API keys.

## How to play

New players can try a guided practice puzzle with no score penalty. Replay it from How to play & stats. Direct challenges and Gauntlet links open immediately.

- Daily rotates through 107 word and number puzzles at midnight UTC. Unlimited offers 123 word and number puzzles, allows skipping and keeps drafts by puzzle.
- Shapes has 20 rules. Tap each of four slots to cycle through circle, triangle, square and diamond, then test the strip.
- The new 24-puzzle collection includes eight word, eight number and eight shape puzzles from Unlimited and Shapes. Solves count across these modes. Unfinished puzzles resume on this device.
- Gauntlet has five rounds and three shared lives. A failed verification costs one life. Return to Gauntlet to resume. The best cumulative score stays in this browser.
- Each round starts at 100 points. Tests cost 2, the optional hint costs 15 and misses cost 20. The board shows the current round score. You can keep playing at zero. Only solved rounds add points to the Gauntlet total.
- To solve a puzzle, select every matching tile in the bank of eight, then press Check answer. Extra and missing selections both count as a miss. Keep testing preserves your selections until you test a new example.
- Share challenge copies a puzzle and target score. The link uses a versioned, zero-based puzzle index, so preserve catalogue order. Gauntlet results link to the mode and runs vary. Share from a hosted URL so friends can open the game.

Scores and rules are client-side and intended for casual play. Storage is local to the browser. Verification skips tested samples until the pool is exhausted and gives a warning before reusing them.

## Development

Read DESIGN.md before changing UI. Run node test.cjs from the repository root to check the embedded script with a mock DOM. This covers all puzzle completions, duplicate inputs, streaks, saved progress, friend challenges and Gauntlet win/loss paths. Also check layout and interaction in a real browser.

