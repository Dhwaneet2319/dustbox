# Dustbox Journal

## Dec 18 - starting out
started building dustbox today, a falling sand sandbox in plain html/css/js. split the js into 3 files from the start (elements, sim, app) so it doesnt turn into one giant messy file later.

got the 160x100 canvas grid working with sand, walls, eraser, and a brush size slider. had to loop from the bottom row up when updating physics because looping top to bottom made sand teleport straight to the floor in one frame. also randomized the left/right scan direction each row so piles dont lean to one side.

## Dec 19 - liquids, gases, and density
added water, oil, steam, and smoke along with element types and density values in `elements.js`. liquids flow sideways when they cant fall down, and heavier elements now swap places with lighter ones so sand sinks through water and oil floats right on top of water.

ran into a bug at first where steam and smoke were teleporting straight to the ceiling in a single frame since the loop scans bottom-to-top. fixed it by adding a per-frame `updated` grid so each cell only moves once per tick, and gave gases a small random chance to dissipate so they dont pile up at the top forever.
