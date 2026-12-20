const COLS = 160;
const ROWS = 100;
const CELL_SIZE = 4;

const FIRE_COLORS = ["#f97316", "#ef4444", "#facc15"];

let grid = [];
let updated = [];
let particleCount = 0;
let gravityDir = 1; // 1 = normal down, -1 = inverted up

// build an empty 2d array
function initGrid() {
  grid = [];
  for (let y = 0; y < ROWS; y++) {
    let row = [];
    for (let x = 0; x < COLS; x++) {
      row.push(EMPTY);
    }
    grid.push(row);
  }
}

function resetUpdated() {
  updated = [];
  for (let y = 0; y < ROWS; y++) {
    let row = [];
    for (let x = 0; x < COLS; x++) {
      row.push(false);
    }
    updated.push(row);
  }
}

function inBounds(x, y) {
  return x >= 0 && x < COLS && y >= 0 && y < ROWS;
}

function setCell(x, y, elem) {
  if (inBounds(x, y)) {
    grid[y][x] = elem;
  }
}

function fillRect(x, y, w, h, elem) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      setCell(x + dx, y + dy, elem);
    }
  }
}

function fillCircle(cx, cy, r, elem) {
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r) {
        setCell(cx + dx, cy + dy, elem);
      }
    }
  }
}

function canFallThrough(moverId, targetId) {
  if (targetId == EMPTY) return true;
  let mover = ELEMENTS[moverId];
  let target = ELEMENTS[targetId];
  if (target.type == "liquid" || target.type == "gas") {
    return mover.density > target.density;
  }
  return false;
}

function swap(x1, y1, x2, y2) {
  let temp = grid[y1][x1];
  grid[y1][x1] = grid[y2][x2];
  grid[y2][x2] = temp;
  updated[y1][x1] = true;
  updated[y2][x2] = true;
}

function tryReactions(x, y) {
  let cell = grid[y][x];
  let dirs = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0]
  ];
  let start = Math.floor(Math.random() * 4);

  for (let i = 0; i < 4; i++) {
    let d = dirs[(start + i) % 4];
    let nx = x + d[0];
    let ny = y + d[1];
    if (!inBounds(nx, ny)) continue;

    let neighbor = grid[ny][nx];
    if (neighbor == EMPTY) continue;

    for (let r = 0; r < REACTIONS.length; r++) {
      let rule = REACTIONS[r];
      if (cell == rule.a && neighbor == rule.b) {
        if (Math.random() < rule.chance) {
          grid[y][x] = rule.outA;
          grid[ny][nx] = rule.outB;
          updated[y][x] = true;
          updated[ny][nx] = true;
          if (typeof onReactionTriggered === "function") {
            onReactionTriggered(rule);
          }
          return true;
        }
      }
    }
  }
  return false;
}

function updatePowder(x, y, cell) {
  let ny = y + gravityDir;
  if (inBounds(x, ny) && canFallThrough(cell, grid[ny][x])) {
    swap(x, y, x, ny);
    return;
  }
  let dir = Math.random() < 0.5 ? -1 : 1;
  if (inBounds(x + dir, ny) && canFallThrough(cell, grid[ny][x + dir])) {
    swap(x, y, x + dir, ny);
  } else if (inBounds(x - dir, ny) && canFallThrough(cell, grid[ny][x - dir])) {
    swap(x, y, x - dir, ny);
  }
}

function updateLiquid(x, y, cell) {
  let ny = y + gravityDir;
  if (inBounds(x, ny) && canFallThrough(cell, grid[ny][x])) {
    swap(x, y, x, ny);
    return;
  }
  // lava is thick so it spreads sideways slower than water
  if (cell == LAVA && Math.random() < 0.55) {
    return;
  }
  let dir = Math.random() < 0.5 ? -1 : 1;
  if (inBounds(x + dir, ny) && canFallThrough(cell, grid[ny][x + dir])) {
    swap(x, y, x + dir, ny);
  } else if (inBounds(x - dir, ny) && canFallThrough(cell, grid[ny][x - dir])) {
    swap(x, y, x - dir, ny);
  } else if (inBounds(x + dir, y) && canFallThrough(cell, grid[y][x + dir])) {
    swap(x, y, x + dir, y);
  } else if (inBounds(x - dir, y) && canFallThrough(cell, grid[y][x - dir])) {
    swap(x, y, x - dir, y);
  }
}

function updateGas(x, y, cell) {
  let atEdge = (gravityDir == 1 && y == 0) || (gravityDir == -1 && y == ROWS - 1);
  if (atEdge && Math.random() < 0.08) {
    grid[y][x] = EMPTY;
    return;
  }
  if (Math.random() < 0.004) {
    grid[y][x] = EMPTY;
    return;
  }

  let riseY = y - gravityDir;
  if (inBounds(x, riseY) && grid[riseY][x] == EMPTY) {
    swap(x, y, x, riseY);
    return;
  }
  let dir = Math.random() < 0.5 ? -1 : 1;
  if (inBounds(x + dir, riseY) && grid[riseY][x + dir] == EMPTY) {
    swap(x, y, x + dir, riseY);
  } else if (inBounds(x - dir, riseY) && grid[riseY][x - dir] == EMPTY) {
    swap(x, y, x - dir, riseY);
  } else if (inBounds(x + dir, y) && grid[y][x + dir] == EMPTY) {
    swap(x, y, x + dir, y);
  } else if (inBounds(x - dir, y) && grid[y][x - dir] == EMPTY) {
    swap(x, y, x - dir, y);
  }
}

function updateFire(x, y) {
  // burn out into smoke or vanish
  if (Math.random() < 0.07) {
    grid[y][x] = Math.random() < 0.3 ? SMOKE : EMPTY;
    return;
  }

  if (Math.random() < 0.6) {
    let dir = Math.floor(Math.random() * 3) - 1;
    let riseY = y - gravityDir;
    if (inBounds(x + dir, riseY) && grid[riseY][x + dir] == EMPTY) {
      swap(x, y, x + dir, riseY);
    }
  }
}

// run one step of physics
function updateGrid() {
  resetUpdated();

  // flip vertical scan order when gravity is inverted so piles move cleanly
  let startY = gravityDir == 1 ? ROWS - 1 : 0;
  let endY = gravityDir == 1 ? -1 : ROWS;
  let stepY = gravityDir == 1 ? -1 : 1;

  for (let y = startY; y != endY; y += stepY) {
    let leftToRight = Math.random() < 0.5;

    for (let i = 0; i < COLS; i++) {
      let x = leftToRight ? i : (COLS - 1 - i);
      if (updated[y][x]) continue;

      let cell = grid[y][x];
      if (cell == EMPTY || cell == WALL) continue;

      // run alchemy reactions before moving
      if (tryReactions(x, y)) continue;

      let type = ELEMENTS[cell].type;
      if (type == "powder") {
        updatePowder(x, y, cell);
      } else if (type == "liquid") {
        updateLiquid(x, y, cell);
      } else if (type == "gas") {
        updateGas(x, y, cell);
      } else if (type == "fire") {
        updateFire(x, y);
      }
    }
  }
}

function drawGrid(ctx, freezeColors) {
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, COLS * CELL_SIZE, ROWS * CELL_SIZE);

  let count = 0;
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      let cell = grid[y][x];
      if (cell != EMPTY) {
        count++;
        if (cell == FIRE && !freezeColors) {
          ctx.fillStyle = FIRE_COLORS[Math.floor(Math.random() * FIRE_COLORS.length)];
        } else {
          ctx.fillStyle = ELEMENTS[cell].color;
        }
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }
  }
  particleCount = count;
}

// preset scenes / stamps
function stampVolcano() {
  initGrid();
  fillRect(0, 96, COLS, 4, STONE);

  // stone volcano cone with hollow lava shaft
  let cx = 80;
  for (let y = 40; y < 96; y++) {
    let h = y - 40;
    let outer = 9 + Math.floor(h * 0.62);
    let inner = y < 56 ? 4 : 4 + Math.floor((y - 56) * 0.25);

    for (let x = cx - outer; x <= cx + outer; x++) {
      if (Math.abs(x - cx) <= inner) {
        setCell(x, y, LAVA);
      } else {
        setCell(x, y, STONE);
      }
    }
  }

  // overflowing lava drops at the crater
  fillCircle(cx, 35, 6, LAVA);

  // water basin on the right so overflowing lava makes stone + steam
  fillRect(122, 82, 3, 14, STONE);
  fillRect(154, 82, 3, 14, STONE);
  fillRect(125, 85, 29, 11, WATER);

  // small forest and oil puddle on the left
  fillRect(16, 78, 3, 18, WOOD);
  fillCircle(17, 75, 6, PLANT);
  fillRect(30, 82, 3, 14, WOOD);
  fillCircle(31, 79, 5, PLANT);
  fillRect(36, 92, 9, 4, OIL);
}

function stampGarden() {
  initGrid();

  // glass terrarium walls + stone base
  fillRect(10, 94, 140, 6, STONE);
  fillRect(10, 56, 3, 38, GLASS);
  fillRect(147, 56, 3, 38, GLASS);

  // sandy soil layer
  fillRect(13, 84, 134, 10, SAND);

  // wooden trees with plant canopies
  let treeXs = [36, 80, 122];
  for (let i = 0; i < treeXs.length; i++) {
    let tx = treeXs[i];
    fillRect(tx - 1, 64, 3, 20, WOOD);
    fillCircle(tx, 60, 7, PLANT);
  }

  // sprinkle seeds across the soil
  for (let x = 18; x < 142; x += 3) {
    if (Math.random() < 0.7) {
      setCell(x, 82, SEED);
      setCell(x, 83, SEED);
    }
  }

  // rain droplets falling from above
  for (let y = 10; y < 38; y += 2) {
    for (let x = 18; x < 142; x += 2) {
      if (Math.random() < 0.24) {
        setCell(x, y, WATER);
      }
    }
  }
}

function stampAcidTank() {
  initGrid();

  // left: thick glass beaker holding acid safely
  fillRect(18, 42, 3, 46, GLASS);
  fillRect(61, 42, 3, 46, GLASS);
  fillRect(18, 85, 46, 3, GLASS);
  fillRect(21, 54, 40, 31, ACID);

  // right: layered wood / stone / wall shelves with acid pouring down
  fillRect(86, 56, 54, 4, WOOD);
  fillRect(86, 70, 54, 4, STONE);
  fillRect(86, 84, 54, 4, WALL);

  // glass catch-tray at the bottom
  fillRect(80, 82, 3, 16, GLASS);
  fillRect(143, 82, 3, 16, GLASS);
  fillRect(80, 95, 66, 3, GLASS);

  // acid cloud ready to eat through the shelves
  fillRect(96, 34, 34, 12, ACID);
}

function applyStamp(name) {
  if (name == "volcano") {
    stampVolcano();
    return "Volcano";
  }
  if (name == "garden") {
    stampGarden();
    return "Garden";
  }
  if (name == "acid_tank") {
    stampAcidTank();
    return "Acid Tank";
  }
  return "";
}
