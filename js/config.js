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
  { index: 3, bpm: 132, numeral: "IV", name: "Allegro" },
  { index: 4, bpm: 156, numeral: "V", name: "Presto" },
];

export const PALETTE = {
  skyTop: "#071312",
  skyMid: "#0d221f",
  skyHorizon: "#16352f",
  moonGlow: "#f3e6bd",
  jadeLight: "#5ce0b8",
  jadeMid: "#2c8c72",
  jadeDark: "#113830",
  amberLight: "#f4c368",
  amberMid: "#c78b33",
  gold: "#eab65c",
  stoneLight: "#8a9691",
  stoneMid: "#525d59",
  stoneDark: "#2b3330",
  crackGlow: "#ff6b4a",
  dangerRed: "#e05a4f",
  ivory: "#eef6f2",
};

export const NODE_COLORS = [
  {
    id: 0,
    label: "Node I · Celadon",
    primary: "#5ce0b8",
    secondary: "#1e6e59",
    glow: "rgba(92, 224, 184, 0.38)",
  },
  {
    id: 1,
    label: "Node II · Amber",
    primary: "#f4c368",
    secondary: "#8c5c19",
    glow: "rgba(244, 195, 104, 0.38)",
  },
  {
    id: 2,
    label: "Node III · Lotus",
    primary: "#7dc8ff",
    secondary: "#245c8a",
    glow: "rgba(125, 200, 255, 0.38)",
  },
];
