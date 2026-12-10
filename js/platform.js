import { NODE_COLORS, PALETTE } from "./config.js";

/**
 * Terrace platforms:
 * - "static": carved imperial stone ledges (always solid)
 * - "cadence": jade-resonant slabs bound to a metronome node;
 *   solid and steady when synced, pulsing/phasing out of cadence when desynced.
 */
export class TerracePlatform {
  constructor({
    x,
    y,
    w,
    h = 20,
    kind = "static",
    nodeIndex = 0,
    phaseOffset = 0,
    floatAmp = 0,
  }) {
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.kind = kind;
    this.nodeIndex = nodeIndex;
    this.phaseOffset = phaseOffset;
    this.floatAmp = floatAmp;

    this.solid = true;
    this.opacity = 1;
    this.desyncCycle = 0;
  }

  update(dt, metronomes, elapsed) {
    if (this.kind === "static") {
      this.solid = true;
      this.opacity = 1;
      return;
    }

    const node = metronomes[this.nodeIndex];
    if (!node) return;

    if (node.synced || node.graceTimer > 0) {
      this.solid = true;
      this.opacity = 1;
      this.y = this.baseY;
    } else {
      // Desynced cadence: platform oscillates out of phase and turns non-solid half the cycle
      const speed = (node.currentTempo.bpm / 60) * Math.PI;
      const wave = Math.sin(elapsed * speed + this.phaseOffset);
      this.solid = wave > -0.1;
      this.opacity = this.solid ? 0.68 : 0.18;
      this.y = this.baseY + Math.sin(elapsed * speed * 1.4 + this.phaseOffset) * Math.max(8, this.floatAmp);
    }
  }

  render(ctx) {
    ctx.save();
    ctx.globalAlpha = this.opacity;

    if (this.kind === "static") {
      const grad = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.h);
      grad.addColorStop(0, "#5e6a65");
      grad.addColorStop(0.35, "#3d4743");
      grad.addColorStop(1, "#232a27");
      ctx.fillStyle = grad;
      ctx.fillRect(this.x, this.y, this.w, this.h);

      // Carved imperial stone top trim
      ctx.fillStyle = "#87948e";
      ctx.fillRect(this.x, this.y, this.w, 4);
      ctx.strokeStyle = "#141a18";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.x, this.y, this.w, this.h);

      // Subtle masonry joints
      ctx.strokeStyle = "rgba(17, 24, 22, 0.55)";
      for (let sx = this.x + 36; sx < this.x + this.w - 10; sx += 36) {
        ctx.beginPath();
        ctx.moveTo(sx, this.y + 4);
        ctx.lineTo(sx, this.y + this.h);
        ctx.stroke();
      }
    } else {
      const spec = NODE_COLORS[this.nodeIndex % NODE_COLORS.length];
      if (this.solid) {
        const grad = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.h);
        grad.addColorStop(0, spec.primary);
        grad.addColorStop(0.25, spec.secondary);
        grad.addColorStop(1, "#0b221d");
        ctx.fillStyle = grad;
        ctx.fillRect(this.x, this.y, this.w, this.h);

        ctx.strokeStyle = spec.primary;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.w, this.h);

        // Node badge pips
        ctx.fillStyle = spec.primary;
        const pips = this.nodeIndex + 1;
        for (let i = 0; i < pips; i++) {
          ctx.beginPath();
          ctx.arc(this.x + 12 + i * 10, this.y + this.h / 2 + 1, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = PALETTE.dangerRed;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.w, this.h);
      }
    }

    ctx.restore();
  }
}

/**
 * Collectible Resonance Chime placed on the terrace.
 */
export class JadeChime {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 13;
    this.collected = false;
  }

  render(ctx, elapsed) {
    if (this.collected) return;
    const bob = Math.sin(elapsed * 3.2 + this.x * 0.02) * 5;
    const cy = this.y + bob;

    ctx.save();
    ctx.shadowColor = PALETTE.jadeLight;
    ctx.shadowBlur = 14;

    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(this.x, cy - 11, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Bell / chime body
    ctx.fillStyle = PALETTE.jadeLight;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x - 10, cy + 7);
    ctx.quadraticCurveTo(this.x - 8, cy - 8, this.x, cy - 10);
    ctx.quadraticCurveTo(this.x + 8, cy - 8, this.x + 10, cy + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#10322b";
    ctx.beginPath();
    ctx.arc(this.x, cy + 1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Imperial Pagoda Shrine Goal Gate.
 */
export class ShrineGate {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 54;
    this.h = 68;
  }

  isUnlocked(state, metronomes) {
    const allSynced = metronomes.every((m) => m.synced);
    return state.chimesCollected >= state.totalChimes && allSynced;
  }

  render(ctx, unlocked, elapsed, state, metronomes) {
    ctx.save();
    const cx = this.x + this.w / 2;

    // Pillars
    ctx.fillStyle = "#4d231d";
    ctx.fillRect(this.x + 5, this.y + 14, 8, this.h - 14);
    ctx.fillRect(this.x + this.w - 13, this.y + 14, 8, this.h - 14);

    // Pagoda eaves roof
    ctx.fillStyle = unlocked ? PALETTE.jadeMid : "#394641";
    ctx.strokeStyle = unlocked ? PALETTE.gold : "#6c7a74";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x - 10, this.y + 16);
    ctx.quadraticCurveTo(cx, this.y - 6, this.x + this.w + 10, this.y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner portal glow
    if (unlocked) {
      const pulse = 0.65 + 0.35 * Math.sin(elapsed * 5);
      ctx.fillStyle = `rgba(92, 224, 184, ${0.35 + pulse * 0.3})`;
      ctx.fillRect(this.x + 13, this.y + 18, this.w - 26, this.h - 18);
      ctx.shadowColor = PALETTE.jadeLight;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = PALETTE.jadeLight;
      ctx.strokeRect(this.x + 13, this.y + 18, this.w - 26, this.h - 18);
    } else {
      ctx.fillStyle = "rgba(10, 18, 16, 0.7)";
      ctx.fillRect(this.x + 13, this.y + 18, this.w - 26, this.h - 18);
    }

    // Status prompt above gate
    ctx.shadowBlur = 0;
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    if (unlocked) {
      ctx.fillStyle = PALETTE.jadeLight;
      ctx.fillText("SHRINE OPEN", cx, this.y - 8);
    } else if (state.chimesCollected < state.totalChimes) {
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(`CHIMES ${state.chimesCollected}/${state.totalChimes}`, cx, this.y - 8);
    } else if (!metronomes.every((m) => m.synced)) {
      ctx.fillStyle = PALETTE.dangerRed;
      ctx.fillText("SYNC METRONOMES", cx, this.y - 8);
    }

    ctx.restore();
  }
}
