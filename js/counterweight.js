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
    }

    // Cracks escalate rapidly when nodes are desynced; slowly stabilize when synced
    if (desyncedCount > 0) {
      this.crackLevel = Math.min(100, this.crackLevel + dt * (5.5 + desyncedCount * 7.5));
    } else {
      this.crackLevel = Math.max(10, this.crackLevel - dt * 5.0);
    }

    // Drop glowing fracture shards when stressed
    this.shardCooldown -= dt;
    if (this.crackLevel >= 55 && this.shardCooldown <= 0) {
      this.shardCooldown = this.crackLevel > 80 ? 1.55 : 2.6;
      shards.push({
        x: this.x + this.w * (0.25 + Math.random() * 0.5),
        y: this.y + this.h,
        vy: 120,
        radius: 6,
      });
      if (particles) {
        particles.spawnDebris(this.x + this.w / 2, this.y + this.h, 5);
      }
      if (audio) {
        audio.playStoneCrack();
      }
    }
  }

  render(ctx) {
    ctx.save();

    // Suspension chain from top rail
    ctx.strokeStyle = "#4d5753";
