// Every tuning number, colour and hotspot in one place. The scene is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.

export const FIELD = { width: 1280, height: 720, floorY: 596 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds before the Merryweather reaches the rocks. */
export const STORM_SECONDS = 240;

export const KEEPER = {
  width: 64,
  height: 148,
  /** Pixels per second the keeper walks to a hotspot. */
  walkSpeed: 340,
  startX: 640,
};

export const PALETTE = {
  wall: '#232a33',
  wallDark: '#171d24',
  stone: '#2e3742',
  stoneLine: '#1a2027',
  floor: '#3a2f26',
  floorLine: '#2a211a',
  brass: '#c9a227',
  brassDark: '#8a6d1c',
  lampGlass: '#ffd97a',
  lampGlow: '#ffbf3d',
  sea: '#16324a',
  seaDark: '#0d1f30',
  sky: '#0e1622',
  rain: '#9db8cc',
  coat: '#d8a419',
  coatDark: '#a67c10',
  skin: '#e8b98a',
  beard: '#cfd3d6',
  text: '#f2ead8',
  muted: '#a9b2bd',
  panel: '#10151cd9',
  panelEdge: '#c9a227',
  danger: '#e5534b',
  safe: '#7fd08a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * The clickable things in the lamp room. Each has a floor spot the keeper walks
 * to (walkX), a verb the cursor names, and a glow ring so it reads as usable.
 * x/y/w/h is the click box; cx/cy is the painted centre for the ring.
 */
export const HOTSPOTS = [
  { id: 'pip', label: 'Pip the gull', verb: 'Talk', x: 806, y: 218, w: 96, h: 84, cx: 854, cy: 272, walkX: 800 },
  { id: 'window', label: 'Storm window', verb: 'Look', x: 900, y: 52, w: 268, h: 210, cx: 1034, cy: 158, walkX: 980 },
  { id: 'logbook', label: 'Logbook', verb: 'Read', x: 288, y: 452, w: 150, h: 96, cx: 363, cy: 500, walkX: 363 },
  { id: 'stove', label: 'Stove', verb: 'Use', x: 84, y: 420, w: 170, h: 176, cx: 169, cy: 508, walkX: 210 },
  { id: 'lamp', label: 'Great lamp', verb: 'Use', x: 556, y: 250, w: 168, h: 330, cx: 640, cy: 415, walkX: 640 },
  { id: 'crank', label: 'Clockwork crank', verb: 'Wind', x: 748, y: 380, w: 72, h: 120, cx: 784, cy: 440, walkX: 760 },
  { id: 'pantry', label: 'Pantry', verb: 'Open', x: 1010, y: 300, w: 190, h: 296, cx: 1105, cy: 448, walkX: 1060 },
];

/** Inventory strip geometry (logical coordinates). */
export const STRIP = { x: 24, y: 632, slot: 64, gap: 12, slots: 5 };

/** Where the best time is kept between visits (this browser only). */
export const BEST_KEY = 'gull-rock.best-seconds-left';
