// The lantern puzzle, as rules: what happens when Nia uses what she carries on
// each hotspot, and when she only looks. The story, not trial and error, holds
// the answer — the bird's song gives the pane order, and Ila's lines say the
// rest. Nothing here draws; it returns events the loop turns into sound, light
// and lines of dialogue.
import { SONG_ORDER } from './config.js';
import { nextPane } from './state.js';
import { songLine, startDialogue } from './dialogue.js';

export const EVENT_NONE = 0;
export const EVENT_OIL_FILLED = 1;
export const EVENT_OILED = 2;
export const EVENT_SONG = 4;
export const EVENT_PANE_LIT = 8;
export const EVENT_WRONG_PANE = 16;
export const EVENT_WICK_RUINED = 32;
export const EVENT_MATCH_SPENT = 64;
export const EVENT_WIN = 128;
export const EVENT_TALK = 256;

/** Say a short narration line above the inventory strip. */
function narrate(state, text) {
  state.narration = text;
  state.narrationTimer = 4;
}

/** Nia uses the selected item (or her bare hands) on a hotspot. */
export function useHotspot(state, hotspotId) {
  const selected = state.selected;
  if (hotspotId === 'barrel') return useBarrel(state, selected);
  if (hotspotId === 'birdcage') return useBirdcage(state, selected);
  if (hotspotId === 'lantern') return useLantern(state, selected);
  return EVENT_NONE;
}

function useBarrel(state, selected) {
  if (selected === 'match') {
    narrate(state, 'The match hisses out in the oil. Best not to strike matches over a barrel.');
    return EVENT_NONE;
  }
  if (state.inventory.oilCan === 'full') {
    narrate(state, 'The brass can is already full of lamp oil, and it sloshes, warm and gold.');
    return EVENT_NONE;
  }
  state.inventory.oilCan = 'full';
  state.selected = 'oilCan';
  narrate(state, 'You fill the brass can with lamp oil. It smells of warm nuts and old summers.');
  return EVENT_OIL_FILLED;
}

function useBirdcage(state, selected) {
  if (selected === 'oilCan') {
    narrate(state, 'Pip eyes the oil can and hops away from the bars. He has no use for oil.');
    return EVENT_NONE;
  }
  if (selected === 'match') {
    narrate(state, 'Pip flutters at the match and chirps, alarmed. No fire near the cage.');
    return EVENT_NONE;
  }
  state.memory.heardSong = true;
  state.songPlaying = 0;
  state.dialogue = {
    node: 'song',
    speaker: 'Pip the Songbird',
    text: songLine(),
    choices: [],
    next: null,
  };
  return EVENT_SONG;
}

function useLantern(state, selected) {
  // Bare hands on the great lantern: look at it, and learn its state.
  if (selected === null) {
    if (state.memory.lit.length === SONG_ORDER.length) {
      narrate(state, 'The festival lantern burns bright, and the whole market glows in its light.');
    } else if (state.memory.oiled) {
      narrate(state, 'The great lantern is oiled and waiting. Its three panes — gold, red, blue — are dark. Light them in the order Pip sang.');
    } else {
      narrate(state, 'The great lantern hangs dark and cold, its wick dry. It needs oil first, then fire.');
    }
    return EVENT_NONE;
  }
  if (selected === 'oilCan') {
    if (state.inventory.oilCan === 'empty') {
      narrate(state, 'The can is empty. Fill it at the oil barrel first.');
      return EVENT_NONE;
    }
    if (state.memory.oiled) {
      narrate(state, 'The wick is already oiled and gleaming. It wants fire now, not more oil.');
      return EVENT_NONE;
    }
    state.inventory.oilCan = 'empty';
    state.memory.oiled = true;
    state.memory.wickRuined = false;
    state.memory.strikes = 0;
    state.memory.lit = [];
    state.selected = 'match';
    narrate(state, 'You oil the great lantern\u2019s wick until it gleams. Now the fire — in the order Pip sang.');
    return EVENT_OILED;
  }
  // The match.
  if (!state.memory.oiled) {
    state.memory.triedMatchDry = true;
    // Being scolded counts as meeting her: she knows Nia now, and will hand
    // her a fresh match the next time they talk.
    state.memory.metIla = true;
    state.inventory.match = 'spent';
    state.selected = null;
    startDialogue(state, 'matchDry');
    return EVENT_MATCH_SPENT;
  }
  if (state.memory.wickRuined) {
    narrate(state, 'The wick is charred black. Oil it fresh before you strike another match.');
    return EVENT_NONE;
  }
  // Oiled and ready: open the panes for lighting.
  state.lighting = true;
  narrate(state, 'The panes glow faintly, waiting. Light them in the order Pip sang: gold, red, blue.');
  return EVENT_NONE;
}

/** Nia clicks one of the lantern's panes while lighting. */
export function lightPane(state, colour) {
  if (!state.lighting) return EVENT_NONE;
  const wanted = nextPane(state);
  if (colour === wanted) {
    state.memory.lit.push(colour);
    state.memory.strikes = 0;
    if (state.memory.lit.length === SONG_ORDER.length) {
      state.lighting = false;
      state.memory.won = true;
      state.screen = 'win';
      state.fireworks = 6;
      return EVENT_PANE_LIT | EVENT_WIN;
    }
    return EVENT_PANE_LIT;
  }
  state.memory.strikes += 1;
  if (state.memory.strikes >= 3) {
    state.lighting = false;
    state.memory.wickRuined = true;
    state.memory.oiled = false;
    state.memory.lit = [];
    state.memory.strikes = 0;
    startDialogue(state, 'wickRuined');
    return EVENT_WRONG_PANE | EVENT_WICK_RUINED;
  }
  startDialogue(state, 'wrongPane');
  return EVENT_WRONG_PANE;
}

/** Nia talks to Master Ila. Her greeting depends on what she remembers. */
export function talkToIla(state) {
  const node = state.memory.metIla ? 'returnVisit' : 'intro';
  startDialogue(state, node);
  return EVENT_TALK;
}

/** A spent match is replaced as soon as the scolding ends — no waiting. */
export function maybeFreshMatch(state) {
  if (state.inventory.match === 'spent' && state.memory.metIla) {
    state.inventory.match = 'held';
    state.selected = 'match';
    startDialogue(state, 'freshMatch');
    return true;
  }
  return false;
}

/** What the lantern's panes look like right now, for the renderer. */
export function paneStates(state) {
  return {
    gold: state.memory.lit.includes('gold'),
    red: state.memory.lit.includes('red'),
    blue: state.memory.lit.includes('blue'),
  };
}
