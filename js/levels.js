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
