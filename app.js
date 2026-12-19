let canvas = document.getElementById("sandbox");
let ctx = canvas.getContext("2d");

canvas.width = COLS * CELL_SIZE;
canvas.height = ROWS * CELL_SIZE;

let selectedElement = SAND;
let brushSize = 3;
let isDrawing = false;

initGrid();

function selectElement(id, btn) {
  selectedElement = id;
  let all = document.querySelectorAll(".elem-btn");
  for (let i = 0; i < all.length; i++) {
    all[i].classList.remove("active");
  }
  if (btn) {
    btn.classList.add("active");
  }
}

function setBrush(val) {
  brushSize = Number(val);
  document.getElementById("brush-label").innerText = brushSize;
}

function paintAt(clientX, clientY) {
  let rect = canvas.getBoundingClientRect();
  let scaleX = canvas.width / rect.width;
  let scaleY = canvas.height / rect.height;
  let cx = Math.floor(((clientX - rect.left) * scaleX) / CELL_SIZE);
  let cy = Math.floor(((clientY - rect.top) * scaleY) / CELL_SIZE);

  let isSolid = ELEMENTS[selectedElement].type == "solid";

  for (let dy = -brushSize; dy <= brushSize; dy++) {
    for (let dx = -brushSize; dx <= brushSize; dx++) {
      if (dx * dx + dy * dy <= brushSize * brushSize) {
        let nx = cx + dx;
        let ny = cy + dy;
        if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) {
          if (selectedElement == EMPTY || isSolid || grid[ny][nx] == EMPTY) {
            grid[ny][nx] = selectedElement;
          }
        }
      }
    }
  }
}

canvas.addEventListener("mousedown", function(e) {
  isDrawing = true;
  paintAt(e.clientX, e.clientY);
});

window.addEventListener("mouseup", function() {
  isDrawing = false;
});

canvas.addEventListener("mousemove", function(e) {
  if (isDrawing) {
    paintAt(e.clientX, e.clientY);
  }
});

function clearCanvas() {
  initGrid();
}

function loop() {
  updateGrid();
  drawGrid(ctx);
  requestAnimationFrame(loop);
}

loop();
