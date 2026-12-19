// element ids
const EMPTY = 0;
const WALL = 1;
const SAND = 2;
const WATER = 3;
const OIL = 4;
const STEAM = 5;
const SMOKE = 6;
const FIRE = 7;
const WOOD = 8;
const LAVA = 9;
const ACID = 10;
const SEED = 11;
const PLANT = 12;
const GLASS = 13;
const STONE = 14;

// element properties (higher density sinks through lower density liquids/gases)
let ELEMENTS = {
  0:  { name: "Eraser", color: "#18181b", type: "empty",  density: 0 },
  1:  { name: "Wall",   color: "#6b7280", type: "solid",  density: 999 },
  2:  { name: "Sand",   color: "#f4c542", type: "powder", density: 10 },
  3:  { name: "Water",  color: "#3b82f6", type: "liquid", density: 5 },
  4:  { name: "Oil",    color: "#a16207", type: "liquid", density: 3 },
  5:  { name: "Steam",  color: "#cbd5e1", type: "gas",    density: -2 },
  6:  { name: "Smoke",  color: "#52525b", type: "gas",    density: -1 },
  7:  { name: "Fire",   color: "#f97316", type: "fire",   density: -1 },
  8:  { name: "Wood",   color: "#78350f", type: "solid",  density: 999 },
  9:  { name: "Lava",   color: "#dc2626", type: "liquid", density: 8 },
  10: { name: "Acid",   color: "#84cc16", type: "liquid", density: 6 },
  11: { name: "Seed",   color: "#a3e635", type: "powder", density: 9 },
  12: { name: "Plant",  color: "#16a34a", type: "solid",  density: 999 },
  13: { name: "Glass",  color: "#bae6fd", type: "solid",  density: 999 },
  14: { name: "Stone",  color: "#9ca3af", type: "solid",  density: 999 }
};

// alchemy reactions: when element a touches b, they transform into outA and outB
// note: glass is intentionally immune to acid so you can build acid containers
let REACTIONS = [
  { id: "campfire",      name: "Campfire",       a: FIRE,  b: WOOD,  outA: FIRE,  outB: SMOKE, chance: 0.08 },
  { id: "oil_blaze",     name: "Oil Blaze",      a: FIRE,  b: OIL,   outA: FIRE,  outB: FIRE,  chance: 0.35 },
  { id: "wildfire",      name: "Wildfire",       a: FIRE,  b: PLANT, outA: FIRE,  outB: SMOKE, chance: 0.16 },
  { id: "extinguish",    name: "Steam Cloud",    a: FIRE,  b: WATER, outA: STEAM, outB: STEAM, chance: 0.45 },
  { id: "glassblowing",  name: "Glassblowing",   a: FIRE,  b: SAND,  outA: EMPTY, outB: GLASS, chance: 0.06 },
  { id: "obsidian",      name: "Obsidian Forge", a: LAVA,  b: WATER, outA: STONE, outB: STEAM, chance: 0.50 },
  { id: "molten_glass",  name: "Molten Glass",   a: LAVA,  b: SAND,  outA: LAVA,  outB: GLASS, chance: 0.14 },
  { id: "magma_burn",    name: "Magma Ignition", a: LAVA,  b: WOOD,  outA: LAVA,  outB: FIRE,  chance: 0.22 },
  { id: "fuel_ignition", name: "Fuel Ignition",  a: LAVA,  b: OIL,   outA: LAVA,  outB: FIRE,  chance: 0.40 },
  { id: "sprout",        name: "Sprout",         a: SEED,  b: WATER, outA: PLANT, outB: EMPTY, chance: 0.25 },
  { id: "overgrowth",    name: "Overgrowth",     a: WATER, b: PLANT, outA: PLANT, outB: PLANT, chance: 0.03 },
  { id: "acid_stone",    name: "Corrosion",      a: ACID,  b: STONE, outA: SMOKE, outB: EMPTY, chance: 0.08 },
  { id: "acid_wood",     name: "Wood Rot",       a: ACID,  b: WOOD,  outA: SMOKE, outB: EMPTY, chance: 0.12 },
  { id: "acid_sand",     name: "Dissolve",       a: ACID,  b: SAND,  outA: SMOKE, outB: EMPTY, chance: 0.10 },
  { id: "acid_plant",    name: "Wither",         a: ACID,  b: PLANT, outA: SMOKE, outB: EMPTY, chance: 0.15 },
  { id: "acid_wall",     name: "Breach",         a: ACID,  b: WALL,  outA: EMPTY, outB: EMPTY, chance: 0.05 }
];
