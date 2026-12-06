// Master Ila's dialogue: a small graph the runner walks, one node at a time.
// Every line Ila says reads what she remembers about Nia (her flags in
// state.memory), so she never repeats her first greeting and she teases Nia
// for exactly the mistakes Nia already made. Costs sit on the choice, never on
// a node Nia can revisit.
import { SONG_ORDER } from './config.js';

// A node yields a line, a choice set, or an end. `if` gates a choice on the
// state; `set` writes memory when the choice is picked.
const NODES = {
  intro: {
    speaker: 'Master Ila',
    text: 'So. The festival lantern is dark, the market holds its breath, and my apprentice stands about like a spare wick. You came to mend lanterns, child — start with that one.',
    choices: [
      { text: 'What happened to the lantern?', to: 'whatHappened' },
      { text: 'How do I light it?', to: 'howTo' },
      { text: 'I will relight it.', to: 'promise', set: { metIla: true } },
    ],
  },
  whatHappened: {
    speaker: 'Master Ila',
    text: 'A gust took the flame an hour ago, and the wick has sat dry and cold since. Oil first, then fire — and mind the bird. Pip sings the order the panes like to be lit in. A lantern remembers how it was woken.',
    choices: [
      { text: 'The bird sings the order?', to: 'birdHint' },
      { text: 'I will relight it.', to: 'promise', set: { metIla: true } },
    ],
  },
  birdHint: {
    speaker: 'Master Ila',
    text: 'Pip has sung the same three notes every festival for twenty years. Listen before you strike a match, or you will light them wrong and char the wick. Three wrong lights and the wick is ruined — then we oil it all over again.',
    choices: [{ text: 'I will listen first.', to: 'promise', set: { metIla: true } }],
  },
  howTo: {
    speaker: 'Master Ila',
    text: 'Fill your can at the oil barrel. Oil the great lantern. Then light its three panes in the order Pip sings — gold, red, blue, if your ears work. Strike the match on a dry wick and you will only burn the match.',
    choices: [
      { text: 'I will listen to Pip first.', to: 'promise', set: { metIla: true } },
      { text: 'Got it. Oil, then fire, in the bird\u2019s order.', to: 'promise', set: { metIla: true } },
    ],
  },
  promise: {
    speaker: 'Master Ila',
    text: 'Good. Oil, song, fire — in that order, and the market glows again before moonrise.',
    next: 'end',
  },
  // Ila after the first talk: one line that names what Nia has and has not done.
  returnVisit: {
    speaker: 'Master Ila',
    text: (state) => {
      if (state.memory.wickRuined) {
        return 'The wick is charred black, child. Fill your can again, oil it fresh, and this time listen to Pip before you strike. Gold, red, blue.';
      }
      if (state.memory.oiled) {
        return state.memory.heardSong
          ? 'It is oiled and waiting. Light the panes in the order Pip sang — gold, then red, then blue — and do not rush the flame.'
          : 'It is oiled, but you have not listened to Pip yet. A lantern lit in the wrong order only sulks. Go and hear the song.';
      }
      if (state.memory.triedMatchDry) {
        return 'You struck a match on a dry wick and burned nothing but the match. Oil first, child. The barrel is right there, and it does not bite.';
      }
      if (state.memory.heardSong) {
        return 'You heard the song, good. Now fill your can at the barrel and oil the great lantern.';
      }
      return 'The lantern still waits, child. Oil from the barrel, the song from Pip, and fire last of all.';
    },
    next: 'end',
  },
  // Short barks: lines the game shows without opening the choice menu.
  matchDry: {
    speaker: 'Master Ila',
    text: 'A dry wick eats a match and gives no flame. Oil first — I will not watch you burn my matches for nothing.',
    next: 'end',
  },
  wrongPane: {
    speaker: 'Master Ila',
    text: (state) => {
      const left = 3 - state.memory.strikes;
      return left > 1
        ? `Wrong pane — the flame sputters and dies. Pip sang gold, then red, then blue. ${left} wrong lights left before the wick chars.`
        : 'Wrong pane again. One more and the wick is ruined — listen to Pip, child, and light them in the order he sang.';
    },
    next: 'end',
  },
  wickRuined: {
    speaker: 'Master Ila',
    text: 'There. The wick is charred through. Fill your can again and oil it fresh — and this time, listen before you strike.',
    next: 'end',
  },
  freshMatch: {
    speaker: 'Master Ila',
    text: 'Take another match, and take the lesson with it: oil first, song second, fire last. A mender who rushes mends twice.',
    next: 'end',
  },
};

export function startDialogue(state, nodeId) {
  state.dialogue = { node: nodeId };
  advanceDialogue(state);
}

/** Show the current node's line, or close the dialogue at an end node. */
export function advanceDialogue(state) {
  const node = NODES[state.dialogue.node];
  if (!node || nodeIdIsEnd(state.dialogue.node)) {
    state.dialogue = null;
    return;
  }
  const text = typeof node.text === 'function' ? node.text(state) : node.text;
  state.dialogue = {
    node: state.dialogue.node,
    speaker: node.speaker,
    text,
    choices: (node.choices ?? []).filter((choice) => !choice.if || choice.if(state)),
    next: node.next ?? null,
  };
}

function nodeIdIsEnd(nodeId) {
  return nodeId === 'end';
}

/** Pick a choice: pay its cost, then move to the node it names. */
export function chooseDialogue(state, index) {
  const choice = state.dialogue?.choices?.[index];
  if (!choice) return;
  if (choice.set) Object.assign(state.memory, choice.set);
  state.dialogue = { node: choice.to };
  advanceDialogue(state);
}

/** Step past a line with no choices (a bark, or the end of a branch). */
export function continueDialogue(state) {
  if (!state.dialogue) return;
  if (state.dialogue.choices.length > 0) return; // choices wait for a click
  const next = state.dialogue.next;
  if (!next) {
    state.dialogue = null;
    return;
  }
  state.dialogue = { node: next };
  advanceDialogue(state);
}

/** The line Ila opens with when Nia talks to her: first meeting or return. */
export function ilaGreeting(state) {
  return state.memory.metIla ? 'returnVisit' : 'intro';
}

/** The bird's song, as three notes Nia must remember: gold, red, blue. */
export function songLine() {
  return `Pip puffs his chest and sings, clear as a bell: ${SONG_ORDER.join(', ')} — gold first, then red, then blue.`;
}
