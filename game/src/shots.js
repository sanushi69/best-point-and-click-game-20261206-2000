// The screenshot scenes behind ?shot=cover|pantry|light|end. Each one sets the
// real game state to a fixed point — the same flags, inventory and dialogue a
// player would have there — then lets the normal renderer paint it, so every
// frame is what a short game really looks like and the same seed always gives
// the same frame.

import { STEP } from './config.js';
import { SCREEN_PLAY, SCREEN_WIN } from './state.js';

/** Seconds of world time each staged scene has lived, so rain and light agree. */
const WARMUP = 2;

function settle(world, seconds) {
  for (let i = 0; i < seconds / STEP; i += 1) world.step(STEP);
}

/**
 * Stage `world` to the named scene (cover, pantry, light or end; any other name
 * is the cover) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  const { state, dialogue } = world;
  world.reset();
  state.screen = SCREEN_PLAY;
  settle(world, WARMUP);
  if (name === 'pantry') {
    state.flags.pipFed = true;
    state.inventory = ['brass-key', 'oil-can'];
    state.keeper.x = 1060;
    state.flags.pantryOpen = true;
    world.say('The pantry swings open. The oil can is full and heavy.', 999);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'light') {
    state.flags.pipFed = true;
    state.flags.pantryOpen = true;
    state.flags.lampOiled = true;
    state.flags.taperLit = true;
    state.flags.lampLit = true;
    state.inventory = ['brass-key'];
    state.keeper.x = 760;
    world.say('The taper catches — the lamp flares alive! Now wind the crank.', 999);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    state.flags.pipFed = true;
    state.flags.pantryOpen = true;
    state.flags.lampOiled = true;
    state.flags.taperLit = true;
    state.flags.lampLit = true;
    state.flags.crankWound = true;
    state.inventory = ['brass-key'];
    state.wonSecondsLeft = 137;
    state.moves = 9;
    state.screen = SCREEN_WIN;
    return { screen: SCREEN_WIN };
  }
  // Cover: mid-game, Pip remembering your kindness, key and oil can in hand.
  // The keeper stands right of the dialogue box, in front of the pantry, so
  // the character stays visible while the dialogue line shows.
  state.flags.pipFed = true;
  state.inventory = ['brass-key', 'oil-can'];
  state.keeper.x = 1130;
  state.keeper.facing = -1;
  world.openDialogue(dialogue.start('pip_kind'));
  return { screen: SCREEN_PLAY };
}
