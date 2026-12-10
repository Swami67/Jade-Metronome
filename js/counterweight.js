import { PALETTE } from "./config.js";

/**
 * Moving Cracking Stone Counterweights (Level 2 finale hazard):
 * - Patrol along chain rails (vertical or horizontal).
 * - Accumulate structural cracks faster when metronome nodes are desynced.
 * - Drop falling stone shards under high stress and contribute to stage pressure.
 */
export class StoneCounterweight {
  constructor({
    x,
    y,
    w = 54,
    h = 54,
    axis = "y",
    minOffset = -60,
    maxOffset = 75,
    speed = 1.45,
    phase = 0,
  }) {
    this.anchorX = x;
    this.anchorY = y;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.axis = axis;
    this.minOffset = minOffset;
    this.maxOffset = maxOffset;
    this.speed = speed;
    this.phase = phase;

    this.crackLevel = 15; // 0..100
    this.shardCooldown = 1.8;
  }

  update(dt, elapsed, desyncedCount, shards, particles, audio) {
    const t = (Math.sin(elapsed * this.speed + this.phase) + 1) * 0.5;
    const offset = this.minOffset + t * (this.maxOffset - this.minOffset);

    if (this.axis === "y") {
      this.x = this.anchorX;
      this.y = this.anchorY + offset;
    } else {
      this.x = this.anchorX + offset;
      this.y = this.anchorY;
