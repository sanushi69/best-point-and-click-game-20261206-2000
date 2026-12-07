// The dialogue graph: nodes hold lines, choices branch, conditions gate options
// and a flag store remembers what the player did — Pip the gull remembers whether
// you shared your bread, and his later lines change for it. A small data-driven
// runner walks the graph; the lines themselves live here as data, not code.

export const DIALOGUE = {
  start: 'pip_first',
  nodes: {
    pip_first: {
      speaker: 'Pip the gull',
      text: 'Caw! Cold night, keeper. A crumb for a cold gull?',
      choices: [
        { text: 'Share your bread', to: 'pip_fed', set: { pipFed: true }, grant: 'brass-key', take: 'bread' },
        { text: 'Not now — the lamp comes first', to: 'pip_refused' },
      ],
    },
    pip_fed: {
      speaker: 'Pip the gull',
      text: 'Pip snatches the bread, then dives to the ledge and drops a brass key at your feet. “Key! Key! You were kind, keeper. Pip remembers.”',
      next: 'end',
    },
    pip_refused: {
      speaker: 'Pip the gull',
      text: 'Pip ruffles his wet feathers. “No crumb, no key. Pip remembers that too.”',
      next: 'end',
    },
    pip_kind: {
      speaker: 'Pip the gull',
      text: 'Pip puffs his chest. “Pip remembers your kindness, keeper. The lamp will burn bright tonight.”',
      next: 'end',
    },
    pip_hungry: {
      speaker: 'Pip the gull',
      text: 'Caw! Cold night, keeper. A crumb for a cold gull?',
      choices: [
        { text: 'Share your bread', to: 'pip_fed', set: { pipFed: true }, grant: 'brass-key', take: 'bread' },
        { text: 'Not now — the lamp comes first', to: 'pip_refused' },
      ],
    },
    logbook: {
      speaker: 'The logbook',
      text: 'In your own hand: “The lamp wakes only when the wick is dry and the clockwork sings. Oil first, then flame — then wind the crank and let her speak.”',
      next: 'end',
    },
    end: { end: true },
  },
};

/** Pick Pip's opening node from what he remembers. */
export function pipNode(flags) {
  if (flags.pipFed) return 'pip_kind';
  if (flags.pipRefused) return 'pip_hungry';
  return 'pip_first';
}

/**
 * A tiny runner over the graph. It holds the current node and the flag store the
 * dialogue reads and writes, so cutscenes, tests and the game see the same state.
 * Costs and grants sit on the choice (the transition), never on a node the
 * player can revisit, so sharing the bread pays once.
 */
export function createDialogueRunner(graph, flags, onGrant, onTake) {
  let current = null;

  function goto(id) {
    const node = graph.nodes[id];
    if (!node || node.end) {
      current = null;
      return null;
    }
    current = { id, ...node };
    return current;
  }

  return {
    start(id) {
      return goto(id);
    },
    /** The node currently shown, or null when the conversation is over. */
    current() {
      return current;
    },
    /** Advance a node that has a `next` and no choices. */
    advance() {
      if (!current) return null;
      if (current.choices) return current;
      return goto(current.next ?? 'end');
    },
    /** Pick a choice: apply its flag writes and grant, then move on. */
    choose(index) {
      if (!current || !current.choices) return null;
      const choice = current.choices[index];
      if (!choice) return current;
      if (choice.set) Object.assign(flags, choice.set);
      if (choice.grant && onGrant) onGrant(choice.grant);
      if (choice.take && onTake) onTake(choice.take);
      return goto(choice.to ?? 'end');
    },
  };
}
