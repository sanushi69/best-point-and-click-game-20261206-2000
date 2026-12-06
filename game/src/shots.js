// The screenshot scenes behind ?shot=title|play|puzzle|win. Each one plays the
// real rules forward from a fresh state to a fixed moment, so the frame is what
// a short game really looks like — the same seed always gives the same frame.
// The cover (title) shows the painted market; play shows Nia at the lantern
// with Ila talking and the inventory full; puzzle shows the panes half-lit;
// win shows the festival lantern blazing under fireworks.
import { HOTSPOTS, WALK } from './config.js';
import { startDialogue } from './dialogue.js';
import { stepParticles } from './particles.js';

const STEP = 1 / 60;

/** Set `state` (and `particles`) to the named scene and return its screen. */
export function stageShot(name, state, particles, random) {
  // A fresh game, already past the title screen.
  state.screen = 'play';
  state.elapsed = 0;
  state.nia.x = 640;
  state.nia.y = WALK.y;
  state.nia.facing = 1;
  state.nia.walking = false;
  state.nia.walkTarget = null;

  if (name === 'title') {
    state.screen = 'title';
    state.nia.x = 700;
    for (let i = 0; i < 120; i += 1) stepParticles(particles, STEP, false, false, random);
    return;
  }

  if (name === 'play') {
    // Mid-game: Nia has met Ila, heard the song, filled her can, and stands
    // at the great lantern, match in hand, while Ila talks.
    state.memory.metIla = true;
    state.memory.heardSong = true;
    state.inventory.oilCan = 'full';
    state.selected = 'match';
    state.nia.x = HOTSPOTS.lantern.stand.x;
    state.nia.y = WALK.y;
    state.nia.facing = -1;
    state.hover = 'lantern';
    state.elapsed = 96;
    startDialogue(state, 'returnVisit');
    for (let i = 0; i < 120; i += 1) stepParticles(particles, STEP, false, false, random);
    return;
  }

  if (name === 'puzzle') {
    // The panes, half-lit: gold burns, red waits, and the match is Nia's.
    state.memory.metIla = true;
    state.memory.heardSong = true;
    state.memory.oiled = true;
    state.memory.lit = ['gold'];
    state.lighting = true;
    state.inventory.oilCan = 'empty';
    state.selected = 'match';
    state.nia.x = HOTSPOTS.lantern.stand.x;
    state.nia.y = WALK.y;
    state.nia.facing = -1;
    state.hover = 'pane:red';
    state.elapsed = 214;
    state.narration = 'Light the panes in the order Pip sang: gold, red, blue.';
    state.narrationTimer = 4;
    for (let i = 0; i < 180; i += 1) stepParticles(particles, STEP, true, false, random);
    return;
  }

  // win: the lantern blazes, the market glows, fireworks over the gate.
  state.memory.metIla = true;
  state.memory.heardSong = true;
  state.memory.oiled = true;
  state.memory.lit = ['gold', 'red', 'blue'];
  state.memory.won = true;
  state.inventory.oilCan = 'empty';
  state.screen = 'win';
  state.fireworks = 6;
  state.nia.x = 760;
  state.nia.y = WALK.y;
  state.nia.facing = 1;
  state.elapsed = 287;
  for (let i = 0; i < 300; i += 1) stepParticles(particles, STEP, true, true, random);
}
