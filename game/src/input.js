// Pointer and keyboard input. Hover names the verb the cursor carries ("Talk",
// "Read", "Open", "Use", "Wind") so the cursor says what answers back before
// the player clicks; a click on a hotspot walks the keeper there first, a click
// on an inventory slot picks that item up to use on a hotspot.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas, toLogical) {
  let mouse = { x: -1, y: -1, inside: false };
  let clicked = null;
  let actions = 0;

  function logical(event) {
    const rect = canvas.getBoundingClientRect();
    return toLogical(event.clientX - rect.left, event.clientY - rect.top);
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = logical(event);
    mouse = { x: p.x, y: p.y, inside: true };
  });
  canvas.addEventListener('pointerleave', () => {
    mouse = { x: -1, y: -1, inside: false };
  });
  canvas.addEventListener('pointerdown', (event) => {
    clicked = logical(event);
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });

  return {
    /** The mouse position in logical coordinates, or off-canvas. */
    mouse() {
      return mouse;
    },
    /** The last click in logical coordinates since the last call, or null. */
    takeClick() {
      const taken = clicked;
      clicked = null;
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
