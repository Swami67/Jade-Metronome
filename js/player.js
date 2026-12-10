import { CANVAS_WIDTH, CANVAS_HEIGHT, PHYSICS, PALETTE } from "./config.js";

/**
 * Imperial Garden Courier sprite with responsive platformer physics,
 * coyote time, jump buffering, and entity/hazard collisions.
 */
export class Player {
  constructor(x, y) {
    this.w = 26;
    this.h = 36;
    this.reset(x, y);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.walkAnim = 0;
  }

  queueJump() {
    this.jumpBufferTimer = PHYSICS.jumpBuffer;
  }

  update(dt, input, platforms, audio) {
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (moveDir !== 0) {
      this.facing = moveDir;
      const accel = this.onGround ? PHYSICS.groundAccel : PHYSICS.airAccel;
      this.vx += moveDir * accel * dt;
      this.vx = Math.max(-PHYSICS.moveSpeed, Math.min(PHYSICS.moveSpeed, this.vx));
    } else if (this.onGround) {
      const drop = PHYSICS.groundFriction * dt;
      if (Math.abs(this.vx) <= drop) this.vx = 0;
      else this.vx -= Math.sign(this.vx) * drop;
    } else {
      this.vx *= Math.pow(0.88, dt * 60);
    }

    if (this.onGround) {
      this.coyoteTimer = PHYSICS.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = PHYSICS.jumpVelocity;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      if (audio) audio.playJump();
    }

    this.vy = Math.min(PHYSICS.maxFallSpeed, this.vy + PHYSICS.gravity * dt);

    // Horizontal step
    this.x += this.vx * dt;
    if (this.x < 10) {
      this.x = 10;
      this.vx = 0;
