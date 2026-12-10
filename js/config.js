/**
 * Central configuration, palette, physics tuning, and tempo presets
 * for G1182: Jade Metronome.
 */

export const CANVAS_WIDTH = 1120;
export const CANVAS_HEIGHT = 640;

export const PHYSICS = {
  gravity: 1320,
  maxFallSpeed: 760,
  moveSpeed: 280,
  groundAccel: 2200,
  airAccel: 1450,
  groundFriction: 2100,
  jumpVelocity: -525,
  coyoteTime: 0.12,
  jumpBuffer: 0.12,
};

export const TEMPO_NOTCHES = [
  { index: 0, bpm: 60, numeral: "I", name: "Largo" },
  { index: 1, bpm: 84, numeral: "II", name: "Adagio" },
  { index: 2, bpm: 108, numeral: "III", name: "Andante" },
