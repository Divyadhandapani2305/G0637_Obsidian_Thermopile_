# G0637 — Obsidian Thermopile

A five-level, single-screen 2D adventure game made with HTML5 Canvas, CSS, and vanilla JavaScript.

## Folder contents

```text
G0637-Obsidian-Thermopile/
├── index.html
├── style.css
├── game.js
├── sounds.js
└── README.md
```

## Run in VS Code or Antigravity

1. Download and extract the project ZIP.
2. Open VS Code or Antigravity.
3. Choose **File → Open Folder**.
4. Select `G0637-Obsidian-Thermopile`.
5. Open `index.html`.
6. Run it using the Live Server extension, or open `index.html` directly in a browser.

No npm packages, Python server, or game engine are required. Sound starts after the first keyboard or mouse interaction because browsers require user interaction before audio playback.

## Controls

- **WASD / Arrow keys** — Move the player.
- **E** — Pick up a loose token or seat a carried token in a thermopile.
- **Hold Space** — Harvest the heat gradient when standing near a thermopile.
- **Mouse click on a ledge** — Place or remove a windbreak.
- **R** — Restart the current level.
- **Enter** — Continue after winning a level.

## Five levels

1. **Calm Cut** — Introductory heat harvesting, two doors, gentle wind.
2. **Split Lanes** — Divided paths and a central obstacle.
3. **Windstorm Quarry** — Three ember stations and more frequent gusts.
4. **Shattered Obsidian** — Four stations, tighter heat windows and more obstacles.
5. **Obsidian Core** — Four doors, strongest heat pressure and frequent gusts.

## Core gameplay

1. Move near a token and press E to pick it up.
2. Move near a thermopile and press E to seat the token.
3. Stand near that thermopile and hold Space to harvest the cooling ember's heat gradient.
4. Watch the stress meter. If stress reaches its limit, the cleavage plane shatters and the thermopile is offline temporarily.
5. Power all auxiliary doors, then reach the exit at the right side of the quarry.
6. During gust warnings, click a ledge to place a windbreak. Click it again to remove it and reuse the charge.

Loose tokens blown away by wind return to a ledge after a short delay so that the level remains completable.

## Six suitable prompts for VS Code / Antigravity

Use these prompts one at a time. Ask the coding assistant to inspect the existing project before editing. Do not ask it to replace all files at every step.

### Prompt 1 — Inspect and preserve the project
You are continuing an existing HTML5 Canvas game named G0637: Obsidian Thermopile. First inspect index.html, style.css, game.js, sounds.js, and README.md. Preserve the current volcanic quarry theme and existing mechanics: ember heat gradients, thermopile sockets, token pickup and seating, thermopile stress and cleavage shattering, auxiliary doors, wind gusts, clickable windbreaks, keyboard movement, and sound effects. Do not rewrite working files unnecessarily. Keep the five-file structure and vanilla HTML/CSS/JavaScript only.

### Prompt 2 — Five-level progression
Review the LEVELS configuration in game.js. Ensure there are exactly five playable levels named Calm Cut, Split Lanes, Windstorm Quarry, Shattered Obsidian, and Obsidian Core. Increase challenge gradually through ember cooling times, door count, wind timing, obstacles, and windbreak availability. Verify each level can be completed and the player can continue to the next level after reaching the exit. The final level must show a complete-game victory screen.

### Prompt 3 — Heat harvesting and thermopile rules
Test the full heat-harvesting loop. The player must collect a token with E, seat it at a nearby unoccupied thermopile with E, then hold Space while close to that thermopile. Door power must increase from the cooling ember's heat gradient. Thermopile stress must rise while harvesting and cool down when harvesting stops. At maximum stress, show a cleavage-plane shatter effect and temporarily disable that thermopile. Make sure no level has an impossible heat deadline.

### Prompt 4 — Wind and token protection
Improve the wind system without removing its gameplay purpose. Show a clear warning before every gust. Gusts should move unprotected loose tokens off ledges, while tokens carried by the player or protected by a placed windbreak remain safe. Allow windbreaks to be placed and removed with mouse clicks. Make blown-away tokens return after a short delay so no level becomes impossible to finish.

### Prompt 5 — Interface, effects and responsive layout
Polish the volcanic glass environment, ember glow, thermopile visuals, stress bars, door power bars, player, particles, wind warnings, and HUD. Keep all text readable. Ensure the canvas scales proportionally on desktop and mobile widths. Keep controls visible in the page instructions. Do not add libraries or external image dependencies.

### Prompt 6 — Final testing and bug fixing
Test the complete game from the title screen through all five levels. Check keyboard controls, mouse windbreaks, token pickup and seating, heat harvesting, door opening, exit collision, level progression, timer loss, ember cooling loss, restart, mute button, and final victory. Fix JavaScript console errors and any softlocks. Confirm that all five levels are completable. Keep the filenames exactly index.html, style.css, game.js, sounds.js, and README.md. Explain how to launch the project with VS Code Live Server.

## Important note

The game is a self-contained starter implementation. Play-test each level in your browser and adjust the LEVELS configuration if you want a longer or easier challenge.
