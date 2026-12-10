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
  }

  // Shifting imperial tempo timer
  const masterBpm = TEMPO_NOTCHES[state.tempoIndex].bpm;
  state.masterBeatPhase = (state.masterBeatPhase + (masterBpm / 60) * dt) % 1;
  state.tempoTimer += dt;

  if (state.tempoTimer >= state.tempoDuration) {
    state.tempoTimer -= state.tempoDuration;
    const seq = spec.tempoSequence;
    state.tempoSchedulePos = (state.tempoSchedulePos + 1) % seq.length;
    state.tempoIndex = seq[state.tempoSchedulePos];
    state.nextTempoIndex = seq[(state.tempoSchedulePos + 1) % seq.length];

    metronomes.forEach((m) => m.setTargetFromMaster(state.tempoIndex, true));
    audio.playTempoShift();
    state.screenShake = Math.max(state.screenShake, 0.25);
  }

  // Update metronomes
  metronomes.forEach((m, idx) => {
    const isDragging = state.draggingNodeIndex === idx;
    m.update(dt, isDragging, audio);
  });

  // Update cadence platforms
  for (const p of platforms) {
    p.update(dt, metronomes, state.elapsed);
  }

  // Update player
  const fell = player.update(dt, input, platforms, audio);
  if (fell) {
    triggerLose("Fell into the misty terrace abyss.");
    return;
  }

  // Chime collection
  for (const c of chimes) {
    if (!c.collected && player.overlapsCircle(c.x, c.y, c.radius + 4)) {
      c.collected = true;
      state.chimesCollected += 1;
      particles.spawnBurst(c.x, c.y, PALETTE.jadeLight, 16, 145);
      audio.playChimePickup();
    }
  }

  // Level 2: Moving cracking stone counterweights & falling shards
  const desyncedCount = metronomes.filter((m) => !m.synced).length;
  if (counterweights.length > 0) {
    for (const cw of counterweights) {
      cw.update(dt, state.elapsed, desyncedCount, shards, particles, audio);
      if (player.overlapsRect(cw.x, cw.y, cw.w, cw.h, 4)) {
        particles.spawnDebris(player.x + player.w / 2, player.y + player.h / 2, 14);
        triggerLose("Crushed by a moving stone counterweight.");
        return;
      }
    }

    // Overall stage counterweight pressure
    if (desyncedCount > 0) {
      state.stageCrackPressure = Math.min(100, state.stageCrackPressure + dt * (2.6 + desyncedCount * 3.1));
      if (state.stageCrackPressure >= 100) {
        state.screenShake = 1;
        triggerLose("Cracking stone counterweights overwhelmed the stage.");
        return;
      }
    } else {
      state.stageCrackPressure = Math.max(0, state.stageCrackPressure - dt * 3.8);
    }

    // Update falling shards
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.vy += 420 * dt;
      s.y += s.vy * dt;
      if (player.overlapsCircle(s.x, s.y, s.radius)) {
        particles.spawnDebris(s.x, s.y, 10);
        triggerLose("Struck by falling stone counterweight debris.");
        return;
      }
      if (s.y > 650) {
        shards.splice(i, 1);
      }
    }
  }

  // Spotlight sweep (Level 2)
  spotlight.update(dt);

  // Particles
  particles.update(dt);

  // Shrine win check
  if (gate.isUnlocked(state, metronomes) && player.overlapsRect(gate.x, gate.y, gate.w, gate.h, 4)) {
    state.status = "won";
    particles.spawnBurst(gate.x + gate.w / 2, gate.y + gate.h / 2, PALETTE.gold, 28, 180);
    audio.playWin();
  }
}

const input = new InputController(canvas, {
  onJump: (code) => {
    audio.unlock();
    if (world.state.status === "won" && code === "Space") {
      if (world.state.levelNumber === 1) loadLevel(2);
      return;
    }
    if (world.state.status === "playing") {
      world.player.queueJump();
    }
  },
  onAdvance: () => {
    audio.unlock();
    if (world.state.status === "won" && world.state.levelNumber === 1) {
      loadLevel(2);
    }
  },
  onSelectNode: (idx) => {
    audio.unlock();
    if (world.state.status === "won" && idx === 0 && world.state.levelNumber === 2) {
      loadLevel(1);
      return;
    }
    if (idx < world.metronomes.length) {
      world.state.selectedNodeIndex = idx;
    }
  },
  onCycleNode: () => {
    audio.unlock();
    world.state.selectedNodeIndex = (world.state.selectedNodeIndex + 1) % world.metronomes.length;
  },
  onSlideNode: (delta) => {
    audio.unlock();
    if (world.state.status !== "playing") return;
    const node = world.metronomes[world.state.selectedNodeIndex];
    if (node) {
      node.stepNotch(delta, audio);
    }
  },
  onRestart: () => {
    audio.unlock();
    loadLevel(world.state.levelNumber);
  },
  onToggleMute: () => {
    audio.unlock();
    const muted = audio.toggleMute();
    btnMute.textContent = muted ? "Sound: Off [M]" : "Sound: On [M]";
  },
  onTogglePause: () => {
    if (world.state.status === "playing") {
      world.state.status = "paused";
    } else if (world.state.status === "paused") {
      world.state.status = "playing";
    }
  },
  onPointerDown: (x, y) => {
    audio.unlock();
    if (world.state.status !== "playing") return;
    world.metronomes.forEach((m, idx) => {
      if (m.hitTest(x, y)) {
        world.state.selectedNodeIndex = idx;
        world.state.draggingNodeIndex = idx;
        m.setFromPointerX(x, audio);
      }
    });
  },
  onPointerMove: (x, y) => {
    if (world.state.draggingNodeIndex >= 0) {
      const m = world.metronomes[world.state.draggingNodeIndex];
      if (m) m.setFromPointerX(x, audio);
    } else {
      world.metronomes.forEach((m) => {
        m.hovered = m.hitTest(x, y);
      });
    }
  },
  onPointerUp: () => {
    world.state.draggingNodeIndex = -1;
  },
});

btnLevel1.addEventListener("click", () => {
  audio.unlock();
  loadLevel(1);
});

btnLevel2.addEventListener("click", () => {
  audio.unlock();
  loadLevel(2);
});

btnRestart.addEventListener("click", () => {
  audio.unlock();
  loadLevel(world.state.levelNumber);
});

btnMute.addEventListener("click", () => {
  audio.unlock();
  const muted = audio.toggleMute();
  btnMute.textContent = muted ? "Sound: Off [M]" : "Sound: On [M]";
});

// Expose state hook for automated browser inspection
window.__JADE_METRONOME__ = {
  getWorld: () => world,
  loadLevel,
};

loadLevel(1);

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  updateWorld(dt);
  renderScene(ctx, world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
