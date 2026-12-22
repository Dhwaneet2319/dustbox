const DISCOVERY_KEY = "dustbox_discoveries";

let canvas = document.getElementById("sandbox");
let ctx = canvas.getContext("2d");

canvas.width = COLS * CELL_SIZE;
canvas.height = ROWS * CELL_SIZE;

let selectedElement = SAND;
let brushSize = 3;
let isDrawing = false;
let isPaused = false;

let hoverX = -1;
let hoverY = -1;
let lastParticleCount = -1;

let discovered = loadDiscoveries();
let toastTimer = null;

initGrid();
updateBookBadge();

function loadDiscoveries() {
  try {
    let raw = localStorage.getItem(DISCOVERY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveDiscoveries() {
  try {
    localStorage.setItem(DISCOVERY_KEY, JSON.stringify(discovered));
  } catch (e) {
    // ignore storage errors in private mode
  }
}

function elemName(id) {
  return id == EMPTY ? "Empty" : ELEMENTS[id].name;
}

function formatOutputs(rule) {
  let outs = [];
  if (rule.outA != EMPTY) outs.push(elemName(rule.outA));
  if (rule.outB != EMPTY && rule.outB != rule.outA) outs.push(elemName(rule.outB));
  return outs.length > 0 ? outs.join(" + ") : "Dissolved";
}

function countUnlocked() {
  let count = 0;
  for (let i = 0; i < REACTIONS.length; i++) {
    if (discovered[REACTIONS[i].id]) count++;
  }
  return count;
}

function updateBookBadge() {
  document.getElementById("book-count").innerText = countUnlocked();
  document.getElementById("book-total").innerText = REACTIONS.length;
}

function showToast(msg) {
  let toast = document.getElementById("toast");
  toast.innerText = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function() {
    toast.classList.remove("show");
  }, 2600);
}

// called from sim.js whenever a reaction fires
function onReactionTriggered(rule) {
  if (!discovered[rule.id]) {
    discovered[rule.id] = true;
    saveDiscoveries();
    updateBookBadge();
    showToast(
      "Discovered: " + rule.name + " (" + elemName(rule.a) + " + " + elemName(rule.b) + ")"
    );
    let modal = document.getElementById("book-modal");
    if (!modal.classList.contains("hidden")) {
      renderBook();
    }
  }
}

function renderBook() {
  let unlocked = countUnlocked();
  document.getElementById("book-progress").innerText =
    unlocked + " / " + REACTIONS.length + " reactions discovered";

  let list = document.getElementById("book-list");
  list.innerHTML = "";

  for (let i = 0; i < REACTIONS.length; i++) {
    let rule = REACTIONS[i];
    let isFound = !!discovered[rule.id];

    let card = document.createElement("div");
    card.className = "recipe-card " + (isFound ? "unlocked" : "locked");

    let title = document.createElement("div");
    title.className = "recipe-title";
    title.innerText = isFound ? rule.name : "???";

    let formula = document.createElement("div");
    formula.className = "recipe-formula";
    if (isFound) {
      formula.innerText =
        elemName(rule.a) + " + " + elemName(rule.b) + " → " + formatOutputs(rule);
    } else {
      formula.innerText = "Hint: try mixing " + elemName(rule.a) + " + ???";
    }

    card.appendChild(title);
    card.appendChild(formula);
    list.appendChild(card);
  }
}

function openBook() {
  renderBook();
  document.getElementById("book-modal").classList.remove("hidden");
}

function closeBook() {
  document.getElementById("book-modal").classList.add("hidden");
}

function handleModalClick(e) {
  if (e.target.id == "book-modal") {
    closeBook();
  }
}

function resetDiscoveries() {
  discovered = {};
  saveDiscoveries();
  updateBookBadge();
  renderBook();
}

function updatePauseButton() {
  let btn = document.getElementById("pause-btn");
  btn.innerText = isPaused ? "Resume" : "Pause";
  btn.classList.toggle("active-toggle", isPaused);
}

function updateGravityButton() {
  let btn = document.getElementById("gravity-btn");
  btn.innerText = gravityDir == 1 ? "Gravity: Down" : "Gravity: Up";
  btn.classList.toggle("active-toggle", gravityDir == -1);
}

function togglePause() {
  isPaused = !isPaused;
  updatePauseButton();
}

function stepOnce() {
  if (!isPaused) {
    isPaused = true;
    updatePauseButton();
  }
  updateGrid();
  drawGrid(ctx, false);
  if (hoverX >= 0) {
    updateInspector();
  }
  if (particleCount != lastParticleCount) {
    document.getElementById("particle-count").innerText = particleCount;
    lastParticleCount = particleCount;
  }
}

function toggleGravity() {
  gravityDir = -gravityDir;
  updateGravityButton();
  showToast(gravityDir == 1 ? "Gravity: Normal" : "Gravity: Inverted");
}

function loadStamp(name) {
  let label = applyStamp(name);
  if (label) {
    showToast("Loaded stamp: " + label);
  }
}

function exportScene() {
  let snapshot = {
    version: 1,
    cols: COLS,
    rows: ROWS,
    gravityDir: gravityDir,
    discovered: discovered,
    grid: grid
  };
  let blob = new Blob([JSON.stringify(snapshot)], { type: "application/json" });
  let url = URL.createObjectURL(blob);
  let link = document.createElement("a");
  link.href = url;
  link.download = "dustbox-scene.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Saved dustbox-scene.json");
}

function triggerImport() {
  document.getElementById("import-file").click();
}

function importScene(e) {
  let file = e.target.files[0];
  if (!file) return;

  let reader = new FileReader();
  reader.onload = function(ev) {
    try {
      let data = JSON.parse(ev.target.result);
      if (!data.grid || data.grid.length != ROWS) {
        showToast("Invalid scene file");
        return;
      }

      for (let y = 0; y < ROWS; y++) {
        if (!Array.isArray(data.grid[y]) || data.grid[y].length != COLS) {
          showToast("Invalid grid size");
          return;
        }
      }

      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          let val = data.grid[y][x];
          grid[y][x] = ELEMENTS[val] ? val : EMPTY;
        }
      }

      if (data.gravityDir == 1 || data.gravityDir == -1) {
        gravityDir = data.gravityDir;
        updateGravityButton();
      }

      if (data.discovered && typeof data.discovered == "object") {
        for (let key in data.discovered) {
          if (data.discovered[key]) {
            discovered[key] = true;
          }
        }
        saveDiscoveries();
        updateBookBadge();
      }

      showToast("Loaded scene from JSON");
    } catch (err) {
      showToast("Could not read JSON file");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
}

function exportPNG() {
  drawGrid(ctx, isPaused);
  let link = document.createElement("a");
  link.download = "dustbox-scene.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  showToast("Saved dustbox-scene.png");
}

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

function getGridCoords(clientX, clientY) {
  let rect = canvas.getBoundingClientRect();
  let scaleX = canvas.width / rect.width;
  let scaleY = canvas.height / rect.height;
  return {
    x: Math.floor(((clientX - rect.left) * scaleX) / CELL_SIZE),
    y: Math.floor(((clientY - rect.top) * scaleY) / CELL_SIZE)
  };
}

function paintAt(clientX, clientY) {
  let pos = getGridCoords(clientX, clientY);
  let isSolid = ELEMENTS[selectedElement].type == "solid";

  for (let dy = -brushSize; dy <= brushSize; dy++) {
    for (let dx = -brushSize; dx <= brushSize; dx++) {
      if (dx * dx + dy * dy <= brushSize * brushSize) {
        let nx = pos.x + dx;
        let ny = pos.y + dy;
        if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) {
          if (selectedElement == EMPTY || isSolid || grid[ny][nx] == EMPTY) {
            grid[ny][nx] = selectedElement;
          }
        }
      }
    }
  }
}

function updateInspector() {
  let dot = document.getElementById("inspect-dot");
  let text = document.getElementById("inspect-text");

  if (!inBounds(hoverX, hoverY)) {
    dot.style.backgroundColor = "#2b2b33";
    text.innerText = "Hover over canvas to inspect";
    return;
  }

  let cell = grid[hoverY][hoverX];
  let info = ELEMENTS[cell];
  if (cell == EMPTY) {
    dot.style.backgroundColor = "#18181b";
    text.innerText = "Empty (" + hoverX + ", " + hoverY + ")";
  } else {
    dot.style.backgroundColor = info.color;
    text.innerText =
      info.name +
      " • " +
      info.type +
      " • density " +
      info.density +
      " (" +
      hoverX +
      ", " +
      hoverY +
      ")";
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
  let pos = getGridCoords(e.clientX, e.clientY);
  hoverX = pos.x;
  hoverY = pos.y;
  if (isDrawing) {
    paintAt(e.clientX, e.clientY);
  }
});

canvas.addEventListener("mouseleave", function() {
  hoverX = -1;
  hoverY = -1;
  updateInspector();
});

window.addEventListener("keydown", function(e) {
  let modalOpen = !document.getElementById("book-modal").classList.contains("hidden");
  if (e.key == "Escape") {
    closeBook();
    return;
  }
  if (modalOpen) return;

  if (e.code == "Space") {
    e.preventDefault();
    togglePause();
  } else if (e.key == "." || e.key == "ArrowRight") {
    stepOnce();
  } else if (e.key == "g" || e.key == "G") {
    toggleGravity();
  }
});

function clearCanvas() {
  initGrid();
}

function loop() {
  if (!isPaused) {
    updateGrid();
  }
  drawGrid(ctx, isPaused);
  if (hoverX >= 0) {
    updateInspector();
  }
  if (particleCount != lastParticleCount) {
    document.getElementById("particle-count").innerText = particleCount;
    lastParticleCount = particleCount;
  }
  requestAnimationFrame(loop);
}

loop();
