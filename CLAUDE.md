# Three Card Alibi

A noir bluffing card game for two: a suspect against an investigator. Plain HTML, CSS and JavaScript with no build step, so GitHub Pages can serve the repo as it is.

## Files
- `index.html`: screens, styles and turn flow
- `engine.js`: all rules, characters, deck counts and bots. It never touches the page.
- `art.js`: card and character drawings as SVG paths, plus character colors
- `tests/balance.js`: simulates every matchup. Run `node tests/balance.js`.
- `RULES.md`: the rules in plain English. Keep it, the in-game help and `engine.js` in agreement.
- `whodunit/`: the earlier 3-5 player game, The Wrong Man's Alibi. Kept to play and borrow from. Don't change it unless asked.

## How to work here
- Diana designs the game and is new to coding tools. Explain choices in plain English, and give commands for PowerShell on Windows.
- Rules live only in `engine.js`. After changing one, run the balance test. Aim for an overall suspect win rate of 45-55%, no single matchup outside about 38-68%, and few turns with nothing to play.
- Ask before changing a rule that wasn't part of the request.
- Test on a 375px-wide phone screen. The table must fit without sideways scrolling.
- Pass-the-phone mode must never show one player's hidden cards to the other, including after a page reload.
- Work on a branch and open a pull request. Merging to `main` updates the public site.

## Design lessons so far
- No dice, and no cards that skip a player's turn. Both were boring.
- Every draw should offer a choice. Bluffing and calling lies are the fun part.
- Keep the rules short. Earlier versions became bloated.

## Look
Original cut-paper art inspired by mid-century film titles: flat red-orange `#e5431c`, black `#15110f`, paper `#f6eddb`, mustard `#f3ad1f`, crooked edges, Londrina Solid headings. Don't copy film posters, stills, logos or actors.
Film titles and character names are fine for playing with friends. Before selling the game, replace them and get advice on rights.

## Next steps
1. Playtest 1v1 with a person and note what drags.
2. Online play on two phones with a room code. GitHub Pages only serves files, so this needs a small hosted server that keeps each hand secret.
3. 2v2: two suspects share one alibi, two investigators share the case, and partners can't see each other's hands.
