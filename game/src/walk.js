// The keeper's walk: one eased step toward a floor spot, with a small bob so the
// walk reads, and an arrival that runs the waiting interaction at once. Walking
// and using answer together — the click walks the keeper there, then the thing
// happens; nothing waits on a timer after arrival.

import { KEEPER } from './config.js';

/** Advance the keeper one fixed step. Returns true when he arrived this step. */
export function stepWalk(keeper, dt) {
  if (keeper.walkTo === null) return false;
  const dx = keeper.walkTo - keeper.x;
  const stepX = KEEPER.walkSpeed * dt;
  keeper.facing = dx >= 0 ? 1 : -1;
  keeper.bob += dt * 14;
  if (Math.abs(dx) <= stepX) {
    keeper.x = keeper.walkTo;
    keeper.walkTo = null;
    keeper.bob = 0;
    return true;
  }
  keeper.x += Math.sign(dx) * stepX;
  return false;
}

/** The keeper's current walk-cycle offset (0 when standing still). */
export function walkBob(keeper) {
  if (keeper.walkTo === null) return 0;
  return Math.abs(Math.sin(keeper.bob)) * 3;
}
