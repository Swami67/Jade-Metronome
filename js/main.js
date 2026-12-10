import { TEMPO_NOTCHES, PALETTE } from "./config.js";
import { SoundEngine } from "./audio.js";
import { createInitialState } from "./state.js";
import { ParticleSystem } from "./particles.js";
import { SpotlightController } from "./spotlight.js";
import { Player } from "./player.js";
import { buildLevel } from "./levels.js";
import { renderScene } from "./renderer.js";
import { InputController } from "./input.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const btnLevel1 = document.getElementById("btn-level-1");
const btnLevel2 = document.getElementById("btn-level-2");
const btnRestart = document.getElementById("btn-restart");
const btnMute = document.getElementById("btn-mute");

const audio = new SoundEngine();
const particles = new ParticleSystem();
const spotlight = new SpotlightController();

let world = null;

function loadLevel(levelNumber) {
  const level = buildLevel(levelNumber);
  const state = createInitialState(levelNumber);
  state.tempoDuration = level.spec.tempoDuration;
  state.totalChimes = level.chimes.length;

  const seq = level.spec.tempoSequence;
  state.tempoSchedulePos = 0;
  state.tempoIndex = seq[0];
  state.nextTempoIndex = seq[1 % seq.length];

  level.metronomes.forEach((m) => m.setTargetFromMaster(state.tempoIndex, false));
  spotlight.configure(level.spec.spotlight);
  particles.clear();

  const player = new Player(level.spec.spawn.x, level.spec.spawn.y);

  world = {
    state,
    spec: level.spec,
    metronomes: level.metronomes,
    platforms: level.platforms,
    chimes: level.chimes,
    gate: level.gate,
    counterweights: level.counterweights,
    shards: [],
    player,
    particles,
    spotlight,
  };

  btnLevel1.classList.toggle("active", levelNumber === 1);
  btnLevel2.classList.toggle("active", levelNumber === 2);
}

function triggerLose(reason) {
  if (world.state.status !== "playing") return;
  world.state.status = "lost";
  world.state.loseReason = reason;
  audio.playLose();
}

function updateWorld(dt) {
  const { state, spec, metronomes, platforms, chimes, gate, counterweights, shards, player } = world;
  if (state.status !== "playing") return;

  state.elapsed += dt;
  if (state.screenShake > 0) {
    state.screenShake = Math.max(0, state.screenShake - dt * 2.2);
