// Mouse and keyboard, translated into stage coordinates: where the pointer is,
// what it hovers, what was clicked. The game is played with mouse and keyboard
// only — click to walk, click to use, click a choice to answer.
import { HOTSPOTS, ILA, INVENTORY, PANES, STAGE } from './config.js';

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

/** What the pointer is over right now: a hotspot, Ila, a pane, an inventory slot. */
export function hitTest(state, x, y) {
  if (state.lighting) {
    for (const colour of Object.keys(PANES)) {
      if (inside(PANES[colour], x, y)) return { kind: 'pane', id: colour, label: `${colour} pane` };
    }
  }
  for (const hotspot of Object.values(HOTSPOTS)) {
    if (inside(hotspot.rect, x, y)) return { kind: 'hotspot', id: hotspot.id, label: hotspot.label };
  }
  if (inside(ILA.rect, x, y)) return { kind: 'ila', id: 'ila', label: ILA.label };
  for (const slot of INVENTORY.slots) {
    if (inside({ x: slot.x, y: slot.y, width: slot.size, height: slot.size }, x, y)) {
      return { kind: 'slot', id: slot.id, label: slot.label };
    }
  }
  return null;
}

/** The cursor the pointer should show: what answers back, at a glance. */
export function cursorFor(state, hit) {
  if (state.dialogue) return 'pointer';
  if (!hit) return 'default';
  return 'pointer';
}

export function createInput(canvas, onEvent) {
  // Convert a pointer event into stage coordinates (the canvas is scaled to fit).
  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
      y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    onEvent({ type: 'move', ...toStage(event) });
  });
  canvas.addEventListener('pointerdown', (event) => {
    onEvent({ type: 'click', ...toStage(event) });
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') onEvent({ type: 'escape' });
    if (event.key === ' ' || event.key === 'Enter') onEvent({ type: 'confirm' });
    if (event.key === 'm' || event.key === 'M') onEvent({ type: 'mute' });
    if (event.key === '1') onEvent({ type: 'select', id: 'oilCan' });
    if (event.key === '2') onEvent({ type: 'select', id: 'match' });
  });
}
