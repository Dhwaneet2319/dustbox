# Dustbox Journal

## Dec 18 - starting out
started building dustbox today, a falling sand sandbox in plain html/css/js. split the js into 3 files from the start (elements, sim, app) so it doesnt turn into one giant messy file later.

got the 160x100 canvas grid working with sand, walls, eraser, and a brush size slider. had to loop from the bottom row up when updating physics because looping top to bottom made sand teleport straight to the floor in one frame. also randomized the left/right scan direction each row so piles dont lean to one side.

## Dec 19 - liquids, gases, and density
added water, oil, steam, and smoke along with element types and density values in `elements.js`. liquids flow sideways when they cant fall down, and heavier elements now swap places with lighter ones so sand sinks through water and oil floats right on top of water.

ran into a bug at first where steam and smoke were teleporting straight to the ceiling in a single frame since the loop scans bottom-to-top. fixed it by adding a per-frame `updated` grid so each cell only moves once per tick, and gave gases a small random chance to dissipate so they dont pile up at the top forever.

## Dec 19 (evening) - alchemy reactions
added 8 more elements (fire, wood, lava, acid, seed, plant, glass, stone) and built a data-driven `REACTIONS` table in `elements.js` with 16 rules instead of hardcoding a bunch of nested if/else checks in `sim.js`.

some fun details that came out of testing:
- lava + water turns into stone and steam, and fire/lava hitting sand melts it into glass
- made lava spread sideways slower than water so it feels thicker
- left glass immune to acid so you can actually draw a glass beaker to hold acid while it melts through stone, wood, and walls
- added 3 flame colors for fire so it flickers as it rises and burns out into smoke

next up is hooking these 16 reactions into a Discovery Book saved in localStorage plus a hover inspector so you can see what element is under the cursor.

## Dec 19 (night) - discovery book and inspector
wired up the Discovery Book and a live hover inspector bar under the canvas. whenever a rule in `REACTIONS` triggers inside `sim.js`, it notifies `app.js` which saves the reaction id into `localStorage` under `dustbox_discoveries`, updates the `Book (x/16)` counter, and pops a toast notification at the bottom of the screen.

for locked reactions in the book modal, i added a small hint showing the first element (`try mixing Lava + ???`) so it's fun to hunt them down instead of guessing completely blind. also ran the hover inspector inside the main animation loop when the cursor is over the canvas, so if wood burns into smoke right under your mouse it updates live without having to wiggle the cursor. caught a small detail where empty cells showed "Eraser" because element 0 is named Eraser in `ELEMENTS`, so added a quick check to display "Empty" instead.

## Dec 20 - pause, single-step, gravity flip, and stamps
added simulation controls (pause/resume, single-step frame advance, and a gravity flip toggle) plus three one-click preset stamps: volcano, garden, and acid tank.

flipping gravity turned out to have a sneaky bug at first: powders and liquids started falling upward fine, but because `updateGrid()` was still scanning bottom-to-top, piles moving upward left weird horizontal gaps between rows. flipping the row scan direction to top-to-bottom whenever `gravityDir == -1` fixed it completely, and gases/fire now invert cleanly too (including fading out at the bottom edge instead of the top).

also made sure you can still draw and inspect cells while paused, froze the random fire flicker while paused so single-stepping looks crisp, and wired up keyboard shortcuts (`Space` to pause, `.` to step, `G` to flip gravity). the acid tank stamp is my favorite so far—it puts acid in a glass beaker on the left and pours acid through wood, stone, and wall layers on the right into a glass catch-tray at the bottom.

## Dec 21 - save/load json, png export, and readme
finished up the last milestone by adding scene persistence and exports: Save JSON dumps the 160x100 grid, gravity direction, and discovered reactions into `dustbox-scene.json`, Load JSON validates the grid dimensions and element IDs before restoring the canvas (and merges unlocked recipes instead of wiping current progress), and Save PNG exports the canvas directly via `toDataURL`.

also wrote up `README.md` with the full data schema for the grid, element definitions, reaction rules, snapshot JSON format, and `localStorage` persistence. ready to deploy on GitHub Pages and ship!
