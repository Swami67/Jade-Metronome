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
