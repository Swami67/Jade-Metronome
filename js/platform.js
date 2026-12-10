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
