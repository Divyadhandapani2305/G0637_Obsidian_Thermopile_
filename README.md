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

## Important note

The game is a self-contained starter implementation. Play-test each level in your browser and adjust the LEVELS configuration if you want a longer or easier challenge.
