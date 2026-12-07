// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between four screens: title, play, win
// and lose. Clicking a hotspot walks the keeper there first and the interaction
// runs on arrival; clicking an inventory slot picks the item up to use.
//
// ?seed=N fixes the rain and the gull. ?shot=cover|pantry|light|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP, STRIP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { createRenderer } from './render.js';
import { dialogueChoiceRects } from './art.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, { hover: null, mouse: { x: -1, y: -1, inside: false }, best: readBest() });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (x, y) => renderer.toLogical(x, y));
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  /** Hover state at a point: hotspot, inventory slot or dialogue choice. */
  function computeHover(at) {
    const { state } = world;
    const point = at ?? input.mouse();
    if (!point.inside && !at) return { hotspot: null, slot: null, choice: null };
    if (state.screen !== SCREEN_PLAY) return { hotspot: null, slot: null, choice: null };
    const mouse = point;
    if (state.dialogue && state.dialogue.choices) {
      const rects = dialogueChoiceRects(state.dialogue.choices.length);
      for (let i = 0; i < rects.length; i += 1) {
        const r = rects[i];
        if (mouse.x >= r.x && mouse.x <= r.x + r.w && mouse.y >= r.y && mouse.y <= r.y + r.h) {
          return { hotspot: null, slot: null, choice: i };
        }
      }
      return { hotspot: null, slot: null, choice: null };
    }
    for (let i = 0; i < state.inventory.length; i += 1) {
      const x = STRIP.x + 110 + i * (STRIP.slot + STRIP.gap);
      if (mouse.x >= x && mouse.x <= x + STRIP.slot && mouse.y >= STRIP.y && mouse.y <= STRIP.y + STRIP.slot) {
        return { hotspot: null, slot: i, choice: null };
      }
    }
    return { hotspot: world.hotspotAt(mouse.x, mouse.y), slot: null, choice: null };
  }

  function handleClick(click) {
    const { state } = world;
    if (!click) return;
    audio.unlock();
    if (state.screen === SCREEN_TITLE) {
      audio.click();
      world.reset();
      world.state.screen = SCREEN_PLAY;
      announce('Playing. The Merryweather has four minutes before the rocks.');
      return;
    }
    if (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
      audio.click();
      world.reset();
      world.state.screen = SCREEN_PLAY;
      announce('Playing again.');
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (state.dialogue) {
      const node = state.dialogue;
      if (node.choices) {
        // A keyboard confirm with no choice under the point takes the first.
        const hover = computeHover(click);
        const picked = hover.choice !== null ? hover.choice : 0;
        audio.talk();
        const next = world.chooseDialogue(picked);
        if (!next) announce('The gull watches you.');
      } else {
        audio.click();
        world.advanceDialogue();
      }
      return;
    }
    const hover = computeHover(click);
    if (hover.slot !== null && hover.slot !== undefined) {
      audio.pickUp();
      world.clickInventory(hover.slot);
      return;
    }
    if (hover.hotspot) {
      audio.click();
      world.clickHotspot(hover.hotspot);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    const { state } = world;
    // A keyboard confirm (Space/Enter) acts like a click in the middle of the
    // screen: it starts the game, continues dialogue, or restarts after the end.
    if (actions & ACTION_CONFIRM) handleClick({ x: 640, y: 360 });
    else handleClick(input.takeClick());
    while (accumulator >= STEP) {
      const before = state.screen;
      world.step(STEP);
      accumulator -= STEP;
      if (state.screen === SCREEN_WIN && before !== SCREEN_WIN) {
        audio.win();
        if (state.wonSecondsLeft > best) {
          best = state.wonSecondsLeft;
          saveBest(best);
        }
        announce(`The Merryweather is safe. ${state.wonSecondsLeft} seconds to spare.`);
      } else if (state.screen === SCREEN_LOSE && before !== SCREEN_LOSE) {
        audio.lose();
        announce('The light never came. The Merryweather found the rocks.');
      }
      if (state.screen !== SCREEN_PLAY) break;
    }
    renderer.draw(world, { hover: computeHover(), mouse: input.mouse(), best });
  }

  announce('The Last Light of Gull Rock. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
