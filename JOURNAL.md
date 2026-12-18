# Dustbox Journal

## Dec 18 - starting out
started building dustbox today, a falling sand sandbox in plain html/css/js. split the js into 3 files from the start (elements, sim, app) so it doesnt turn into one giant messy file later.

got the 160x100 canvas grid working with sand, walls, eraser, and a brush size slider. had to loop from the bottom row up when updating physics because looping top to bottom made sand teleport straight to the floor in one frame. also randomized the left/right scan direction each row so piles dont lean to one side.
