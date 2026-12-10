import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./config.js";

/**
 * Rotating Spotlight Cone visibility mask (Level 2):
 * Sweeps a bright lantern cone across the imperial terrace while restricting
 * surrounding stage visibility to deep shadow.
 */
export class SpotlightController {
  constructor() {
    this.active = false;
    this.originX = CANVAS_WIDTH / 2;
    this.originY = 92;
    this.angle = Math.PI * 0.5;
    this.angularSpeed = 0.68;
    this.halfAngle = 0.44;
    this.range = 860;

    this.maskCanvas = document.createElement("canvas");
    this.maskCanvas.width = CANVAS_WIDTH;
    this.maskCanvas.height = CANVAS_HEIGHT;
    this.maskCtx = this.maskCanvas.getContext("2d");
  }

  configure({ active, originX = CANVAS_WIDTH / 2, originY = 92, angularSpeed = 0.68, halfAngle = 0.44 }) {
    this.active = active;
    this.originX = originX;
    this.originY = originY;
    this.angularSpeed = angularSpeed;
    this.halfAngle = halfAngle;
    this.angle = Math.PI * 0.5;
  }

  update(dt) {
    if (!this.active) return;
    this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
  }

  isPointLit(px, py) {
    if (!this.active) return true;
    const dx = px - this.originX;
    const dy = py - this.originY;
    const dist = Math.hypot(dx, dy);
    if (dist > this.range) return false;
    let diff = Math.atan2(dy, dx) - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) <= this.halfAngle;
  }

  renderOverlay(ctx, player, metronomes, gate) {
    if (!this.active) return;

    const mctx = this.maskCtx;
    mctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Deep night shadow blanket
    mctx.globalCompositeOperation = "source-over";
    mctx.fillStyle = "rgba(3, 9, 8, 0.92)";
    mctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Cut out spotlight cone + small tactical glints
    mctx.globalCompositeOperation = "destination-out";

    const x1 = this.originX + Math.cos(this.angle - this.halfAngle) * this.range;
    const y1 = this.originY + Math.sin(this.angle - this.halfAngle) * this.range;
    const x2 = this.originX + Math.cos(this.angle + this.halfAngle) * this.range;
    const y2 = this.originY + Math.sin(this.angle + this.halfAngle) * this.range;

    const coneGrad = mctx.createRadialGradient(
      this.originX,
      this.originY,
      20,
      this.originX,
      this.originY,
      this.range
    );
    coneGrad.addColorStop(0, "rgba(255, 255, 255, 1)");
    coneGrad.addColorStop(0.75, "rgba(255, 255, 255, 0.94)");
    coneGrad.addColorStop(1, "rgba(255, 255, 255, 0.25)");

    mctx.fillStyle = coneGrad;
    mctx.beginPath();
    mctx.moveTo(this.originX, this.originY);
    mctx.lineTo(x1, y1);
    mctx.arc(this.originX, this.originY, this.range, this.angle - this.halfAngle, this.angle + this.halfAngle);
    mctx.closePath();
    mctx.fill();

    // Small personal lantern aura around player so footing stays readable
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    const pGrad = mctx.createRadialGradient(px, py, 10, px, py, 68);
    pGrad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    pGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    mctx.fillStyle = pGrad;
    mctx.beginPath();
    mctx.arc(px, py, 68, 0, Math.PI * 2);
    mctx.fill();

    // Faint jewel glints on metronome tablets & shrine gate
    for (const m of metronomes) {
      const mGrad = mctx.createRadialGradient(m.x, m.y, 10, m.x, m.y, 85);
      mGrad.addColorStop(0, "rgba(255, 255, 255, 0.55)");
      mGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      mctx.fillStyle = mGrad;
      mctx.beginPath();
      mctx.arc(m.x, m.y, 85, 0, Math.PI * 2);
      mctx.fill();
    }

    if (gate) {
      const gx = gate.x + gate.w / 2;
      const gy = gate.y + gate.h / 2;
      const gGrad = mctx.createRadialGradient(gx, gy, 8, gx, gy, 55);
      gGrad.addColorStop(0, "rgba(255, 255, 255, 0.45)");
      gGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      mctx.fillStyle = gGrad;
      mctx.beginPath();
      mctx.arc(gx, gy, 55, 0, Math.PI * 2);
      mctx.fill();
    }

    // Composite shadow mask onto main stage
    ctx.drawImage(this.maskCanvas, 0, 0);

    // Subtle warm golden volumetric beam edge + lantern fixture
    ctx.save();
    ctx.fillStyle = "rgba(244, 210, 130, 0.08)";
    ctx.beginPath();
    ctx.moveTo(this.originX, this.originY);
    ctx.lineTo(x1, y1);
    ctx.arc(this.originX, this.originY, this.range, this.angle - this.halfAngle, this.angle + this.halfAngle);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f4d38a";
    ctx.strokeStyle = "#7a581f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.originX, this.originY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
