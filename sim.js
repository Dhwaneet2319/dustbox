const COLS = 160;
const ROWS = 100;
const CELL_SIZE = 4;

let grid = [];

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

// run one step of physics (bottom to top so sand doesnt teleport)
function updateGrid() {
  for (let y = ROWS - 2; y >= 0; y--) {
    let leftToRight = Math.random() < 0.5;

    for (let i = 0; i < COLS; i++) {
      let x = leftToRight ? i : (COLS - 1 - i);
      let cell = grid[y][x];

      if (cell == SAND) {
        if (grid[y + 1][x] == EMPTY) {
          grid[y + 1][x] = SAND;
          grid[y][x] = EMPTY;
        } else {
          // try sliding down-left or down-right
          let dir = Math.random() < 0.5 ? -1 : 1;
          if (x + dir >= 0 && x + dir < COLS && grid[y + 1][x + dir] == EMPTY) {
            grid[y + 1][x + dir] = SAND;
            grid[y][x] = EMPTY;
          } else if (x - dir >= 0 && x - dir < COLS && grid[y + 1][x - dir] == EMPTY) {
            grid[y + 1][x - dir] = SAND;
            grid[y][x] = EMPTY;
          }
        }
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
