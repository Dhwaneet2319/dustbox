// element ids
const EMPTY = 0;
const WALL = 1;
const SAND = 2;
const WATER = 3;
const OIL = 4;
const STEAM = 5;
const SMOKE = 6;

// element properties (higher density sinks through lower density liquids/gases)
let ELEMENTS = {
  0: { name: "Eraser", color: "#18181b", type: "empty", density: 0 },
  1: { name: "Wall", color: "#6b7280", type: "solid", density: 999 },
  2: { name: "Sand", color: "#f4c542", type: "powder", density: 10 },
  3: { name: "Water", color: "#3b82f6", type: "liquid", density: 5 },
  4: { name: "Oil", color: "#a16207", type: "liquid", density: 3 },
  5: { name: "Steam", color: "#cbd5e1", type: "gas", density: -2 },
  6: { name: "Smoke", color: "#52525b", type: "gas", density: -1 }
};
