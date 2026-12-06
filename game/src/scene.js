// The painted night market: dusk sky, moon, rooftops, string lights, stalls,
// the festival gate, and the three hotspots' scenery — the oil barrel, the
// songbird's cage, and the great festival lantern itself. Everything is drawn
// with canvas shapes and gradients, no images, so the game loads nothing over
// the network. The lantern's panes are drawn here too, from the game state.
import { COLOURS, HOTSPOTS, PANES, PANE_COLOURS, STAGE } from './config.js';
import { createRandom } from './random.js';
import { paneStates } from './puzzles.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function glowCircle(ctx, x, y, radius, colour, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawSky(ctx, random, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 560);
  gradient.addColorStop(0, COLOURS.skyTop);
  gradient.addColorStop(0.55, COLOURS.skyMid);
  gradient.addColorStop(1, COLOURS.horizon);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAGE.width, 560);

  // Stars, from a fixed seed so they never jump around between frames.
  const starRandom = createRandom(20261206);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 90; i += 1) {
    const x = starRandom() * STAGE.width;
    const y = starRandom() * 300;
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.7 + i));
    ctx.globalAlpha = 0.25 + 0.55 * twinkle * (y < 200 ? 1 : 0.4);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // The moon, low and fat over the gate.
  glowCircle(ctx, 1150, 95, 90, '#ffe9b0', 0.35);
  ctx.fillStyle = COLOURS.moon;
  ctx.beginPath();
  ctx.arc(1150, 95, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,178,110,0.5)';
  ctx.beginPath();
  ctx.arc(1138, 84, 7, 0, Math.PI * 2);
  ctx.arc(1162, 106, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawRooftops(ctx) {
  // Distant rooftops, a dark silhouette band with lit windows.
  ctx.fillStyle = '#1c1233';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  const roofs = [
    [0, 430], [90, 400], [180, 440], [260, 395], [350, 435], [430, 405],
    [520, 445], [620, 400], [720, 440], [820, 398], [920, 438], [1010, 405],
    [1100, 442], [1190, 408], [1280, 440],
  ];
  for (const [x, y] of roofs) ctx.lineTo(x, y);
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();
  // A few warm windows in the dark.
  const windows = [[120, 425], [300, 420], [560, 425], [760, 420], [960, 425], [1140, 420]];
  for (const [x, y] of windows) {
    ctx.fillStyle = 'rgba(255,190,90,0.85)';
    ctx.fillRect(x, y, 10, 14);
  }
}

function drawStringLights(ctx, time) {
  // Two swags of paper lanterns across the street, swaying almost imperceptibly.
  const swags = [
    { x0: 0, y0: 130, x1: 640, y1: 90, sag: 70 },
    { x0: 640, y0: 90, x1: 1280, y1: 140, sag: 80 },
  ];
  for (const swag of swags) {
    ctx.strokeStyle = '#0f0a22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(swag.x0, swag.y0);
    ctx.quadraticCurveTo(
      (swag.x0 + swag.x1) / 2,
      Math.max(swag.y0, swag.y1) + swag.sag,
      swag.x1, swag.y1,
    );
    ctx.stroke();
    for (let i = 1; i < 9; i += 1) {
      const t = i / 9;
      const x = (1 - t) * (1 - t) * swag.x0 + 2 * (1 - t) * t * ((swag.x0 + swag.x1) / 2) + t * t * swag.x1;
      const y = (1 - t) * (1 - t) * swag.y0 + 2 * (1 - t) * t * (Math.max(swag.y0, swag.y1) + swag.sag) + t * t * swag.y1;
      const flicker = 0.75 + 0.25 * Math.sin(time * 2 + i * 1.7);
      glowCircle(ctx, x, y + 14, 26, '#ffb347', 0.35 * flicker);
      ctx.fillStyle = i % 2 === 0 ? '#ff9d5c' : '#ffd166';
      ctx.beginPath();
      ctx.ellipse(x, y + 14, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a3b12';
      ctx.fillRect(x - 5, y + 2, 10, 3);
    }
  }
}

function drawStalls(ctx) {
  // The market stalls behind the lane: wood counters, striped awnings, goods.
  const stalls = [
    { x: 40, w: 200, awning: COLOURS.awningRed },
    { x: 420, w: 180, awning: '#4e7a5a' },
    { x: 1000, w: 190, awning: '#5a6fc0' },
  ];
  for (const stall of stalls) {
    ctx.fillStyle = COLOURS.stallWood;
    ctx.fillRect(stall.x, 480, stall.w, 80);
    ctx.fillStyle = '#6e4a32';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(stall.x + 8 + i * ((stall.w - 16) / 5), 488, 3, 64);
    // Striped awning.
    for (let i = 0; i < 8; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? stall.awning : COLOURS.awningCream;
      const sx = stall.x - 10 + (i * (stall.w + 20)) / 8;
      ctx.beginPath();
      ctx.moveTo(sx, 430);
      ctx.lineTo(sx + (stall.w + 20) / 8, 430);
      ctx.lineTo(sx + (stall.w + 20) / 8 - 8, 462);
      ctx.lineTo(sx - 8, 462);
      ctx.closePath();
      ctx.fill();
    }
    // Goods: jars and folded cloth, catching the light.
    ctx.fillStyle = '#c98a4b';
    ctx.fillRect(stall.x + 20, 458, 26, 22);
    ctx.fillStyle = '#7fb069';
    ctx.fillRect(stall.x + 60, 462, 22, 18);
    ctx.fillStyle = '#b56576';
    ctx.fillRect(stall.x + 110, 456, 30, 24);
  }
}

function drawIlaStall(ctx, time) {
  // Master Ila's lantern stall, far left: her wares hang and glow.
  ctx.fillStyle = COLOURS.stallWood;
  ctx.fillRect(40, 470, 240, 90);
  ctx.fillStyle = '#6e4a32';
  ctx.fillRect(40, 470, 240, 8);
  // Three hanging lanterns, swaying with the evening.
  const hangers = [90, 160, 235];
  hangers.forEach((x, i) => {
    const sway = Math.sin(time * 0.8 + i * 2) * 3;
    ctx.strokeStyle = '#0f0a22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.lineTo(x + sway, 428);
    ctx.stroke();
    glowCircle(ctx, x + sway, 448, 30, '#ffb347', 0.4);
    ctx.fillStyle = ['#ff9d5c', '#ffd166', '#ff7a6e'][i];
    ctx.beginPath();
    ctx.ellipse(x + sway, 448, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a3b12';
    ctx.fillRect(x + sway - 8, 430, 16, 4);
    ctx.fillRect(x + sway - 8, 463, 16, 4);
  });
  // Folded paper and spare wicks on the counter.
  ctx.fillStyle = '#e8d5a8';
  ctx.fillRect(200, 452, 40, 18);
  ctx.fillStyle = '#8a6d4b';
  ctx.fillRect(250, 456, 18, 14);
}

function drawGate(ctx) {
  // The festival gate at the right edge: the market's far end, strung with flags.
  ctx.fillStyle = '#2c1c46';
  ctx.fillRect(1140, 220, 26, 340);
  ctx.fillRect(1240, 220, 26, 340);
  ctx.beginPath();
  ctx.moveTo(1120, 240);
  ctx.quadraticCurveTo(1203, 150, 1286, 240);
  ctx.lineTo(1286, 210);
  ctx.quadraticCurveTo(1203, 120, 1120, 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLOURS.awningCream;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN FESTIVAL', 1203, 205);
  // Paper flags under the arch.
  for (let i = 0; i < 7; i += 1) {
    const x = 1150 + i * 18;
    ctx.fillStyle = ['#ff5a4e', '#ffc93c', '#4ea8ff', '#7fb069'][i % 4];
    ctx.beginPath();
    ctx.moveTo(x, 235);
    ctx.lineTo(x + 14, 235);
    ctx.lineTo(x + 7, 255);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGround(ctx) {
  // Cobbles, darker toward the viewer, with the lane's warm centre.
  const gradient = ctx.createLinearGradient(0, 540, 0, 720);
  gradient.addColorStop(0, COLOURS.ground);
  gradient.addColorStop(1, '#171021');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 540, STAGE.width, 180);
  ctx.strokeStyle = 'rgba(255,200,120,0.08)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = 560 + row * 32;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE.width, y);
    ctx.stroke();
    for (let x = (row % 2) * 40; x < STAGE.width; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }
  // A worn rug of light down the lane's middle.
  const light = ctx.createRadialGradient(640, 640, 20, 640, 640, 420);
  light.addColorStop(0, 'rgba(255,179,71,0.10)');
  light.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 540, STAGE.width, 180);
}

function drawBarrel(ctx) {
  // The oil barrel: staved wood, iron hoops, a dipper on top.
  const { x, y, width, height } = HOTSPOTS.barrel.rect;
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + width - 8, y);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x, y + height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e4a32';
  ctx.lineWidth = 3;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + (i * height) / 5);
    ctx.lineTo(x + width - 4, y + (i * height) / 5);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2b2b33';
  ctx.lineWidth = 6;
  for (const hy of [y + 22, y + height - 26]) {
    ctx.beginPath();
    ctx.moveTo(x + 2, hy);
    ctx.lineTo(x + width - 2, hy);
    ctx.stroke();
  }
  // Oil sheen on the open top.
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.ellipse(x + width / 2, y + 6, width / 2 - 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,120,0.7)';
  ctx.beginPath();
  ctx.ellipse(x + width / 2 - 12, y + 4, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBirdcage(ctx, time) {
  // Pip's cage hangs from a black iron post, brass bars, a little red bird.
  const { x, y, width, height } = HOTSPOTS.birdcage.rect;
  const cx = x + width / 2;
  ctx.strokeStyle = '#14101f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx + 90, 612);
  ctx.lineTo(cx + 90, y - 30);
  ctx.quadraticCurveTo(cx + 60, y - 52, cx, y - 30);
  ctx.stroke();
  // The cage.
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, y - 30);
  ctx.lineTo(cx, y);
  ctx.stroke();
  const sway = Math.sin(time * 0.9) * 2;
  ctx.save();
  ctx.translate(sway, 0);
  ctx.fillStyle = 'rgba(255,220,140,0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 14, y + 8);
    ctx.lineTo(cx + i * 16, y + height - 8);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(cx, y + 8, width / 2, 12, 0, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, y + height - 8, width / 2, 12, 0, 0, Math.PI);
  ctx.stroke();
  // Pip: a red bird with a cream belly, perched and puffed.
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.ellipse(cx, y + height - 42, 13, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2d8a0';
  ctx.beginPath();
  ctx.ellipse(cx + 2, y + height - 36, 7, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.arc(cx + 8, y + height - 56, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(cx + 15, y + height - 58);
  ctx.lineTo(cx + 22, y + height - 55);
  ctx.lineTo(cx + 15, y + height - 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#14101f';
  ctx.beginPath();
  ctx.arc(cx + 10, y + height - 58, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFestivalLantern(ctx, state, time) {
  // The great lantern on its pole: the scene's focal point, dark until lit.
  const poleX = 880;
  ctx.strokeStyle = '#14101f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(poleX, 612);
  ctx.lineTo(poleX, 150);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(poleX, 150, 10, 0, Math.PI * 2);
  ctx.fill();
  // The lantern hangs from a curved arm.
  ctx.strokeStyle = '#14101f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(poleX, 160);
  ctx.quadraticCurveTo(poleX + 40, 190, poleX, 225);
  ctx.stroke();

  const lit = paneStates(state);
  const anyLit = lit.gold || lit.red || lit.blue;
  const allLit = lit.gold && lit.red && lit.blue;
  const flicker = 0.85 + 0.15 * Math.sin(time * 3.1);
  if (allLit) {
    glowCircle(ctx, poleX, 290, 260, '#ffb347', 0.55 * flicker);
    glowCircle(ctx, poleX, 290, 150, '#ffd166', 0.6 * flicker);
  } else if (anyLit) {
    glowCircle(ctx, poleX, 290, 150, '#ffb347', 0.3 * flicker);
  }

  // The lantern body: a wide paper lantern with three coloured panes.
  const bodyX = 838;
  const bodyY = 235;
  const bodyW = 84;
  const bodyH = 110;
  ctx.fillStyle = allLit ? '#fff3cf' : '#e8d9b0';
  roundRect(ctx, bodyX, bodyY, bodyW, bodyH, 18);
  ctx.fill();
  ctx.strokeStyle = '#7a3b12';
  ctx.lineWidth = 3;
  roundRect(ctx, bodyX, bodyY, bodyW, bodyH, 18);
  ctx.stroke();
  // Ribs.
  ctx.strokeStyle = 'rgba(122,59,18,0.5)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(bodyX, bodyY + (i * bodyH) / 4);
    ctx.lineTo(bodyX + bodyW, bodyY + (i * bodyH) / 4);
    ctx.stroke();
  }
  // The three panes.
  for (const colour of ['gold', 'red', 'blue']) {
    const pane = PANES[colour];
    const isLit = lit[colour];
    const isNext = state.lighting && !isLit;
    ctx.fillStyle = isLit
      ? PANE_COLOURS[colour]
      : isNext
        ? 'rgba(255,220,140,0.55)'
        : 'rgba(90,70,90,0.55)';
    if (isLit) {
      ctx.shadowColor = PANE_COLOURS[colour];
      ctx.shadowBlur = 18;
    }
    ctx.fillRect(pane.x, pane.y, pane.width, pane.height);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#7a3b12';
    ctx.lineWidth = 2;
    ctx.strokeRect(pane.x, pane.y, pane.width, pane.height);
  }
  // Cap and tassel.
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(bodyX + 28, bodyY - 12, 28, 12);
  ctx.fillStyle = '#d94f3d';
  ctx.fillRect(poleX - 3, bodyY + bodyH, 6, 26);
  ctx.fillStyle = '#ffc93c';
  ctx.fillRect(poleX - 8, bodyY + bodyH + 26, 16, 6);
}

/** Paint the whole market behind the characters. `random` is a seeded generator. */
export function drawScene(ctx, state, random, time) {
  drawSky(ctx, random, time);
  drawRooftops(ctx);
  drawStringLights(ctx, time);
  drawStalls(ctx);
  drawIlaStall(ctx, time);
  drawGate(ctx);
  drawGround(ctx);
  drawBarrel(ctx);
  drawBirdcage(ctx, time);
  drawFestivalLantern(ctx, state, time);
}
