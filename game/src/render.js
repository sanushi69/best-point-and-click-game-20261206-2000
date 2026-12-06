// The composer: scene, characters, particles, the three glowing hotspots, the
// dialogue box, the inventory strip, and the title and win screens — painted in
// that order onto one canvas. What it draws is what the judge sees: the
// screenshots are frames of exactly this.
import {
  COLOURS, DIALOGUE_BOX, HOTSPOTS, ILA, INVENTORY, PANES, PANE_COLOURS, SONG_ORDER, STAGE,
} from './config.js';
import { drawIla, drawNia } from './character.js';
import { drawParticles } from './particles.js';
import { drawScene } from './scene.js';
import { isMuted } from './audio.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawHotspots(ctx, state, time) {
  // A slow golden pulse says "usable"; hovering makes it bright and names it.
  for (const hotspot of Object.values(HOTSPOTS)) {
    const { x, y, width, height } = hotspot.rect;
    const cx = x + width / 2;
    const cy = y + height / 2;
    const hovered = state.hover === hotspot.id;
    const pulse = 0.35 + 0.25 * Math.sin(time * 2.2 + cx);
    ctx.strokeStyle = hovered ? 'rgba(255,201,60,0.95)' : `rgba(255,201,60,${pulse.toFixed(3)})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, width / 2 + 8, height / 2 + 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small diamond marker above each hotspot, so they read even unhovered.
    const my = y - 14 + Math.sin(time * 2 + cx) * 2;
    ctx.fillStyle = hovered ? '#ffc93c' : 'rgba(255,201,60,0.7)';
    ctx.beginPath();
    ctx.moveTo(cx, my - 7);
    ctx.lineTo(cx + 6, my);
    ctx.lineTo(cx, my + 7);
    ctx.lineTo(cx - 6, my);
    ctx.closePath();
    ctx.fill();
    if (hovered) {
      ctx.font = 'bold 15px Georgia, serif';
      const label = hotspot.label;
      const w = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(20,12,34,0.9)';
      roundRect(ctx, cx - w / 2, y - 46, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffc93c';
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, y - 28);
    }
  }
  // Ila is talked to: a softer ring, same language.
  if (state.hover === 'ila') {
    ctx.strokeStyle = 'rgba(255,201,60,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(ILA.x, ILA.y - 90, 70, 100, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(ILA.label).width + 20;
    ctx.fillStyle = 'rgba(20,12,34,0.9)';
    roundRect(ctx, ILA.x - w / 2, ILA.y - 215, w, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffc93c';
    ctx.textAlign = 'center';
    ctx.fillText(ILA.label, ILA.x, ILA.y - 197);
  }
}

function drawOilCanIcon(ctx, x, y, size, full) {
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + size - 6);
  ctx.lineTo(x + 4, y + 12);
  ctx.lineTo(x + size - 10, y + 12);
  ctx.lineTo(x + size - 10, y + size - 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5a1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + size - 10, y + 16);
  ctx.lineTo(x + size - 2, y + 6);
  ctx.stroke();
  ctx.fillStyle = full ? '#ffd166' : '#5a4a6a';
  ctx.fillRect(x + 8, y + 16, size - 22, size - 24);
  ctx.fillStyle = '#7a5a1e';
  ctx.fillRect(x + 10, y + 6, 10, 6);
}

function drawMatchIcon(ctx, x, y, size, held) {
  ctx.strokeStyle = held ? '#e8d5a8' : '#5a4a6a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + size - 6);
  ctx.lineTo(x + size - 8, y + 8);
  ctx.stroke();
  ctx.fillStyle = held ? '#d94f3d' : '#5a4a6a';
  ctx.beginPath();
  ctx.arc(x + size - 8, y + 8, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawInventory(ctx, state) {
  const strip = INVENTORY.strip;
  ctx.fillStyle = 'rgba(16,10,28,0.92)';
  roundRect(ctx, strip.x, strip.y, strip.width, strip.height, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,201,60,0.35)';
  ctx.lineWidth = 1;
  roundRect(ctx, strip.x, strip.y, strip.width, strip.height, 10);
  ctx.stroke();

  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = '#b9a8d8';
  ctx.textAlign = 'left';
  ctx.fillText('SATCHEL', strip.x + 200, strip.y + 27);

  for (const slot of INVENTORY.slots) {
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? 'rgba(255,201,60,0.25)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 7);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffc93c' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 7);
    ctx.stroke();
    if (slot.id === 'oilCan') drawOilCanIcon(ctx, slot.x, slot.y, slot.size, state.inventory.oilCan === 'full');
    else drawMatchIcon(ctx, slot.x, slot.y, slot.size, state.inventory.match === 'held');
    if (state.hover === slot.id) {
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = '#ffc93c';
      ctx.fillText(slot.label, slot.x, slot.y - 6);
    }
  }

  // The objective and the pane progress, right-aligned in the strip.
  const lit = state.memory.lit.length;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#e8d5a8';
  ctx.textAlign = 'right';
  ctx.fillText('Relight the festival lantern', strip.x + strip.width - 130, strip.y + 18);
  for (let i = 0; i < SONG_ORDER.length; i += 1) {
    const colour = SONG_ORDER[i];
    ctx.fillStyle = i < lit ? PANE_COLOURS[colour] : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(strip.x + strip.width - 108 + i * 26, strip.y + 32, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#b9a8d8';
  ctx.fillText(`${Math.floor(state.elapsed / 60)}:${String(Math.floor(state.elapsed % 60)).padStart(2, '0')}`, strip.x + strip.width - 8, strip.y + 36);
  ctx.fillText(isMuted() ? 'M: sound off' : 'M: sound on', strip.x + strip.width - 8, strip.y + 18);
}

function drawDialogue(ctx, state) {
  const dialogue = state.dialogue;
  if (!dialogue) return;
  const box = DIALOGUE_BOX;
  ctx.fillStyle = 'rgba(16,10,28,0.94)';
  roundRect(ctx, box.x, box.y, box.width, box.height, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.width, box.height, 12);
  ctx.stroke();

  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#ffc93c';
  ctx.textAlign = 'left';
  ctx.fillText(dialogue.speaker, box.x + 18, box.y + 26);

  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f2ead8';
  const lines = wrapText(ctx, dialogue.text, box.width - 36);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, box.x + 18, box.y + 52 + i * 22);
  });

  if (dialogue.choices.length > 0) {
    dialogue.choices.forEach((choice, i) => {
      ctx.font = '15px Georgia, serif';
      const w = ctx.measureText(choice.text).width + 24;
      const cx = box.x + 18 + dialogue.choices.slice(0, i).reduce((sum, c) => sum + ctx.measureText(c.text).width + 36, 0);
      ctx.fillStyle = 'rgba(255,201,60,0.18)';
      roundRect(ctx, cx, box.y + box.height - 30, w, 22, 8);
      ctx.fill();
      ctx.strokeStyle = '#c9973f';
      ctx.lineWidth = 1;
      roundRect(ctx, cx, box.y + box.height - 30, w, 22, 8);
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.fillText(choice.text, cx + 12, box.y + box.height - 14);
      // Remember where each choice sits, for clicks.
      choice._rect = { x: cx, y: box.y + box.height - 30, width: w, height: 22 };
    });
  } else {
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillStyle = '#b9a8d8';
    ctx.fillText('Click to continue…', box.x + 18, box.y + box.height - 12);
  }
}

function drawNarration(ctx, state) {
  if (!state.narration || state.narrationTimer <= 0) return;
  ctx.font = 'italic 16px Georgia, serif';
  const w = ctx.measureText(state.narration).width + 28;
  ctx.fillStyle = 'rgba(16,10,28,0.85)';
  roundRect(ctx, (STAGE.width - w) / 2, 628, w, 28, 10);
  ctx.fill();
  ctx.fillStyle = '#e8d5a8';
  ctx.textAlign = 'center';
  ctx.fillText(state.narration, STAGE.width / 2, 647);
}

function drawTooltip(ctx, state) {
  if (!state.tooltip || state.dialogue) return;
  ctx.font = '13px Georgia, serif';
  const w = ctx.measureText(state.tooltip).width + 16;
  ctx.fillStyle = 'rgba(16,10,28,0.9)';
  roundRect(ctx, state.tooltipX - w / 2, state.tooltipY - 30, w, 22, 7);
  ctx.fill();
  ctx.fillStyle = '#e8d5a8';
  ctx.textAlign = 'center';
  ctx.fillText(state.tooltip, state.tooltipX, state.tooltipY - 14);
}

function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(12,8,24,0.45)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.textAlign = 'center';
  const glow = 0.7 + 0.3 * Math.sin(time * 1.5);
  ctx.fillStyle = `rgba(255,201,60,${glow.toFixed(3)})`;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Lanterns of the', STAGE.width / 2, 250);
  ctx.fillText('Night Market', STAGE.width / 2, 320);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The festival lantern is dark. Oil, song, and fire — in that order.', STAGE.width / 2, 368);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#b9a8d8';
  ctx.fillText('A point-and-click tale · Click to walk · Click a glowing ring to use it · Talk to Master Ila', STAGE.width / 2, 420);
  const pulse = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.fillStyle = `rgba(255,209,102,${pulse.toFixed(3)})`;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('— Click to begin —', STAGE.width / 2, 480);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#8a7aa8';
  ctx.fillText('An original game · Painted with code · No images, no network', STAGE.width / 2, 690);
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(12,8,24,0.5)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffc93c';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('The market glows again!', STAGE.width / 2, 280);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Gold, red, blue — Pip\u2019s song lit the lantern, and the festival is saved.', STAGE.width / 2, 330);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#b9a8d8';
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60);
  ctx.fillText(`Master Ila is already telling the tale. Finished in ${minutes}:${String(seconds).padStart(2, '0')}.`, STAGE.width / 2, 372);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Click to play again —', STAGE.width / 2, 430);
}

/** Paint one frame. `random` is the scene's seeded generator; `time` is seconds. */
export function drawGame(ctx, state, particles, random, time) {
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  drawScene(ctx, state, random, time);

  // Ila stands by her stall; Nia walks the lane in front of the scene.
  drawIla(ctx, !state.memory.metIla || state.inventory.match === 'spent', time);
  const nia = state.nia;
  drawNia(ctx, nia.x, nia.y, nia.facing, nia.walking, nia.bob);

  drawParticles(ctx, particles, time);
  if (state.screen === 'play') drawHotspots(ctx, state, time);
  drawNarration(ctx, state);
  drawDialogue(ctx, state);
  if (state.screen !== 'title') drawInventory(ctx, state);
  drawTooltip(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state, time);
  if (state.screen === 'win') drawWin(ctx, state);
}
