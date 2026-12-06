// The small moving things: fireflies over the lane, embers rising from a lit
// pane, and fireworks when the festival lantern blazes. All of it is seeded,
// so a staged screenshot is the same every time it is taken.
import { STAGE } from './config.js';
import { createRandom } from './random.js';

export function createParticles(seed) {
  const random = createRandom(seed);
  const fireflies = [];
  for (let i = 0; i < 26; i += 1) {
    fireflies.push({
      x: random() * STAGE.width,
      y: 430 + random() * 180,
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 0.8,
    });
  }
  return { fireflies, embers: [], rockets: [], sparks: [] };
}

function drawFireflies(ctx, particles, time) {
  for (const fly of particles.fireflies) {
    const x = fly.x + Math.sin(time * fly.speed + fly.phase) * 14;
    const y = fly.y + Math.cos(time * fly.speed * 0.7 + fly.phase) * 8;
    const glow = 0.35 + 0.35 * Math.sin(time * 2 + fly.phase * 3);
    ctx.fillStyle = `rgba(255,220,120,${glow.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawEmbers(ctx, particles) {
  for (const ember of particles.embers) {
    ctx.globalAlpha = Math.max(0, ember.life);
    ctx.fillStyle = ember.colour;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFireworks(ctx, particles) {
  for (const rocket of particles.rockets) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rocket.x, rocket.y + 14);
    ctx.lineTo(rocket.x, rocket.y);
    ctx.stroke();
  }
  for (const spark of particles.sparks) {
    ctx.globalAlpha = Math.max(0, spark.life);
    ctx.fillStyle = spark.colour;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawParticles(ctx, particles, time) {
  drawFireflies(ctx, particles, time);
  drawEmbers(ctx, particles);
  drawFireworks(ctx, particles);
}

/** Advance the particles one fixed step. `lit` means the lantern is burning. */
export function stepParticles(particles, dt, lit, celebrating, random) {
  if (lit && particles.embers.length < 24 && random() < 0.35) {
    particles.embers.push({
      x: 838 + random() * 84,
      y: 240 + random() * 20,
      vy: -(20 + random() * 30),
      vx: (random() - 0.5) * 12,
      life: 1,
      colour: ['#ffb347', '#ff7a3c', '#ffd166'][Math.floor(random() * 3)],
    });
  }
  for (const ember of particles.embers) {
    ember.y += ember.vy * dt;
    ember.x += ember.vx * dt;
    ember.life -= dt * 0.8;
  }
  particles.embers = particles.embers.filter((ember) => ember.life > 0);

  if (celebrating && random() < 0.12 && particles.rockets.length < 4) {
    particles.rockets.push({ x: 200 + random() * 880, y: 560, vy: -(260 + random() * 80) });
  }
  for (const rocket of particles.rockets) {
    rocket.y += rocket.vy * dt;
    if (rocket.y < 140 + random() * 120) {
      rocket.burst = true;
      const colours = ['#ff5a4e', '#ffc93c', '#4ea8ff', '#7fb069'];
      const colour = colours[Math.floor(random() * colours.length)];
      for (let i = 0; i < 26; i += 1) {
        const angle = (i / 26) * Math.PI * 2;
        particles.sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * (60 + random() * 60),
          vy: Math.sin(angle) * (60 + random() * 60),
          life: 1,
          colour,
        });
      }
    }
  }
  particles.rockets = particles.rockets.filter((rocket) => !rocket.burst);
  for (const spark of particles.sparks) {
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vy += 40 * dt;
    spark.life -= dt * 0.9;
  }
  particles.sparks = particles.sparks.filter((spark) => spark.life > 0);
}
