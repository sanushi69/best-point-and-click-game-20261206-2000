// Nia the apprentice and Master Ila, drawn as readable silhouettes: Nia in a
// teal tunic with an orange scarf and a satchel, Ila in a violet robe with a
// grey bun. Nia's walk is a bob and a leg swing; both face the direction they
// look. No images — every figure is canvas shapes.
import { COLOURS, ILA } from './config.js';

function drawShadow(ctx, x, y, width) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, width, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Nia, standing at (x, y) on the ground, walking when `walking` is true. */
export function drawNia(ctx, x, y, facing, walking, bob) {
  drawShadow(ctx, x, y, 26);
  const swing = walking ? Math.sin(bob * 10) * 7 : 0;
  const lift = walking ? Math.abs(Math.sin(bob * 10)) * 3 : 0;
  ctx.save();
  ctx.translate(x, y - lift);
  ctx.scale(facing, 1);

  // Legs: two dark strides, swinging opposite.
  ctx.strokeStyle = '#3a2c50';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(swing, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(-swing, 0);
  ctx.stroke();

  // Tunic: a teal bell with a belt.
  ctx.fillStyle = COLOURS.niaTunic;
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.quadraticCurveTo(-16, -42, 0, -44);
  ctx.quadraticCurveTo(16, -42, 14, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e5f5f';
  ctx.fillRect(-14, -22, 28, 4);

  // Satchel on her hip, with a brass clasp.
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(-22, -26, 12, 16);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-18, -22, 4, 4);

  // Head, hair, and the orange scarf that reads at a glance.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(2, -56, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1d33';
  ctx.beginPath();
  ctx.arc(0, -59, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -60, 5, 14); // hair falling behind
  ctx.fillStyle = COLOURS.niaScarf;
  ctx.beginPath();
  ctx.moveTo(-10, -48);
  ctx.quadraticCurveTo(0, -42, 12, -48);
  ctx.lineTo(16, -34);
  ctx.lineTo(6, -36);
  ctx.lineTo(2, -44);
  ctx.closePath();
  ctx.fill();

  // An arm reaching forward while she works.
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(4, -38);
  ctx.lineTo(14, -28);
  ctx.stroke();
  ctx.restore();
}

/** Master Ila, standing by her stall, with a "!" bubble while she has news. */
export function drawIla(ctx, hasNews, time) {
  const x = ILA.x;
  const y = ILA.y;
  drawShadow(ctx, x, y, 30);
  ctx.save();
  ctx.translate(x, y);

  // Violet robe, wide and still.
  ctx.fillStyle = COLOURS.ilaRobe;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.quadraticCurveTo(-24, -70, 0, -76);
  ctx.quadraticCurveTo(24, -70, 20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a4390';
  ctx.fillRect(-20, -30, 40, 5);

  // Shawl with a lantern pattern, and her hands folded.
  ctx.fillStyle = '#e8d5a8';
  ctx.beginPath();
  ctx.moveTo(-18, -72);
  ctx.lineTo(18, -72);
  ctx.lineTo(10, -52);
  ctx.lineTo(-10, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(-6, -46, 6, 0, Math.PI * 2);
  ctx.arc(6, -46, 6, 0, Math.PI * 2);
  ctx.fill();

  // Head: grey bun, lined face, kind eyes.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -88, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(0, -98, 9, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -102, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14101f';
  ctx.beginPath();
  ctx.arc(-4, -89, 1.6, 0, Math.PI * 2);
  ctx.arc(4, -89, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // A brass lantern key hangs from her belt: she is the mender.
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-4, -28, 8, 12);

  if (hasNews) {
    // A bobbing "!" bubble: she has something to say.
    const bobY = Math.sin(time * 2.4) * 3;
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(26, -118 + bobY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d94f3d';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 26, -112 + bobY);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.moveTo(20, -106 + bobY);
    ctx.lineTo(14, -98);
    ctx.lineTo(26, -104 + bobY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
