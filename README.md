# dustbox

a falling sand and alchemy sandbox made with plain html, css, and js. no frameworks or build tools

live demo: https://dhwaneet2319.github.io/dustbox/

## what it does

- 14 elements + eraser (sand, water, oil, fire, lava, acid, seed, plant, wood, stone, glass, steam, smoke, wall)
- basic density physics so sand sinks in water, oil floats on top, lava moves slower than water, and gases float up and disappear
- 16 alchemy reactions like lava + water making stone and steam, fire/lava melting sand into glass, seed + water growing plants, and acid eating through walls/wood/stone while glass can hold it
- discovery book that saves unlocked reactions in localStorage and gives small hints for the ones you havent found yet
- pause/resume (`Space`), single step (`.`), gravity flip (`G`), brush slider, hover inspector, and particle count
- 3 preset stamps (volcano, garden, acid tank)
- save and load scenes as json or export the canvas as a png

## files

- `index.html` - layout, toolbar, controls, and discovery book modal
- `style.css` - dark theme and canvas styling
- `elements.js` - element ids, properties (`ELEMENTS`), and reaction rules (`REACTIONS`)
- `sim.js` - 160x100 grid, physics updates, reaction checks, canvas drawing, and stamps
- `app.js` - mouse drawing, hover inspector, discovery book saving, shortcuts, and json/png export
- `JOURNAL.md` - dev log from building it

## data schema

### grid (`sim.js`)
the canvas is a 2d array with `100` rows and `160` cols (`CELL_SIZE = 4` so 640x400 px). each spot just holds an element id number from `0` to `14`

~~~json
{
  "cols": 160,
  "rows": 100,
  "grid": [[0, 0, 2, 3, "..."]]
}
~~~

### elements (`ELEMENTS` in `elements.js`)
each id points to an object with its basic stats:
- `name` (string) - name shown in the ui and inspector
- `color` (string) - hex color for drawing
- `type` (string) - `empty`, `solid`, `powder`, `liquid`, `gas`, or `fire`
- `density` (number) - decides what sinks or floats (`-2` for gases up to `999` for solids)

### reactions (`REACTIONS` in `elements.js`)
each rule in the array has:
- `id` (string) - key saved in localStorage when unlocked
- `name` (string) - title shown in the book and popup
- `a`, `b` (number) - the two element ids that react when touching
- `outA`, `outB` (number) - what those two cells turn into
- `chance` (number) - odds of it happening per tick (`0` to `1`)

### saved scene json (`dustbox-scene.json`)
what gets downloaded when you click Save JSON and read back on Load JSON:

~~~json
{
  "version": 1,
  "cols": 160,
  "rows": 100,
  "gravityDir": 1,
  "discovered": {
    "obsidian": true,
    "glassblowing": true
  },
  "grid": [[0, 0, 14, 9, "..."]]
}
~~~

### localStorage
- key: `dustbox_discoveries`
- value: json object mapping unlocked reaction ids to `true` like `{"obsidian": true, "sprout": true}`

## run locally

just clone and open `index.html`, nothing to install

~~~bash
git clone https://github.com/Dhwaneet2319/dustbox.git
cd dustbox
open index.html
~~~
