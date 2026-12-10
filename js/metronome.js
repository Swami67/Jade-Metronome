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
