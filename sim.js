const COLS = 160;
const ROWS = 100;
const CELL_SIZE = 4;

const FIRE_COLORS = ["#f97316", "#ef4444", "#facc15"];

let grid = [];
let updated = [];
let particleCount = 0;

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
  if (inBounds(x, y + 1) && canFallThrough(cell, grid[y + 1][x])) {
    swap(x, y, x, y + 1);
    return;
  }
  let dir = Math.random() < 0.5 ? -1 : 1;
  if (inBounds(x + dir, y + 1) && canFallThrough(cell, grid[y + 1][x + dir])) {
    swap(x, y, x + dir, y + 1);
  } else if (inBounds(x - dir, y + 1) && canFallThrough(cell, grid[y + 1][x - dir])) {
    swap(x, y, x - dir, y + 1);
  }
}

function updateLiquid(x, y, cell) {
  if (inBounds(x, y + 1) && canFallThrough(cell, grid[y + 1][x])) {
    swap(x, y, x, y + 1);
    return;
  }
  // lava is thick so it spreads sideways slower than water
  if (cell == LAVA && Math.random() < 0.55) {
    return;
  }
  let dir = Math.random() < 0.5 ? -1 : 1;
  if (inBounds(x + dir, y + 1) && canFallThrough(cell, grid[y + 1][x + dir])) {
    swap(x, y, x + dir, y + 1);
  } else if (inBounds(x - dir, y + 1) && canFallThrough(cell, grid[y + 1][x - dir])) {
    swap(x, y, x - dir, y + 1);
  } else if (inBounds(x + dir, y) && canFallThrough(cell, grid[y][x + dir])) {
    swap(x, y, x + dir, y);
  } else if (inBounds(x - dir, y) && canFallThrough(cell, grid[y][x - dir])) {
    swap(x, y, x - dir, y);
  }
}

function updateGas(x, y, cell) {
  if (y == 0 && Math.random() < 0.08) {
    grid[y][x] = EMPTY;
    return;
  }
  if (Math.random() < 0.004) {
    grid[y][x] = EMPTY;
    return;
  }

  if (inBounds(x, y - 1) && grid[y - 1][x] == EMPTY) {
    swap(x, y, x, y - 1);
    return;
  }
  let dir = Math.random() < 0.5 ? -1 : 1;
  if (inBounds(x + dir, y - 1) && grid[y - 1][x + dir] == EMPTY) {
    swap(x, y, x + dir, y - 1);
  } else if (inBounds(x - dir, y - 1) && grid[y - 1][x - dir] == EMPTY) {
    swap(x, y, x - dir, y - 1);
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
    if (inBounds(x + dir, y - 1) && grid[y - 1][x + dir] == EMPTY) {
      swap(x, y, x + dir, y - 1);
    }
  }
}

// run one step of physics
function updateGrid() {
  resetUpdated();

  for (let y = ROWS - 1; y >= 0; y--) {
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

function drawGrid(ctx) {
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, COLS * CELL_SIZE, ROWS * CELL_SIZE);

  let count = 0;
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      let cell = grid[y][x];
      if (cell != EMPTY) {
        count++;
        if (cell == FIRE) {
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
