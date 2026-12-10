import { CANVAS_WIDTH, TEMPO_NOTCHES, PALETTE } from "./config.js";

/**
 * Renders top-stage HUD feedback: shifting tempo pulse, next-tempo telegraph,
 * chimes progress, and Level 2 counterweight crack pressure.
 */
export function renderHud(ctx, state, spec, metronomes) {
  ctx.save();

  // Top-center Tempo Medallion Card
  const cardW = 360;
  const cardH = 68;
  const cardX = CANVAS_WIDTH / 2 - cardW / 2;
  const cardY = 12;

  ctx.fillStyle = "rgba(8, 20, 17, 0.88)";
  ctx.strokeStyle = "#2c6d5d";
  ctx.lineWidth = 1.6;
  roundRect(ctx, cardX, cardY, cardW, cardH, 10);
  ctx.fill();
  ctx.stroke();

  const currentTempo = TEMPO_NOTCHES[state.tempoIndex];
  const nextTempo = TEMPO_NOTCHES[state.nextTempoIndex];
  const timeLeft = Math.max(0, state.tempoDuration - state.tempoTimer);
  const progress = Math.min(1, state.tempoTimer / state.tempoDuration);

  // Beat pulse circle on left of card
  const beatRing = 1 + Math.max(0, 1 - state.masterBeatPhase * 3.5) * 0.28;
  const allSynced = metronomes.every((m) => m.synced);
  ctx.fillStyle = allSynced ? PALETTE.jadeLight : PALETTE.gold;
  ctx.beginPath();
  ctx.arc(cardX + 30, cardY + 34, 11 * beatRing, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = "700 11px Segoe UI, sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = "#91bcae";
  ctx.fillText("TERRACE TEMPO", cardX + 54, cardY + 21);

  ctx.font = "700 16px Segoe UI, sans-serif";
  ctx.fillStyle = PALETTE.ivory;
  ctx.fillText(`${currentTempo.numeral} · ${currentTempo.bpm} BPM (${currentTempo.name})`, cardX + 54, cardY + 41);

  // Next tempo shift countdown bar
  ctx.fillStyle = "#142e28";
  ctx.fillRect(cardX + 54, cardY + 50, cardW - 72, 7);
  ctx.fillStyle = timeLeft < 4 ? PALETTE.gold : PALETTE.jadeLight;
  ctx.fillRect(cardX + 54, cardY + 50, (cardW - 72) * (1 - progress), 7);

  ctx.font = "600 10px Segoe UI, sans-serif";
  ctx.textAlign = "right";
  ctx.fillStyle = timeLeft < 4 ? PALETTE.gold : "#87b3a6";
  ctx.fillText(`Next: ${nextTempo.bpm} BPM (${timeLeft.toFixed(1)}s)`, cardX + cardW - 14, cardY + 21);

  // Top-left Level & Chimes Pill
  ctx.fillStyle = "rgba(8, 20, 17, 0.85)";
  ctx.strokeStyle = "#265a4e";
  roundRect(ctx, 18, 14, 240, 48, 9);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.font = "700 13px Segoe UI, sans-serif";
  ctx.fillStyle = PALETTE.jadeLight;
  ctx.fillText(spec.title, 30, 34);

  ctx.font = "600 11px Segoe UI, sans-serif";
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`Chimes: ${state.chimesCollected}/${state.totalChimes}  ·  Sync: ${metronomes.filter((m) => m.synced).length}/${metronomes.length}`, 30, 52);

  // Top-right Counterweight Pressure Pill
  const rightX = CANVAS_WIDTH - 258;
  ctx.fillStyle = "rgba(8, 20, 17, 0.85)";
  ctx.strokeStyle = state.levelNumber === 2 && state.stageCrackPressure > 65 ? PALETTE.dangerRed : "#265a4e";
  roundRect(ctx, rightX, 14, 240, 48, 9);
  ctx.fill();
  ctx.stroke();

  ctx.font = "700 11px Segoe UI, sans-serif";
  if (state.levelNumber === 1) {
    ctx.fillStyle = "#8cb4a7";
    ctx.fillText("COUNTERWEIGHTS: INACTIVE", rightX + 14, 34);
    ctx.font = "600 11px Segoe UI, sans-serif";
    ctx.fillStyle = "#6b9286";
    ctx.fillText("Drag weights or press 1/2 + Q/E", rightX + 14, 51);
  } else {
    const pct = Math.round(state.stageCrackPressure);
    ctx.fillStyle = pct > 70 ? "#ff9288" : PALETTE.ivory;
    ctx.fillText(`STONE CRACK PRESSURE: ${pct}%`, rightX + 14, 33);

    ctx.fillStyle = "#1e2724";
    ctx.fillRect(rightX + 14, 42, 212, 10);
    ctx.fillStyle = pct > 70 ? PALETTE.dangerRed : pct > 40 ? PALETTE.gold : PALETTE.jadeLight;
    ctx.fillRect(rightX + 14, 42, 212 * Math.min(1, pct / 100), 10);
  }

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
