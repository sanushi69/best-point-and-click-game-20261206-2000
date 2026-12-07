// Every painted thing in the lamp room, drawn with canvas paths alone — no
// image files, no network. The room has one clear focal point (the great lamp
// under the storm window) and every character reads by silhouette: the keeper's
// broad yellow oilskin and grey beard, Pip's white gull shape on the sill.

import { FIELD, FONT, HOTSPOTS, PALETTE, STRIP, UI_FONT } from './config.js';
import { ITEMS } from './state.js';
import { walkBob } from './walk.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}

/** Word-wrap `text` to `maxWidth`; returns the lines. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function paintWall(ctx) {
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Stone courses, slightly varied so the wall reads as painted, not flat.
  ctx.strokeStyle = PALETTE.stoneLine;
  ctx.lineWidth = 2;
  for (let y = 0; y < FIELD.height; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
    const offset = (y / 56) % 2 === 0 ? 90 : 0;
    for (let x = offset; x < FIELD.width; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 56);
      ctx.stroke();
    }
  }
  // Warm lamplight wash on the wall, centred on the lamp.
  const wash = ctx.createRadialGradient(640, 380, 40, 640, 380, 560);
  wash.addColorStop(0, 'rgba(255, 191, 61, 0.10)');
  wash.addColorStop(1, 'rgba(255, 191, 61, 0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function paintFloor(ctx) {
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FIELD.floorY, FIELD.width, FIELD.height - FIELD.floorY);
  ctx.strokeStyle = PALETTE.floorLine;
  ctx.lineWidth = 2;
  for (let x = 0; x < FIELD.width; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, FIELD.floorY);
    ctx.lineTo(x - 24, FIELD.height);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, FIELD.floorY);
  ctx.lineTo(FIELD.width, FIELD.floorY);
  ctx.stroke();
  // A worn rug under the lamp, to ground the focal point.
  ctx.fillStyle = '#5a2e2e';
  ellipse(ctx, 640, 626, 190, 26);
  ctx.fillStyle = '#6e3a3a';
  ellipse(ctx, 640, 626, 150, 18);
}

function paintWindow(ctx, state) {
  const x = 900;
  const y = 52;
  const w = 268;
  const h = 210;
  // Arched frame.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.arc(x + w / 2, y + 60, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = PALETTE.sky;
  ctx.fill();
  ctx.clip();
  // Storm sky, lightning wash, sea and the ship.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1220');
  sky.addColorStop(1, '#1d3247');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  if (state.lightning > 0) {
    ctx.fillStyle = `rgba(220, 230, 255, ${(state.lightning * 0.35).toFixed(2)})`;
    ctx.fillRect(x, y, w, h);
  }
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(x, y + 150, w, h - 150);
  ctx.fillStyle = PALETTE.seaDark;
  for (let i = 0; i < 4; i += 1) {
    const wy = y + 162 + i * 14;
    ctx.beginPath();
    for (let wx = x; wx <= x + w; wx += 12) {
      const yy = wy + Math.sin(wx * 0.05 + state.time * 2 + i * 2) * 3;
      if (wx === x) ctx.moveTo(wx, yy);
      else ctx.lineTo(wx, yy);
    }
    ctx.strokeStyle = 'rgba(157, 184, 204, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Rocks on the right; the ship runs left to right toward them.
  ctx.fillStyle = '#0a0f16';
  ctx.beginPath();
  ctx.moveTo(x + w - 70, y + h);
  ctx.lineTo(x + w - 44, y + 168);
  ctx.lineTo(x + w - 18, y + h);
  ctx.closePath();
  ctx.fill();
  const shipX = x + 16 + state.ship * (w - 110);
  const shipY = y + 168 - Math.sin(state.time * 2.2) * 2;
  ctx.fillStyle = '#05080c';
  ctx.beginPath();
  ctx.moveTo(shipX, shipY);
  ctx.lineTo(shipX + 52, shipY);
  ctx.lineTo(shipX + 44, shipY + 12);
  ctx.lineTo(shipX + 8, shipY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX + 24, shipY - 26, 3, 26);
  ctx.beginPath();
  ctx.moveTo(shipX + 27, shipY - 26);
  ctx.lineTo(shipX + 44, shipY - 8);
  ctx.lineTo(shipX + 27, shipY - 8);
  ctx.closePath();
  ctx.fill();
  // Rain outside the glass.
  ctx.strokeStyle = 'rgba(157, 184, 204, 0.5)';
  ctx.lineWidth = 1;
  for (const drop of state.rain) {
    if (drop.x < x || drop.x > x + w || drop.y < y || drop.y > y + h) continue;
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 4, drop.y + drop.len);
    ctx.stroke();
  }
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = PALETTE.stone;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.arc(x + w / 2, y + 60, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.stone;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 130);
  ctx.lineTo(x + w, y + 130);
  ctx.stroke();
  // Sill, where Pip perches.
  ctx.fillStyle = '#4a3a2a';
  ctx.fillRect(796, 296, 392, 14);
  ctx.fillStyle = '#5d4a35';
  ctx.fillRect(796, 296, 392, 5);
}

function paintGull(ctx, state) {
  const x = 854;
  const y = 272;
  const bob = Math.sin(state.time * 1.4) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Body: a white teardrop, head high, tail left.
  ctx.fillStyle = '#eef1f2';
  ellipse(ctx, 0, 0, 26, 16);
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.lineTo(-40, -14);
  ctx.lineTo(-38, 2);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 18, -16, 11, 10);
  // One eye only — the other is a grey patch, his silhouette's mark.
  ctx.fillStyle = '#7a8288';
  ellipse(ctx, 14, -18, 5, 4);
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(21, -17, 2, 0, TAU);
  ctx.fill();
  // Orange beak.
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(28, -18);
  ctx.lineTo(40, -14);
  ctx.lineTo(28, -11);
  ctx.closePath();
  ctx.fill();
  // Legs on the sill.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.lineTo(-6, 22);
  ctx.moveTo(6, 14);
  ctx.lineTo(6, 22);
  ctx.stroke();
  ctx.restore();
}

function paintLamp(ctx, state) {
  const cx = 640;
  const lit = state.flags.lampLit;
  // Beam first (behind the glass), sweeping out toward the window when lit.
  if (lit) {
    const sweep = Math.sin(state.time * 0.7) * 0.25;
    ctx.save();
    ctx.translate(cx, 330);
    ctx.rotate(-0.5 + sweep);
    const beam = ctx.createLinearGradient(0, 0, 460, 0);
    beam.addColorStop(0, 'rgba(255, 217, 122, 0.55)');
    beam.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(460, -90);
    ctx.lineTo(460, 90);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(cx, 330, 10, cx, 330, 260);
    glow.addColorStop(0, 'rgba(255, 191, 61, 0.35)');
    glow.addColorStop(1, 'rgba(255, 191, 61, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, 70, 520, 520);
  }
  // Pedestal and brass housing.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 46, 520, 92, 76);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 56, 512, 112, 12);
  ctx.fillRect(cx - 40, 300, 80, 14);
  ctx.fillStyle = '#3a2f1a';
  ctx.fillRect(cx - 30, 420, 60, 92);
  // Glass dome.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 62, 420);
  ctx.quadraticCurveTo(cx - 66, 300, cx, 292);
  ctx.quadraticCurveTo(cx + 66, 300, cx + 62, 420);
  ctx.closePath();
  ctx.fillStyle = lit ? PALETTE.lampGlass : '#5a6470';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
  if (lit) {
    // The flame inside: a teardrop that breathes.
    const flick = Math.sin(state.time * 9) * 3;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(cx, 392 - flick);
    ctx.quadraticCurveTo(cx + 16, 360, cx, 336 - flick);
    ctx.quadraticCurveTo(cx - 16, 360, cx, 392 - flick);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(cx, 392);
    ctx.quadraticCurveTo(cx + 9, 372, cx, 358);
    ctx.quadraticCurveTo(cx - 9, 372, cx, 392);
    ctx.closePath();
    ctx.fill();
  } else {
    // Dark wick, waiting.
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, 420);
    ctx.lineTo(cx, 392);
    ctx.stroke();
  }
  // Oil gauge on the pedestal: full when oiled, empty when dry.
  ctx.fillStyle = '#10151c';
  ctx.fillRect(cx - 30, 532, 60, 10);
  ctx.fillStyle = state.flags.lampOiled || lit ? PALETTE.lampGlow : '#333';
  ctx.fillRect(cx - 28, 534, state.flags.lampOiled || lit ? 56 : 6, 6);
}

function paintStove(ctx, state) {
  const x = 84;
  const y = 420;
  ctx.fillStyle = '#1c1f24';
  roundRect(ctx, x, y, 170, 176, 10);
  ctx.fill();
  ctx.strokeStyle = '#3a4048';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Firebox door, glowing when the taper is lit from it.
  ctx.fillStyle = state.flags.taperLit ? '#ff9d2e' : '#0c0e11';
  roundRect(ctx, x + 34, y + 66, 102, 66, 6);
  ctx.fill();
  if (state.flags.taperLit) {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.moveTo(x + 85, y + 78);
    ctx.quadraticCurveTo(x + 105, y + 100, x + 85, y + 122);
    ctx.quadraticCurveTo(x + 65, y + 100, x + 85, y + 78);
    ctx.closePath();
    ctx.fill();
  }
  // Chimney pipe and kettle.
  ctx.fillStyle = '#2c3138';
  ctx.fillRect(x + 66, y - 52, 38, 56);
  ctx.fillStyle = '#4a4f57';
  ellipse(ctx, x + 128, y - 6, 26, 16);
  ctx.fillRect(x + 118, y - 22, 8, 18);
  // A pot of stew, for the keeper's supper.
  ctx.fillStyle = '#33383f';
  ellipse(ctx, x + 40, y - 4, 22, 10);
}

function paintDesk(ctx) {
  // The logbook's desk, left of the lamp.
  ctx.fillStyle = '#4a3a2a';
  ctx.fillRect(288, 520, 150, 12);
  ctx.fillStyle = '#3a2d20';
  ctx.fillRect(300, 532, 12, 64);
  ctx.fillRect(414, 532, 12, 64);
  // Open logbook: two cream pages, ink lines.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(313, 520);
  ctx.lineTo(363, 508);
  ctx.lineTo(363, 522);
  ctx.lineTo(313, 534);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#dfd2b2';
  ctx.beginPath();
  ctx.moveTo(363, 508);
  ctx.lineTo(413, 520);
  ctx.lineTo(413, 534);
  ctx.lineTo(363, 522);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a4a30';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(320, 518 + i * 4);
    ctx.lineTo(356, 510 + i * 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(370, 512 + i * 4);
    ctx.lineTo(406, 520 + i * 4);
    ctx.stroke();
  }
  // Inkwell and quill.
  ctx.fillStyle = '#1c1f24';
  ctx.fillRect(424, 508, 12, 10);
  ctx.strokeStyle = '#eef1f2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(430, 508);
  ctx.quadraticCurveTo(446, 496, 452, 482);
  ctx.stroke();
}

function paintPantry(ctx, state) {
  const x = 1010;
  const y = 300;
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(x, y, 190, 296);
  ctx.strokeStyle = '#2a1f12';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, 190, 296);
  if (state.flags.pantryOpen) {
    // Open door: dark shelves, and the oil can gone once taken.
    ctx.fillStyle = '#120d08';
    ctx.fillRect(x + 10, y + 10, 170, 276);
    ctx.fillStyle = '#3a2d20';
    ctx.fillRect(x + 10, y + 96, 170, 8);
    ctx.fillRect(x + 10, y + 186, 170, 8);
    // The oil can sits on the shelf only while it is still there to take:
    // once it is in hand it leaves the shelf, and once the lamp is oiled the
    // can is empty and gone.
    if (!state.inventory.includes('oil-can') && !state.flags.lampOiled) {
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(x + 60, y + 120, 44, 56);
      ctx.beginPath();
      ctx.moveTo(x + 104, y + 130);
      ctx.lineTo(x + 128, y + 112);
      ctx.lineTo(x + 132, y + 122);
      ctx.lineTo(x + 108, y + 140);
      ctx.closePath();
      ctx.fill();
    }
    // The door itself, swung open to the left.
    ctx.fillStyle = '#5d4526';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 52, y + 18);
    ctx.lineTo(x - 52, y + 278);
    ctx.lineTo(x, y + 296);
    ctx.closePath();
    ctx.fill();
  } else {
    // Closed door: planks, handle, keyhole.
    ctx.strokeStyle = '#2a1f12';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 47, y);
      ctx.lineTo(x + i * 47, y + 296);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 158, y + 150, 10, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1f24';
    ctx.beginPath();
    ctx.arc(x + 158, y + 178, 4, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + 155, y + 178, 6, 10);
  }
}

function paintCrank(ctx, state) {
  const x = 784;
  const y = 440;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, TAU);
  ctx.fillStyle = PALETTE.brass;
  ctx.fill();
  const angle = state.flags.crankWound ? state.time * 2 : -0.6;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(angle) * 34, y + Math.sin(angle) * 34);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 34, y - 40, 68, 8);
  ctx.fillRect(x - 34, y + 32, 68, 8);
}

function paintKeeper(ctx, state) {
  const keeper = state.keeper;
  const bob = walkBob(keeper);
  const x = keeper.x;
  const feetY = FIELD.floorY;
  const dir = keeper.facing;
  ctx.save();
  ctx.translate(x, feetY - bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ellipse(ctx, 0, bob, 34, 7);
  // Oilskin coat: broad shoulders, flared hem — the silhouette.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(-26, -96);
  ctx.quadraticCurveTo(-30, -140, 0, -142);
  ctx.quadraticCurveTo(30, -140, 26, -96);
  ctx.lineTo(34, -8);
  ctx.lineTo(-34, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.coatDark;
  ctx.fillRect(-34, -20, 68, 8);
  // Belt and buttons.
  ctx.fillStyle = '#5a3a10';
  ctx.fillRect(-26, -78, 52, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-4, -78, 8, 8);
  // Head: skin, grey beard, sou'wester hat.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(0, -152, 16, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.beard;
  ctx.beginPath();
  ctx.moveTo(-14, -146);
  ctx.quadraticCurveTo(0, -118, 14, -146);
  ctx.quadraticCurveTo(8, -132, 0, -132);
  ctx.quadraticCurveTo(-8, -132, -14, -146);
  ctx.closePath();
  ctx.fill();
  // One eye, looking the way he walks.
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(dir * 6, -154, 2, 0, TAU);
  ctx.fill();
  // Sou'wester: round crown, wide brim.
  ctx.fillStyle = PALETTE.coatDark;
  ctx.beginPath();
  ctx.arc(0, -164, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 0, -164, 24, 5);
  // Arms: one swings with the walk, the other holds a small lantern.
  const swing = keeper.walkTo === null ? 0 : Math.sin(keeper.bob) * 6;
  ctx.strokeStyle = PALETTE.coat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, -120);
  ctx.lineTo(-28, -84 + swing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, -120);
  ctx.lineTo(30, -92);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(26, -96, 12, 16);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(28, -93, 8, 10);
  // Boots.
  ctx.fillStyle = '#1c1f24';
  ctx.fillRect(-24, -10, 18, 10);
  ctx.fillRect(6, -10, 18, 10);
  ctx.restore();
}

function paintHotspotRings(ctx, state, hover) {
  const pulse = 0.55 + Math.sin(state.time * 2.4) * 0.25;
  for (const h of HOTSPOTS) {
    const isHover = hover && hover.id === h.id;
    ctx.save();
    ctx.strokeStyle = isHover ? '#ffe9a8' : `rgba(201, 162, 39, ${pulse.toFixed(2)})`;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(h.cx, h.cy, 34, 22, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = isHover ? '#ffe9a8' : `rgba(255, 233, 168, ${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(h.cx, h.cy, 3, 0, TAU);
    ctx.fill();
    if (isHover) {
      ctx.font = `600 15px ${UI_FONT}`;
      const label = `${h.verb} — ${h.label}`;
      const w = ctx.measureText(label).width + 18;
      ctx.fillStyle = 'rgba(16, 21, 28, 0.9)';
      roundRect(ctx, h.cx - w / 2, h.cy - 52, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, h.cx, h.cy - 39);
    }
    ctx.restore();
  }
}

/** Draw one inventory item's icon inside a 64px slot. */
export function paintItemIcon(ctx, itemId, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (itemId === 'bread') {
    ctx.fillStyle = '#a06832';
    roundRect(ctx, 8, 22, 48, 26, 12);
    ctx.fill();
    ctx.strokeStyle = '#6e451e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, 26);
    ctx.lineTo(28, 44);
    ctx.moveTo(32, 26);
    ctx.lineTo(40, 44);
    ctx.stroke();
  } else if (itemId === 'brass-key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(20, 32, 11, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, 32);
    ctx.lineTo(56, 32);
    ctx.moveTo(48, 32);
    ctx.lineTo(48, 42);
    ctx.moveTo(56, 32);
    ctx.lineTo(56, 42);
    ctx.stroke();
  } else if (itemId === 'oil-can') {
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, 12, 26, 32, 28, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(44, 32);
    ctx.lineTo(58, 18);
    ctx.lineTo(60, 24);
    ctx.lineTo(46, 38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(28, 26, 8, Math.PI, 0);
    ctx.stroke();
  } else if (itemId === 'taper') {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(28, 26, 8, 28);
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(32, 26);
    ctx.quadraticCurveTo(40, 14, 32, 8);
    ctx.quadraticCurveTo(24, 14, 32, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(32, 24);
    ctx.quadraticCurveTo(37, 16, 32, 12);
    ctx.quadraticCurveTo(27, 16, 32, 24);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintInventory(ctx, state, hover) {
  ctx.fillStyle = 'rgba(10, 14, 20, 0.85)';
  ctx.fillRect(0, STRIP.y - 8, FIELD.width, 88);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, STRIP.y - 8);
  ctx.lineTo(FIELD.width, STRIP.y - 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 13px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('INVENTORY', STRIP.x, STRIP.y + 16);
  state.inventory.forEach((itemId, i) => {
    const x = STRIP.x + 110 + i * (STRIP.slot + STRIP.gap);
    const y = STRIP.y;
    const isSelected = state.selected === itemId;
    const isHover = hover && hover.slot === i;
    ctx.fillStyle = isSelected ? '#3a2f10' : '#1c232e';
    roundRect(ctx, x, y, STRIP.slot, STRIP.slot, 8);
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#ffe9a8' : isHover ? PALETTE.brass : '#39424f';
    ctx.lineWidth = isSelected ? 3 : 2;
    ctx.stroke();
    paintItemIcon(ctx, itemId, x, y, STRIP.slot);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 12px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[itemId].name, x + STRIP.slot / 2, y + STRIP.slot + 14);
  });
  if (state.selected) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${UI_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`Holding ${ITEMS[state.selected].name} — click a hotspot to use it, or its slot to put it back.`, FIELD.width - 24, STRIP.y + 16);
  }
}

function paintStormBar(ctx, state) {
  ctx.fillStyle = 'rgba(10, 14, 20, 0.75)';
  roundRect(ctx, 20, 14, 330, 46, 8);
  ctx.fill();
  const left = Math.max(0, Math.ceil(state.stormLeft));
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  ctx.fillStyle = state.stormLeft < 60 ? PALETTE.danger : PALETTE.text;
  ctx.font = `700 17px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`MERRYWEATHER  ${mm}:${ss}`, 34, 34);
  ctx.fillStyle = '#39424f';
  roundRect(ctx, 34, 42, 302, 8, 4);
  ctx.fill();
  ctx.fillStyle = state.stormLeft < 60 ? PALETTE.danger : PALETTE.lampGlow;
  roundRect(ctx, 34, 42, 302 * (1 - state.ship), 8, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${UI_FONT}`;
  ctx.fillText('to the rocks', 34, 66);
}

/** The dialogue box layout: the same numbers the input code uses for choices. */
export const DIALOGUE_BOX = { x: 240, y: 452, w: 800, h: 168 };

export function dialogueChoiceRects(count) {
  const rects = [];
  for (let i = 0; i < count; i += 1) {
    rects.push({ x: DIALOGUE_BOX.x + 24, y: DIALOGUE_BOX.y + 108 + i * 34, w: DIALOGUE_BOX.w - 48, h: 28 });
  }
  return rects;
}

function paintDialogue(ctx, state, hover) {
  const node = state.dialogue;
  if (!node) return;
  const box = DIALOGUE_BOX;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = `700 15px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(node.speaker.toUpperCase(), box.x + 24, box.y + 30);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${FONT}`;
  const lines = wrapText(ctx, node.text, box.w - 48);
  lines.forEach((line, i) => {
    ctx.fillText(line, box.x + 24, box.y + 58 + i * 24);
  });
  if (node.choices) {
    const rects = dialogueChoiceRects(node.choices.length);
    node.choices.forEach((choice, i) => {
      const r = rects[i];
      const isHover = hover && hover.choice === i;
      ctx.fillStyle = isHover ? '#3a2f10' : '#1c232e';
      roundRect(ctx, r.x, r.y, r.w, r.h, 6);
      ctx.fill();
      ctx.strokeStyle = isHover ? '#ffe9a8' : '#39424f';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.font = `15px ${UI_FONT}`;
      ctx.fillText(`›  ${choice.text}`, r.x + 12, r.y + 19);
    });
  } else {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${UI_FONT}`;
    ctx.fillText('Click anywhere to continue…', box.x + 24, box.y + box.h - 16);
  }
}

function paintNarration(ctx, state) {
  if (!state.narration) return;
  ctx.font = `italic 18px ${FONT}`;
  const w = ctx.measureText(state.narration).width + 32;
  const x = (FIELD.width - w) / 2;
  const y = 584;
  ctx.fillStyle = 'rgba(10, 14, 20, 0.85)';
  roundRect(ctx, x, y, w, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.narration, FIELD.width / 2, y + 18);
}

function paintCursor(ctx, state, hover, mouse) {
  if (!mouse.inside) return;
  const label = state.dialogue
    ? 'Continue'
    : hover && hover.hotspot
      ? hover.hotspot.verb
      : hover && hover.slot !== undefined && hover.slot !== null
        ? 'Take'
        : null;
  ctx.save();
  ctx.translate(mouse.x, mouse.y);
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 1;
  ctx.stroke();
  if (label) {
    ctx.font = `600 13px ${UI_FONT}`;
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(16, 21, 28, 0.92)';
    roundRect(ctx, 12, 10, w, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 20, 23);
  }
  ctx.restore();
}

function paintTitle(ctx, state, best) {
  ctx.fillStyle = 'rgba(5, 8, 12, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = `700 54px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('The Last Light', FIELD.width / 2, 250);
  ctx.fillText('of Gull Rock', FIELD.width / 2, 312);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `italic 21px ${FONT}`;
  ctx.fillText('A point-and-click night in the lighthouse lamp room.', FIELD.width / 2, 356);
  ctx.font = `16px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('The Merryweather is running for the rocks. Feed Pip, find the oil, light the lamp —', FIELD.width / 2, 404);
  ctx.fillText('then wind the crank before the storm takes her.', FIELD.width / 2, 428);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = `700 20px ${UI_FONT}`;
  ctx.fillText('Click anywhere to begin', FIELD.width / 2, 492);
  if (best > 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${UI_FONT}`;
    ctx.fillText(`Best rescue: ${best}s to spare`, FIELD.width / 2, 528);
  }
}

function paintEnd(ctx, state, best, won) {
  ctx.fillStyle = won ? 'rgba(10, 26, 14, 0.78)' : 'rgba(26, 10, 10, 0.78)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  if (won) {
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = `700 46px ${FONT}`;
    ctx.fillText('She turns away from the rocks.', FIELD.width / 2, 280);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 21px ${FONT}`;
    ctx.fillText('The beam sweeps out across the black water and finds the Merryweather.', FIELD.width / 2, 330);
    ctx.fillText('Pip caws once, proudly, from the sill. Gull Rock keeps its light.', FIELD.width / 2, 360);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `700 19px ${UI_FONT}`;
    ctx.fillText(`Rescued with ${state.wonSecondsLeft}s to spare  •  ${state.moves} moves`, FIELD.width / 2, 414);
    if (best > 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `15px ${UI_FONT}`;
      ctx.fillText(`Best rescue: ${best}s to spare`, FIELD.width / 2, 446);
    }
  } else {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `700 46px ${FONT}`;
    ctx.fillText('The light never came.', FIELD.width / 2, 280);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 21px ${FONT}`;
    ctx.fillText('Somewhere below, the Merryweather finds the rocks in the dark.', FIELD.width / 2, 330);
    ctx.fillText('The storm does not wait. Neither should you.', FIELD.width / 2, 360);
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.font = `700 20px ${UI_FONT}`;
  ctx.fillText('Click anywhere to try again', FIELD.width / 2, 500);
}

/** Paint the whole game for one frame. `view` carries hover and mouse state. */
export function drawGame(ctx, world, view) {
  const { state } = world;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  paintWall(ctx);
  paintWindow(ctx, state);
  paintStove(ctx, state);
  paintDesk(ctx);
  paintPantry(ctx, state);
  paintCrank(ctx, state);
  paintLamp(ctx, state);
  paintGull(ctx, state);
  paintFloor(ctx);
  paintKeeper(ctx, state);
  if (state.screen === 'play') {
    paintHotspotRings(ctx, state, view.hover ? view.hover.hotspot : null);
    paintStormBar(ctx, state);
    paintNarration(ctx, state);
    paintInventory(ctx, state, view.hover);
    paintDialogue(ctx, state, view.hover);
    paintCursor(ctx, state, view.hover, view.mouse);
  }
  if (state.screen === 'title') paintTitle(ctx, state, view.best);
  if (state.screen === 'win') paintEnd(ctx, state, view.best, true);
  if (state.screen === 'lose') paintEnd(ctx, state, view.best, false);
}
