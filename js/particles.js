/**
 * Lightweight particle system for jade resonance sparks,
 * stone fracture debris, and ambient garden lantern motes.
 */

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  clear() {
    this.particles.length = 0;
  }

  spawnBurst(x, y, color, count = 12, speed = 130, gravity = 280) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const mag = speed * (0.45 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag - 25,
        radius: 2 + Math.random() * 3,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85,
        color,
        gravity,
      });
    }
  }

