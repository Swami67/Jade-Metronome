import { NODE_COLORS, TEMPO_NOTCHES, PALETTE } from "./config.js";

/**
 * Jade-Tablet Metronome Assembly:
 * Players slide the brass/jade pendulum weight along 5 calibrated tempo notches
 * to match shifting terrace tempos and lock linked platform cadences.
 */
export class JadeMetronome {
  constructor({ id, x, y, width = 230, initialNotch = 0, targetOffset = 0 }) {
    this.id = id;
    this.x = x; // center x
    this.y = y; // center y
    this.width = width;
    this.height = 56;
    this.trackPadding = 26;
    this.notchIndex = initialNotch;
    this.sliderNorm = initialNotch / (TEMPO_NOTCHES.length - 1);
    this.targetOffset = targetOffset;
    this.targetNotchIndex = 0;

    this.beatPhase = 0;
    this.pendulumAngle = 0;
    this.synced = false;
    this.justSyncedFlash = 0;
    this.graceTimer = 0;
    this.hovered = false;
  }

  get colorSpec() {
    return NODE_COLORS[this.id % NODE_COLORS.length];
  }

  get currentTempo() {
    return TEMPO_NOTCHES[this.notchIndex];
  }

  get targetTempo() {
    return TEMPO_NOTCHES[this.targetNotchIndex];
  }

  get trackLeft() {
    return this.x - this.width / 2 + this.trackPadding;
  }

  get trackRight() {
    return this.x + this.width / 2 - this.trackPadding;
  }

  get trackSpan() {
    return this.trackRight - this.trackLeft;
  }

  get weightX() {
    return this.trackLeft + this.sliderNorm * this.trackSpan;
  }

  get weightY() {
    return this.y + 4;
  }

  setTargetFromMaster(masterTempoIndex, applyGrace = false) {
    this.targetNotchIndex = (masterTempoIndex + this.targetOffset) % TEMPO_NOTCHES.length;
    if (applyGrace) {
      this.graceTimer = 1.65;
    }
  }

  stepNotch(delta, audio) {
    const next = Math.max(0, Math.min(TEMPO_NOTCHES.length - 1, this.notchIndex + delta));
    if (next !== this.notchIndex) {
      this.notchIndex = next;
      if (audio) audio.playSlideNotch();
      return true;
    }
    return false;
  }

  setFromPointerX(canvasX, audio) {
    const norm = Math.max(0, Math.min(1, (canvasX - this.trackLeft) / this.trackSpan));
    this.sliderNorm = norm;
    const nearest = Math.round(norm * (TEMPO_NOTCHES.length - 1));
    if (nearest !== this.notchIndex) {
      this.notchIndex = nearest;
      if (audio) audio.playSlideNotch();
    }
  }

  hitTest(canvasX, canvasY) {
    const pad = 16;
    return (
      canvasX >= this.x - this.width / 2 - pad &&
      canvasX <= this.x + this.width / 2 + pad &&
      canvasY >= this.y - this.height / 2 - pad &&
      canvasY <= this.y + this.height / 2 + pad + 20
    );
  }

  update(dt, isDragging, audio) {
    if (!isDragging) {
      const targetNorm = this.notchIndex / (TEMPO_NOTCHES.length - 1);
      const diff = targetNorm - this.sliderNorm;
      this.sliderNorm += diff * Math.min(1, dt * 18);
    }

    if (this.graceTimer > 0) {
      this.graceTimer = Math.max(0, this.graceTimer - dt);
    }

    const wasSynced = this.synced;
    this.synced = this.notchIndex === this.targetNotchIndex;
    if (this.synced && !wasSynced) {
      this.justSyncedFlash = 0.65;
      if (audio) audio.playNodeSync();
    }

    if (this.justSyncedFlash > 0) {
      this.justSyncedFlash = Math.max(0, this.justSyncedFlash - dt);
    }

    const prevPhase = this.beatPhase;
    const beatsPerSec = this.currentTempo.bpm / 60;
    this.beatPhase = (this.beatPhase + beatsPerSec * dt) % 1;
    this.pendulumAngle = Math.sin(this.beatPhase * Math.PI * 2) * 0.48;

    const beatFired = this.beatPhase < prevPhase;
    if (beatFired && audio) {
      audio.playMetronomeTick(this.id, this.synced);
    }
    return beatFired;
  }

  render(ctx, isSelected) {
    const spec = this.colorSpec;
    const left = this.x - this.width / 2;
    const top = this.y - this.height / 2;

    ctx.save();

    // Soft resonance aura
    if (this.synced || isSelected) {
      ctx.shadowColor = this.synced ? spec.primary : PALETTE.gold;
      ctx.shadowBlur = this.synced ? 18 : 10;
    }

    // Carved jade tablet body
    const grad = ctx.createLinearGradient(left, top, left, top + this.height);
    grad.addColorStop(0, "#19483e");
    grad.addColorStop(0.5, "#10322b");
    grad.addColorStop(1, "#0a211c");
    ctx.fillStyle = grad;
    this._roundRect(ctx, left, top, this.width, this.height, 10);
    ctx.fill();

    ctx.shadowBlur = 0;

    // Tablet border (gold when selected, jade when synced, crimson tint when desynced)
    ctx.lineWidth = isSelected ? 2.5 : 1.75;
    ctx.strokeStyle = isSelected
      ? PALETTE.gold
      : this.synced
      ? spec.primary
      : "rgba(224, 90, 79, 0.75)";
    this._roundRect(ctx, left, top, this.width, this.height, 10);
    ctx.stroke();

    // Header label inside tablet
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = spec.primary;
    ctx.fillText(spec.label.toUpperCase(), left + 12, top + 16);

    ctx.textAlign = "right";
    ctx.fillStyle = this.synced ? "#8ff5d4" : "#f5a59d";
    ctx.fillText(
      this.synced ? `${this.currentTempo.bpm} BPM · SYNC` : `${this.currentTempo.bpm} → ${this.targetTempo.bpm}`,
      left + this.width - 12,
      top + 16
    );

    // Carved track groove
    const trackY = this.weightY;
    ctx.strokeStyle = "#061411";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(this.trackLeft, trackY);
    ctx.lineTo(this.trackRight, trackY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(92, 224, 184, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.trackLeft, trackY);
    ctx.lineTo(this.trackRight, trackY);
    ctx.stroke();

    // Calibrated tempo notches & target halo
    for (let i = 0; i < TEMPO_NOTCHES.length; i++) {
      const nx = this.trackLeft + (i / (TEMPO_NOTCHES.length - 1)) * this.trackSpan;
      const isTarget = i === this.targetNotchIndex;

      if (isTarget) {
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() * 0.008);
        ctx.strokeStyle = `rgba(234, 182, 92, ${pulse})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(nx, trackY, 11, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isTarget ? PALETTE.gold : "#487c6e";
      ctx.beginPath();
      ctx.arc(nx, trackY, isTarget ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "600 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = isTarget ? PALETTE.gold : "#7ba69a";
      ctx.fillText(TEMPO_NOTCHES[i].numeral, nx, trackY + 18);
    }

    // Swinging pendulum arm anchored at sliding weight
    const wx = this.weightX;
    const wy = this.weightY;
    const armLen = 30;
    const bobX = wx + Math.sin(this.pendulumAngle) * armLen;
    const bobY = wy + Math.cos(this.pendulumAngle) * armLen;

    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    ctx.fillStyle = this.synced ? spec.primary : PALETTE.gold;
    ctx.beginPath();
    ctx.arc(bobX, bobY, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Sliding brass & jade pendulum weight collar
    ctx.fillStyle = this.hovered || isSelected ? "#ffe09a" : PALETTE.gold;
    ctx.strokeStyle = "#1d1407";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wy, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.synced ? spec.primary : "#234a40";
    ctx.beginPath();
    ctx.arc(wx, wy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Flash ring on fresh sync
    if (this.justSyncedFlash > 0) {
      ctx.strokeStyle = `rgba(92, 224, 184, ${this.justSyncedFlash})`;
      ctx.lineWidth = 3;
      this._roundRect(ctx, left - 4, top - 4, this.width + 8, this.height + 8, 12);
      ctx.stroke();
    }

    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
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
}
