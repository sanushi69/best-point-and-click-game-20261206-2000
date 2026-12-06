// Lanterns of the Night Market — every number the game shares, in one place.
// The scene is painted on a fixed 1280x720 stage and scaled to fit the window.
export const STAGE = { width: 1280, height: 720 };

// The bird's song sets the order the three panes of the festival lantern must be
// lit in. Fixed, so every playthrough and every screenshot agrees.
export const SONG_ORDER = ['gold', 'red', 'blue'];
export const PANE_COLOURS = {
  gold: '#ffc93c',
  red: '#ff5a4e',
  blue: '#4ea8ff',
};

// Where Nia walks: the cobbled lane in front of the stalls.
export const WALK = { y: 612, minX: 90, maxX: 1190, speed: 260 };

// The three hotspots the screenshots must show as usable. Each has a stand point
// Nia walks to before she uses it.
export const HOTSPOTS = {
  lantern: {
    id: 'lantern',
    label: 'Festival Lantern',
    rect: { x: 790, y: 190, width: 190, height: 200 },
    stand: { x: 880, y: WALK.y },
  },
  barrel: {
    id: 'barrel',
    label: 'Oil Barrel',
    rect: { x: 330, y: 470, width: 95, height: 130 },
    stand: { x: 378, y: WALK.y },
  },
  birdcage: {
    id: 'birdcage',
    label: 'Songbird Cage',
    rect: { x: 515, y: 245, width: 120, height: 140 },
    stand: { x: 575, y: WALK.y },
  },
};

// Master Ila, the lantern mender, is talked to, not used: she stands by her stall.
export const ILA = {
  label: 'Master Ila',
  rect: { x: 175, y: 415, width: 115, height: 190 },
  stand: { x: 310, y: WALK.y },
  x: 232,
  y: 600,
};

// The great lantern's three panes, drawn inside its body, clickable while lighting.
export const PANES = {
  gold: { x: 838, y: 262, width: 26, height: 62 },
  red: { x: 868, y: 262, width: 26, height: 62 },
  blue: { x: 898, y: 262, width: 26, height: 62 },
};

// Inventory strip: two objects, as the brief requires.
export const INVENTORY = {
  strip: { x: 16, y: 664, width: 1280 - 32, height: 44 },
  slots: [
    { id: 'oilCan', label: 'Brass Oil Can', x: 28, y: 670, size: 32 },
    { id: 'match', label: 'Long Match', x: 76, y: 670, size: 32 },
  ],
};

// The dialogue box sits low and left, so Nia stays visible on the right while
// someone is talking.
export const DIALOGUE_BOX = { x: 90, y: 540, width: 660, height: 118 };

// A ruined wick takes this many wrong panes in a row before it chars.
export const MAX_STRIKES = 3;

// Palette: a dusk market, warm lantern light against indigo night.
export const COLOURS = {
  skyTop: '#1b1440',
  skyMid: '#3a2060',
  horizon: '#b34a6e',
  moon: '#ffe9b0',
  ground: '#241a33',
  cobble: '#3a2c50',
  stallWood: '#5a3a28',
  awningRed: '#c94f5e',
  awningCream: '#f2d8a0',
  lanternGlow: '#ffb347',
  niaTunic: '#2e8b8b',
  niaScarf: '#ff7a3c',
  ilaRobe: '#7a5fc0',
};
