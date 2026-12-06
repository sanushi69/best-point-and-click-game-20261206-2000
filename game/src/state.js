// The game's whole state: where Nia is, what she carries, what she knows, and
// how far the lantern puzzle has got. No drawing and no browser in here, so the
// screenshot stager and the play loop share it exactly.
import { SONG_ORDER, WALK } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export function createGameState() {
  return {
    screen: SCREEN_TITLE,
    elapsed: 0,
    // Nia, the apprentice. walkTarget is null when she stands still.
    nia: { x: 640, y: WALK.y, facing: 1, walking: false, walkTarget: null, bob: 0 },
    pendingAction: null, // what Nia does when she reaches her walk target
    // What she carries: the oil can starts empty, the match is always hers.
    inventory: {
      oilCan: 'empty', // 'empty' | 'full'
      match: 'held', // 'held' | 'spent'
    },
    selected: null, // 'oilCan' | 'match' | null: the item she will use next
    // What Master Ila remembers about her: the NPC's memory, read by dialogue.js.
    memory: {
      metIla: false,
      heardSong: false,
      triedMatchDry: false,
      oiled: false,
      strikes: 0,
      lit: [], // panes lit so far, in order
      wickRuined: false,
      won: false,
    },
    // The dialogue line on screen now, or null when nobody is talking.
    dialogue: null, // { speaker, text, choices } | null
    lighting: false, // true while she is lighting the lantern's panes
    hover: null, // hotspot id, 'ila', 'pane:gold'... or null
    tooltip: null,
    // A one-line narration shown above the inventory strip.
    narration: '',
    narrationTimer: 0,
    // The bird's song, sung once per listen: which note is playing now.
    songPlaying: -1,
    fireworks: 0, // seconds of fireworks left on the win screen
  };
}

export function resetGameState(state) {
  const fresh = createGameState();
  fresh.screen = SCREEN_PLAY;
  Object.assign(state, fresh);
}

/** The next pane the bird's song says to light, or null when all are lit. */
export function nextPane(state) {
  return state.memory.lit.length >= SONG_ORDER.length
    ? null
    : SONG_ORDER[state.memory.lit.length];
}

/** True once the festival lantern is fully lit and the market glows again. */
export function isWon(state) {
  return state.memory.lit.length === SONG_ORDER.length;
}
