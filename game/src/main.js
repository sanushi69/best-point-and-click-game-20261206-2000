// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// three screens: title, play, and win. Click to walk; click a glowing ring to
// use it; click Master Ila to talk; click an inventory object to carry it in hand.
//
// ?seed=N fixes the fireflies and embers. ?shot=title|play|puzzle|win (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { HOTSPOTS, ILA, INVENTORY, STAGE, WALK } from './config.js';
import { createRandom } from './random.js';
import { createGameState, resetGameState } from './state.js';
import { chooseDialogue, continueDialogue } from './dialogue.js';
import {
  EVENT_MATCH_SPENT, EVENT_OILED, EVENT_OIL_FILLED, EVENT_PANE_LIT, EVENT_SONG,
  EVENT_WIN, EVENT_WRONG_PANE, lightPane, maybeFreshMatch, talkToIla, useHotspot,
} from './puzzles.js';
import { createInput, cursorFor, hitTest } from './input.js';
import { createParticles, stepParticles } from './particles.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import {
  playChime, playClick, playPour, playSong, playSputter, playStep, playWin,
  toggleMute, unlockAudio,
} from './audio.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const state = createGameState();
const particles = createParticles(seed);
const random = createRandom(seed);
let time = 0;
let stepSoundTimer = 0;

// A handle for play-testing and screenshots; the game never reads it.
window.__lantern = { state, particles };

function resize() {
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.width = STAGE.width;
  canvas.height = STAGE.height;
  canvas.style.width = `${Math.floor(STAGE.width * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE.height * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

function announce(message) {
  status.textContent = message;
}

/** Walk Nia to a point, then do `action` when she arrives. */
function walkTo(x, action) {
  const target = Math.max(WALK.minX, Math.min(WALK.maxX, x));
  state.nia.walkTarget = target;
  state.nia.facing = target >= state.nia.x ? 1 : -1;
  state.pendingAction = action ?? null;
}

function arrive() {
  state.nia.walking = false;
  state.nia.walkTarget = null;
  const action = state.pendingAction;
  state.pendingAction = null;
  if (action) action();
}

function reactToEvents(events) {
  if (events & EVENT_OIL_FILLED) playPour();
  if (events & EVENT_OILED) playPour();
  if (events & EVENT_SONG) playSong();
  if (events & EVENT_PANE_LIT) playChime();
  if (events & EVENT_WRONG_PANE) playSputter();
  if (events & EVENT_MATCH_SPENT) playSputter();
  if (events & EVENT_WIN) playWin();
}

/** One fixed step of the game: walk, timers, particles, the bird's song. */
function step(dt) {
  time += dt;
  if (state.screen === 'play') state.elapsed += dt;

  const nia = state.nia;
  if (nia.walkTarget !== null) {
    const distance = nia.walkTarget - nia.x;
    const stride = WALK.speed * dt;
    nia.walking = true;
    nia.bob += dt;
    stepSoundTimer += dt;
    if (stepSoundTimer > 0.28) {
      stepSoundTimer = 0;
      playStep();
    }
    if (Math.abs(distance) <= stride) {
      nia.x = nia.walkTarget;
      arrive();
    } else {
      nia.x += Math.sign(distance) * stride;
      nia.facing = Math.sign(distance);
    }
  } else {
    nia.walking = false;
  }

  if (state.narrationTimer > 0) state.narrationTimer -= dt;
  if (state.songPlaying >= 0) {
    state.songPlaying += dt;
    if (state.songPlaying > 1.1) state.songPlaying = -1;
  }
  const lit = state.memory.lit.length > 0;
  const celebrating = state.screen === 'win' && state.fireworks > 0;
  if (celebrating) state.fireworks -= dt;
  stepParticles(particles, dt, lit, celebrating, random);
}

function handleClick(x, y) {
  unlockAudio();
  if (state.screen === 'title') {
    state.screen = 'play';
    announce('Playing. Relight the festival lantern: oil, song, fire — in that order.');
    playClick();
    return;
  }
  if (state.screen === 'win') {
    resetGameState(state);
    announce('Playing. Relight the festival lantern: oil, song, fire — in that order.');
    playClick();
    return;
  }
  // A dialogue open takes the click: a choice, or continue.
  if (state.dialogue) {
    const choiceIndex = state.dialogue.choices.findIndex(
      (choice) => choice._rect
        && x >= choice._rect.x && x < choice._rect.x + choice._rect.width
        && y >= choice._rect.y && y < choice._rect.y + choice._rect.height,
    );
    if (choiceIndex >= 0) {
      chooseDialogue(state, choiceIndex);
      playClick();
      // A spent match is replaced the next time she talks to Ila.
      if (state.dialogue === null) maybeFreshMatch(state);
      return;
    }
    continueDialogue(state);
    playClick();
    if (state.dialogue === null) maybeFreshMatch(state);
    return;
  }

  const hit = hitTest(state, x, y);
  if (!hit) {
    // Open ground: just walk there. Walking answers at once.
    if (y > 500 && y < 660) walkTo(x);
    return;
  }
  if (hit.kind === 'slot') {
    state.selected = state.selected === hit.id ? null : hit.id;
    playClick();
    return;
  }
  if (hit.kind === 'pane') {
    const events = lightPane(state, hit.id);
    reactToEvents(events);
    return;
  }
  if (hit.kind === 'ila') {
    walkTo(ILA.stand.x, () => {
      const events = talkToIla(state);
      reactToEvents(events);
    });
    return;
  }
  // A hotspot: walk to its stand point, then use the item in hand on it.
  const hotspot = HOTSPOTS[hit.id];
  walkTo(hotspot.stand.x, () => {
    const events = useHotspot(state, hit.id);
    reactToEvents(events);
  });
}

function handleMove(x, y) {
  if (state.screen !== 'play' || state.dialogue) {
    state.hover = null;
    state.tooltip = null;
    canvas.style.cursor = 'default';
    return;
  }
  const hit = hitTest(state, x, y);
  state.hover = hit ? (hit.kind === 'pane' ? `pane:${hit.id}` : hit.id) : null;
  canvas.style.cursor = cursorFor(state, hit);
  if (hit && (hit.kind === 'hotspot' || hit.kind === 'ila')) {
    state.tooltip = state.selected
      ? `Use ${state.selected === 'oilCan' ? 'Oil Can' : 'Match'} on ${hit.label}`
      : hit.label;
    state.tooltipX = x;
    state.tooltipY = y;
  } else {
    state.tooltip = null;
  }
}

function runShot(name) {
  stageShot(name, state, particles, random);
  let painted = 0;
  function paint() {
    drawGame(ctx, state, particles, random, 4.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (event) => {
    if (event.type === 'click') handleClick(event.x, event.y);
    if (event.type === 'move') handleMove(event.x, event.y);
    if (event.type === 'escape') {
      if (state.lighting) {
        state.lighting = false;
        state.selected = null;
      } else if (state.dialogue) {
        state.dialogue = null;
      }
    }
    if (event.type === 'confirm' && state.dialogue) continueDialogue(state);
    if (event.type === 'mute') toggleMute();
    if (event.type === 'select') {
      state.selected = state.selected === event.id ? null : event.id;
    }
  });

  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    drawGame(ctx, state, particles, random, time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
