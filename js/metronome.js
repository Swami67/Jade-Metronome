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
