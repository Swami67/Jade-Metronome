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

function renderImperialBackdrop(ctx, elapsed, levelNumber) {
  // Twilight jade sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, levelNumber === 2 ? "#040b0a" : PALETTE.skyTop);
  sky.addColorStop(0.55, levelNumber === 2 ? "#091815" : PALETTE.skyMid);
  sky.addColorStop(1, levelNumber === 2 ? "#0d231e" : PALETTE.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Moon disc
  ctx.save();
  ctx.fillStyle = levelNumber === 2 ? "rgba(243, 230, 189, 0.16)" : "rgba(243, 230, 189, 0.28)";
  ctx.beginPath();
  ctx.arc(920, 145, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Distant mountain ridges
  ctx.fillStyle = "#0a1c18";
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(190, 390);
  ctx.lineTo(390, 470);
  ctx.lineTo(620, 355);
  ctx.lineTo(860, 455);
  ctx.lineTo(1120, 375);
  ctx.lineTo(1120, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();

  // Swaying bamboo silhouettes
  ctx.strokeStyle = "rgba(38, 92, 77, 0.35)";
  ctx.lineWidth = 4;
  const stalks = [65, 92, 415, 760, 1035, 1062];
  for (const bx of stalks) {
    const sway = Math.sin(elapsed * 1.1 + bx * 0.03) * 8;
    ctx.beginPath();
    ctx.moveTo(bx, 640);
    ctx.quadraticCurveTo(bx + sway * 0.5, 420, bx + sway, 210);
    ctx.stroke();
  }

  // Imperial lotus pond mist along bottom abyss
  const pond = ctx.createLinearGradient(0, 585, 0, CANVAS_HEIGHT);
  pond.addColorStop(0, "rgba(18, 56, 48, 0)");
  pond.addColorStop(1, "rgba(24, 77, 65, 0.55)");
  ctx.fillStyle = pond;
  ctx.fillRect(0, 585, CANVAS_WIDTH, 55);
}

function renderEndOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = "rgba(4, 10, 9, 0.78)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const boxW = 500;
  const boxH = 220;
  const bx = CANVAS_WIDTH / 2 - boxW / 2;
  const by = CANVAS_HEIGHT / 2 - boxH / 2;

  ctx.fillStyle = "#0e221e";
  ctx.strokeStyle = state.status === "won" ? PALETTE.jadeLight : PALETTE.dangerRed;
  ctx.lineWidth = 2.5;
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.strokeRect(bx, by, boxW, boxH);

  ctx.textAlign = "center";
  ctx.font = "700 28px Segoe UI, sans-serif";

  if (state.status === "won") {
    ctx.fillStyle = PALETTE.jadeLight;
    const heading = state.levelNumber === 1 ? "Level 1 Harmonized!" : "Imperial Terrace Mastered!";
    ctx.fillText(heading, CANVAS_WIDTH / 2, by + 58);

    ctx.font = "500 15px Segoe UI, sans-serif";
    ctx.fillStyle = PALETTE.ivory;
    const msg =
      state.levelNumber === 1
        ? `Cleared in ${state.elapsed.toFixed(1)}s. Ready for the Rotating Spotlight Finale!`
        : `Finale cleared in ${state.elapsed.toFixed(1)}s with ${Math.round(state.stageCrackPressure)}% crack pressure!`;
    ctx.fillText(msg, CANVAS_WIDTH / 2, by + 102);

    ctx.font = "700 14px Segoe UI, sans-serif";
    ctx.fillStyle = PALETTE.gold;
    const prompt =
      state.levelNumber === 1
        ? "Press [Space / Enter] for Level 2   ·   Press [R] to Replay"
        : "Press [R] to Replay Finale   ·   Press [1] for Level 1";
    ctx.fillText(prompt, CANVAS_WIDTH / 2, by + 162);
  } else if (state.status === "lost") {
    ctx.fillStyle = PALETTE.dangerRed;
    ctx.fillText("Terrace Cadence Broken", CANVAS_WIDTH / 2, by + 58);

    ctx.font = "500 15px Segoe UI, sans-serif";
    ctx.fillStyle = PALETTE.ivory;
    ctx.fillText(state.loseReason || "You fell into the misty courtyard.", CANVAS_WIDTH / 2, by + 102);

    ctx.font = "700 14px Segoe UI, sans-serif";
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText("Press [R] or click Restart for Instant Retry", CANVAS_WIDTH / 2, by + 162);
  } else {
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText("Paused", CANVAS_WIDTH / 2, by + 85);
    ctx.font = "600 14px Segoe UI, sans-serif";
    ctx.fillStyle = PALETTE.ivory;
    ctx.fillText("Press [P] or [Esc] to Resume", CANVAS_WIDTH / 2, by + 135);
  }

  ctx.restore();
}
