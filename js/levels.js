import { JadeMetronome } from "./metronome.js";
import { TerracePlatform, JadeChime, ShrineGate } from "./platform.js";
import { StoneCounterweight } from "./counterweight.js";

/**
 * Single-screen level blueprints for G1182: Jade Metronome.
 */
export const LEVEL_SPECS = {
  1: {
    number: 1,
    title: "Level 1 · Imperial Courtyard",
    subtitle: "Two-Node Metronome · No Cracking Counterweights",
    tempoDuration: 15,
    tempoSequence: [1, 3, 2, 4, 0],
    spotlight: { active: false },
    spawn: { x: 70, y: 510 },
    metronomes: [
      { id: 0, x: 245, y: 120, initialNotch: 0, targetOffset: 0 },
      { id: 1, x: 875, y: 120, initialNotch: 0, targetOffset: 1 },
    ],
    platforms: [
      { x: 35, y: 555, w: 180, kind: "static" },
      { x: 270, y: 525, w: 135, kind: "cadence", nodeIndex: 0, phaseOffset: 0, floatAmp: 8 },
      { x: 460, y: 490, w: 145, kind: "static" },
      { x: 660, y: 450, w: 135, kind: "cadence", nodeIndex: 1, phaseOffset: 1.2, floatAmp: 8 },
      { x: 850, y: 410, w: 220, kind: "static" },
      { x: 700, y: 345, w: 120, kind: "cadence", nodeIndex: 1, phaseOffset: 2.3, floatAmp: 9 },
      { x: 485, y: 295, w: 155, kind: "static" },
      { x: 295, y: 260, w: 135, kind: "cadence", nodeIndex: 0, phaseOffset: 1.7, floatAmp: 9 },
      { x: 55, y: 225, w: 185, kind: "static" },
    ],
    chimes: [
      { x: 532, y: 452 },
      { x: 562, y: 256 },
    ],
    gate: { x: 95, y: 157 },
    counterweights: [],
  },

  2: {
    number: 2,
    title: "Level 2 · Shadowed Terrace Finale",
    subtitle: "Cracking Counterweights · Rotating Spotlight Cone",
    tempoDuration: 11.5,
    tempoSequence: [2, 4, 1, 3, 0],
    spotlight: {
      active: true,
      originX: 560,
      originY: 112,
      angularSpeed: 0.72,
      halfAngle: 0.45,
    },
    spawn: { x: 75, y: 510 },
    metronomes: [
      { id: 0, x: 245, y: 120, initialNotch: 0, targetOffset: 0 },
      { id: 1, x: 875, y: 120, initialNotch: 1, targetOffset: 2 },
    ],
    platforms: [
      { x: 40, y: 555, w: 165, kind: "static" },
      { x: 265, y: 515, w: 130, kind: "cadence", nodeIndex: 0, phaseOffset: 0.2, floatAmp: 10 },
      { x: 455, y: 515, w: 155, kind: "static" },
      { x: 675, y: 480, w: 125, kind: "cadence", nodeIndex: 1, phaseOffset: 1.5, floatAmp: 10 },
      { x: 865, y: 435, w: 205, kind: "static" },
      { x: 705, y: 365, w: 120, kind: "cadence", nodeIndex: 1, phaseOffset: 2.8, floatAmp: 10 },
      { x: 505, y: 315, w: 135, kind: "cadence", nodeIndex: 0, phaseOffset: 0.9, floatAmp: 10 },
      { x: 300, y: 275, w: 130, kind: "cadence", nodeIndex: 0, phaseOffset: 2.1, floatAmp: 10 },
      { x: 60, y: 235, w: 185, kind: "static" },
    ],
    chimes: [
      { x: 532, y: 476 },
      { x: 975, y: 396 },
    ],
    gate: { x: 100, y: 167 },
    counterweights: [
      { x: 318, y: 365, w: 48, h: 48, axis: "y", minOffset: -45, maxOffset: 50, speed: 1.55, phase: 0 },
      { x: 545, y: 205, w: 50, h: 50, axis: "x", minOffset: -70, maxOffset: 70, speed: 1.7, phase: 1.4 },
      { x: 805, y: 360, w: 48, h: 48, axis: "y", minOffset: -55, maxOffset: 45, speed: 1.85, phase: 2.7 },
    ],
  },
};

export function buildLevel(levelNumber) {
  const spec = LEVEL_SPECS[levelNumber] || LEVEL_SPECS[1];
  const metronomes = spec.metronomes.map((m) => new JadeMetronome(m));
  const platforms = spec.platforms.map((p) => new TerracePlatform(p));
  const chimes = spec.chimes.map((c) => new JadeChime(c.x, c.y));
  const gate = new ShrineGate(spec.gate.x, spec.gate.y);
  const counterweights = spec.counterweights.map((cw) => new StoneCounterweight(cw));

  return {
    spec,
    metronomes,
    platforms,
    chimes,
    gate,
    counterweights,
  };
}
