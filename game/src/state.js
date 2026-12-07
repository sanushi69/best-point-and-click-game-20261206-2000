// The game state and its rules: flags, inventory, the storm timer, and what
// happens when the keeper uses something on something. The puzzle is solved from
// the story — the logbook's order (oil, then flame, then wind) — not by trying
// every item on every hotspot: a wrong pairing answers with a story reason.

import { FIELD, HOTSPOTS, KEEPER, STORM_SECONDS } from './config.js';
import { DIALOGUE, createDialogueRunner } from './dialogue.js';
import { stepWalk } from './walk.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

export const ITEMS = {
  bread: { id: 'bread', name: 'Bread', blurb: 'A heel of brown bread.' },
  'brass-key': { id: 'brass-key', name: 'Brass key', blurb: 'Salt-stained, warm from Pip’s beak.' },
  'oil-can': { id: 'oil-can', name: 'Oil can', blurb: 'Full and heavy with lamp oil.' },
  taper: { id: 'taper', name: 'Lit taper', blurb: 'A small, brave flame.' },
};

/** A wrong pairing answers with a reason from the story, never a bare "no". */
const WRONG_USE = {
  'bread|lamp': 'The lamp eats oil, not bread.',
  'bread|pantry': 'The pantry does not eat.',
  'bread|stove': 'The stove burns coal, not bread.',
  'bread|crank': 'The crank wants oil and a turning hand, not crumbs.',
  'bread|window': 'The storm does not want your bread either.',
  'brass-key|lamp': 'The lamp has no keyhole — only a reservoir and a wick.',
  'brass-key|stove': 'Nothing here to unlock.',
  'brass-key|crank': 'The crank turns by hand, once the lamp burns.',
  'brass-key|window': 'The window is already open to the storm.',
  'brass-key|logbook': 'The logbook is yours already — no lock on it.',
  'oil-can|stove': 'The stove needs no oil — it burns coal.',
  'oil-can|pantry': 'The oil belongs in the lamp, not back on the shelf.',
  'oil-can|crank': 'Oil on the crank? The clockwork is sealed — it wants a turning hand.',
  'oil-can|window': 'Oil on the glass would only blind you to the sea.',
  'oil-can|pip': 'Pip dodges. “Oil is not crumbs, keeper!”',
  'taper|pantry': 'The pantry is wood and darkness; a flame will not open it.',
  'taper|stove': 'The taper is already lit.',
  'taper|crank': 'The crank is stiff with salt, not with darkness.',
  'taper|window': 'The glass is already lit by lightning.',
  'taper|pip': 'Pip backs away from the flame, offended.',
  'taper|logbook': 'Careful — the logbook is the only copy of your own hand.',
};

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    /** Seconds left before the Merryweather reaches the rocks. */
    stormLeft: STORM_SECONDS,
    keeper: { x: KEEPER.startX, walkTo: null, facing: 1, bob: 0 },
    flags: { pipFed: false, pipRefused: false, pantryOpen: false, lampOiled: false, taperLit: false, lampLit: false, crankWound: false },
    inventory: ['bread'],
    /** The inventory item the player is holding to use on a hotspot, or null. */
    selected: null,
    dialogue: null,
    /** One pending interaction, run when the keeper arrives. */
    pending: null,
    /** A one-line narration shown under the scene. */
    narration: '',
    narrationUntil: 0,
    moves: 0,
    wonSecondsLeft: 0,
    /** The ship's progress toward the rocks, 0 (far) to 1 (wrecked). */
    ship: 0,
    rain: [],
    lightning: 0,
  };
  for (let i = 0; i < 90; i += 1) {
    state.rain.push({ x: random() * FIELD.width, y: random() * FIELD.height, speed: 520 + random() * 260, len: 14 + random() * 18 });
  }

  const dialogue = createDialogueRunner(DIALOGUE, state.flags, (itemId) => {
    if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  }, (itemId) => {
    state.inventory = state.inventory.filter((id) => id !== itemId);
    if (state.selected === itemId) state.selected = null;
  });

  function say(text, seconds = 4) {
    state.narration = text;
    state.narrationUntil = state.time + seconds;
  }

  function openDialogue(node) {
    state.dialogue = node;
    return node;
  }

  function closeDialogue() {
    state.dialogue = null;
  }

  /** Advance a line-only node; closes the dialogue when the graph ends. */
  function advanceDialogue() {
    const next = dialogue.advance();
    if (!next) closeDialogue();
    else state.dialogue = next;
    return next;
  }

  /** Pick a dialogue choice; closes the dialogue when the graph ends. */
  function chooseDialogue(index) {
    const next = dialogue.choose(index);
    if (!next) closeDialogue();
    else state.dialogue = next;
    return next;
  }

  /** The keeper walks to the hotspot, then `fn` runs on arrival. */
  function walkThen(hotspot, fn) {
    state.keeper.walkTo = hotspot.walkX;
    state.pending = fn;
  }

  function grant(itemId) {
    if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  }

  function take(itemId) {
    state.inventory = state.inventory.filter((id) => id !== itemId);
    if (state.selected === itemId) state.selected = null;
  }

  function interact(hotspot) {
    state.moves += 1;
    const flags = state.flags;
    switch (hotspot.id) {
      case 'pip': {
        if (flags.pipFed) openDialogue(dialogue.start('pip_kind'));
        else if (flags.pipRefused) openDialogue(dialogue.start('pip_hungry'));
        else openDialogue(dialogue.start('pip_first'));
        return;
      }
      case 'logbook':
        openDialogue(dialogue.start('logbook'));
        return;
      case 'window': {
        const left = Math.max(0, Math.ceil(state.stormLeft));
        const mm = Math.floor(left / 60);
        const ss = String(left % 60).padStart(2, '0');
        say(`Through the glass: the Merryweather, running before the storm, straight for the rocks. ${mm}:${ss} before she finds them.`, 5);
        return;
      }
      case 'stove': {
        if (flags.taperLit) say('The stove burns low and steady.');
        else {
          flags.taperLit = true;
          grant('taper');
          say('You light a taper from the stove’s coals. The flame is small and brave.');
        }
        return;
      }
      case 'pantry': {
        if (flags.pantryOpen) {
          if (state.inventory.includes('oil-can')) say('The pantry is open. The shelves hold only salt and old rope now.');
          else {
            grant('oil-can');
            say('The pantry swings open. The oil can is full and heavy.');
          }
          return;
        }
        if (state.inventory.includes('brass-key')) {
          flags.pantryOpen = true;
          say('The brass key turns. The pantry swings open — and there is the oil can.');
        } else {
          say('Locked. The pantry key went over the ledge with the last gale. Something white is nesting out there…');
        }
        return;
      }
      case 'lamp': {
        if (flags.lampLit) {
          say('The great lamp burns. Now wind the crank and let her speak.');
          return;
        }
        if (!flags.lampOiled) say('The great lamp is dark. The reservoir is dry and the wick is soaked through.');
        else if (!flags.taperLit) say('The lamp is oiled. Now it needs a flame — the stove keeps one.');
        else say('The lamp is oiled and your taper burns. Use the taper on the lamp.');
        return;
      }
      case 'crank': {
        if (flags.crankWound) return;
        if (!flags.lampLit) say('The crank is stiff with salt. It will turn once the lamp burns.');
        else {
          flags.crankWound = true;
          state.wonSecondsLeft = Math.max(0, Math.ceil(state.stormLeft));
          state.screen = SCREEN_WIN;
          say('');
        }
        return;
      }
      default:
        return;
    }
  }

  /** Use the selected inventory item on a hotspot. */
  function useOn(itemId, hotspot) {
    state.moves += 1;
    const flags = state.flags;
    const key = `${itemId}|${hotspot.id}`;
    if (itemId === 'bread' && hotspot.id === 'pip') {
      openDialogue(dialogue.start('pip_first'));
      return;
    }
    if (itemId === 'brass-key' && hotspot.id === 'pantry') {
      interact(hotspot);
      return;
    }
    if (itemId === 'oil-can' && hotspot.id === 'lamp') {
      if (flags.lampLit) say('The lamp already burns.');
      else if (flags.lampOiled) say('The lamp is oiled already.');
      else {
        flags.lampOiled = true;
        take('oil-can');
        say('You fill the reservoir. The wick drinks the oil — now it needs a flame.');
      }
      return;
    }
    if (itemId === 'taper' && hotspot.id === 'lamp') {
      if (flags.lampLit) say('The lamp already burns.');
      else if (!flags.lampOiled) say('The lamp is dry — it needs oil first. The logbook says so.');
      else {
        flags.lampLit = true;
        take('taper');
        say('The taper catches — the lamp flares alive! Now wind the crank.');
      }
      return;
    }
    say(WRONG_USE[key] ?? 'That won’t help here.');
  }

  function clickHotspot(hotspot) {
    if (state.dialogue) return;
    if (state.selected) {
      const itemId = state.selected;
      state.selected = null;
      walkThen(hotspot, () => useOn(itemId, hotspot));
      return;
    }
    walkThen(hotspot, () => interact(hotspot));
  }

  function clickInventory(index) {
    if (state.dialogue) return;
    const itemId = state.inventory[index];
    if (!itemId) return;
    state.selected = state.selected === itemId ? null : itemId;
  }

  function step(dt) {
    state.time += dt;
    if (state.screen !== SCREEN_PLAY) return;
    if (state.dialogue) return;
    state.stormLeft -= dt;
    state.ship = Math.min(1, 1 - state.stormLeft / STORM_SECONDS);
    if (state.stormLeft <= 0) {
      state.stormLeft = 0;
      state.screen = SCREEN_LOSE;
      return;
    }
    // Lightning: a rare, seeded flash so the storm breathes.
    if (state.lightning > 0) state.lightning = Math.max(0, state.lightning - dt * 3);
    else if (random() < dt * 0.05) state.lightning = 1;
    for (const drop of state.rain) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.22 * dt;
      if (drop.y > FIELD.height) {
        drop.y = -20;
        drop.x = random() * (FIELD.width + 100);
      }
    }
    // The keeper walks; on arrival the pending interaction runs at once.
    if (stepWalk(state.keeper, dt)) {
      const pending = state.pending;
      state.pending = null;
      if (pending) pending();
    }
    if (state.narration && state.time > state.narrationUntil) state.narration = '';
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.time = 0;
    state.stormLeft = STORM_SECONDS;
    state.keeper.x = KEEPER.startX;
    state.keeper.walkTo = null;
    state.keeper.bob = 0;
    Object.assign(state.flags, { pipFed: false, pipRefused: false, pantryOpen: false, lampOiled: false, taperLit: false, lampLit: false, crankWound: false });
    state.inventory = ['bread'];
    state.selected = null;
    state.dialogue = null;
    state.pending = null;
    state.narration = '';
    state.moves = 0;
    state.wonSecondsLeft = 0;
    state.ship = 0;
  }

  return {
    state,
    dialogue,
    say,
    openDialogue,
    closeDialogue,
    advanceDialogue,
    chooseDialogue,
    clickHotspot,
    clickInventory,
    step,
    reset,
    hotspotAt(x, y) {
      for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
        const h = HOTSPOTS[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
      }
      return null;
    },
  };
}
