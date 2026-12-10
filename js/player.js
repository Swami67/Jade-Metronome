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
    } else if (this.x + this.w > CANVAS_WIDTH - 10) {
      this.x = CANVAS_WIDTH - 10 - this.w;
      this.vx = 0;
    }

    // Vertical step with platform top-surface & solid resolution
    const prevBottom = this.y + this.h;
    this.y += this.vy * dt;
    this.onGround = false;

    for (const p of platforms) {
      if (!p.solid) continue;
      const overlapX = this.x + this.w > p.x + 2 && this.x < p.x + p.w - 2;
      if (!overlapX) continue;

      // Landing on top surface
      if (this.vy >= 0 && prevBottom <= p.y + 10 && this.y + this.h >= p.y) {
        this.y = p.y - this.h;
        this.vy = 0;
        this.onGround = true;
      } else if (p.kind === "static" && this.vy < 0 && this.y <= p.y + p.h && this.y + this.h > p.y + p.h) {
        // Head bonk only against thick static terraces when jumping upward
        if (prevBottom > p.y + p.h + 4) {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }

    if (Math.abs(this.vx) > 20 && this.onGround) {
      this.walkAnim += dt * 11;
    } else {
      this.walkAnim = 0;
    }

    return this.y > CANVAS_HEIGHT + 30;
  }

  overlapsRect(rx, ry, rw, rh, margin = 3) {
    return (
      this.x + margin < rx + rw &&
      this.x + this.w - margin > rx &&
      this.y + margin < ry + rh &&
      this.y + this.h - margin > ry
    );
  }

  overlapsCircle(cx, cy, r) {
    const closestX = Math.max(this.x, Math.min(cx, this.x + this.w));
    const closestY = Math.max(this.y, Math.min(cy, this.y + this.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
  }

  render(ctx) {
    ctx.save();
    const cx = this.x + this.w / 2;
    const bob = this.onGround ? Math.abs(Math.sin(this.walkAnim)) * 2.5 : 0;

    // Cloak / robe silhouette
    ctx.fillStyle = "#1d6352";
    ctx.strokeStyle = PALETTE.jadeLight;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(this.x + 3, this.y + this.h - bob);
    ctx.lineTo(this.x + 6, this.y + 14 - bob);
    ctx.lineTo(this.x + this.w - 6, this.y + 14 - bob);
    ctx.lineTo(this.x + this.w - 3, this.y + this.h - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold sash
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(this.x + 5, this.y + 22 - bob, this.w - 10, 3.5);

    // Head
    ctx.fillStyle = "#f2dec4";
    ctx.beginPath();
    ctx.arc(cx, this.y + 10 - bob, 7, 0, Math.PI * 2);
    ctx.fill();

    // Conical imperial garden hat
    ctx.fillStyle = "#d9a44b";
    ctx.strokeStyle = "#4f340f";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 14, this.y + 8 - bob);
    ctx.lineTo(cx, this.y - 2 - bob);
    ctx.lineTo(cx + 14, this.y + 8 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyes showing facing direction
    ctx.fillStyle = "#162420";
    ctx.beginPath();
    ctx.arc(cx + this.facing * 3, this.y + 10 - bob, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
