# Dustbox

A falling sand and alchemy sandbox built in plain HTML, CSS, and JavaScript with zero frameworks or build tools.

**Live Demo:** https://dhwaneet2319.github.io/dustbox/

## Features

- **14 interactive elements + eraser:** Sand, Water, Oil, Fire, Lava, Acid, Seed, Plant, Wood, Stone, Glass, Steam, Smoke, and Wall.
- **Density-based physics:** Powders sink through liquids, oil floats on top of water, viscous lava spreads slower than water, and gases rise and dissipate.
- **16 alchemy reactions:** Data-driven reaction rules (e.g., Lava + Water → Stone + Steam, Fire/Lava + Sand → Glass, Seed + Water → Plant, Acid corroding Stone/Wood/Walls while Glass holds Acid safely).
- **Discovery Book:** Tracks unlocked alchemy recipes in `localStorage` with toast notifications and hints for undiscovered combinations.
- **Simulation Controls:** Pause/Resume (`Space`), Single-Step (`.`), Gravity Flip (`G`), brush size slider, live hover inspector, and active particle counter.
- **Preset Stamps:** One-click **Volcano**, **Garden**, and **Acid Tank** scenes.
- **Export & Import:** Save and reload full scenes as JSON (`dustbox-scene.json`) or export the canvas as a PNG image.

## Project Structure

- `index.html` — Layout, element toolbar, controls, status bar, and Discovery Book modal.
- `style.css` — Dark UI styling and responsive pixelated canvas container.
- `elements.js` — Element IDs, material properties (`ELEMENTS`), and alchemy rules (`REACTIONS`).
- `sim.js` — Cellular automata grid (`160 × 100`), physics handlers, reaction engine, renderer, and preset stamps.
- `app.js` — Canvas input, brush painting, hover inspector, Discovery Book persistence, keyboard shortcuts, and JSON/PNG import/export.
- `JOURNAL.md` — Development log covering build milestones and bug fixes.

## Data Schema

### 1. Simulation Grid (`sim.js`)
The world is a 2D array of `100` rows by `160` columns (`CELL_SIZE = 4` px, rendering on a `640 × 400` canvas). Each cell stores an integer element ID from `0` to `14`.

~~~json
{
  "cols": 160,
  "rows": 100,
  "grid": [[0, 0, 2, 3, "..."]]
}
~~~

### 2. Element Definition (`ELEMENTS` in `elements.js`)
Each element ID maps to a static metadata object used by both physics and rendering:

| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | `string` | Display name shown in the UI and hover inspector |
| `color` | `string` | Hex color string used to fill cells |
| `type` | `"empty" \| "solid" \| "powder" \| "liquid" \| "gas" \| "fire"` | Determines which physics update handler runs |
| `density` | `number` | Controls sinking/floating swaps (`-2` for gases up to `999` for solids) |

### 3. Reaction Rule (`REACTIONS` in `elements.js`)
Each alchemy reaction is stored as an entry in the `REACTIONS` array:

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique key stored in `localStorage` when discovered |
| `name` | `string` | Display title in the Discovery Book and toast popup |
| `a`, `b` | `number` | Element IDs of the two neighboring cells that trigger the reaction |
| `outA`, `outB` | `number` | Element IDs that replace cells `a` and `b` |
| `chance` | `number` | Per-tick probability (`0.0` to `1.0`) when `a` touches `b` |

### 4. Scene Snapshot File (`dustbox-scene.json`)
Exported via **Save JSON** and restored via **Load JSON**:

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

### 5. Persistent Discovery Progress (`localStorage`)
- **Key:** `dustbox_discoveries`
- **Value:** JSON object mapping discovered reaction `id` strings to `true` (e.g., `{"obsidian": true, "sprout": true}`).

## Running Locally

No installation or build step is needed:

~~~bash
git clone https://github.com/Dhwaneet2319/dustbox.git
cd dustbox
open index.html
~~~
