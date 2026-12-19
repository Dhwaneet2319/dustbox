const COLS = 160;
const ROWS = 100;
const CELL_SIZE = 4;

let grid = [];
let updated = [];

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
  // let gases slowly fade out so they dont clog the top forever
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

      let type = ELEMENTS[cell].type;
      if (type == "powder") {
        updatePowder(x, y, cell);
      } else if (type == "liquid") {
        updateLiquid(x, y, cell);
      } else if (type == "gas") {
        updateGas(x, y, cell);
      }
    }
  }
}

function drawGrid(ctx) {
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, COLS * CELL_SIZE, ROWS * CELL_SIZE);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      let cell = grid[y][x];
      if (cell != EMPTY) {
        ctx.fillStyle = ELEMENTS[cell].color;
        ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }
  }
}
