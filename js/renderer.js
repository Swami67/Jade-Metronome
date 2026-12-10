import { CANVAS_WIDTH, CANVAS_HEIGHT, PALETTE } from "./config.js";
import { renderHud } from "./hud.js";

/**
 * Renders the imperial terrace garden scene, entities, spotlight mask,
 * HUD feedback, and Win/Lose overlays.
 */
export function renderScene(ctx, world) {
  const { state, spec, metronomes, platforms, chimes, gate, counterweights, shards, player, particles, spotlight } = world;

  ctx.save();

  // Optional seismic tremor when counterweight cracks or slams
  if (state.screenShake > 0) {
    const mag = state.screenShake * 6;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  renderImperialBackdrop(ctx, state.elapsed, state.levelNumber);

  // Subtle tether lines from metronomes down into the terrace
  for (const p of platforms) {
    p.render(ctx);
  }

  // Chimes & Shrine Gate
  for (const c of chimes) {
    c.render(ctx, state.elapsed);
  }
  const unlocked = gate.isUnlocked(state, metronomes);
  gate.render(ctx, unlocked, state.elapsed, state, metronomes);

  // Moving Cracking Stone Counterweights & falling shards (Level 2)
  for (const cw of counterweights) {
    cw.render(ctx);
  }
  for (const s of shards) {
    ctx.save();
    ctx.fillStyle = PALETTE.crackGlow;
    ctx.strokeStyle = "#3a2520";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Player courier
  player.render(ctx);

  // Particles
  particles.render(ctx);

  // Rotating spotlight cone shadow mask (Level 2)
  spotlight.renderOverlay(ctx, player, metronomes, gate);

  // Render Jade-Tablet Metronome Assemblies above the shadow mask so controls remain legible
  metronomes.forEach((m, idx) => {
    m.render(ctx, idx === state.selectedNodeIndex);
  });

  // Top HUD
  renderHud(ctx, state, spec, metronomes);

  // Win / Lose / Pause overlays
  if (state.status !== "playing") {
    renderEndOverlay(ctx, state);
  }

  ctx.restore();
}

