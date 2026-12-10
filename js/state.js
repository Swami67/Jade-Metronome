/**
 * Custom runtime state variables for levels, tempo cycles,
 * win/lose status, and stage counterweight pressure.
 */

export function createInitialState(levelNumber = 1) {
  return {
    levelNumber,
    status: "playing", // "playing" | "won" | "lost" | "paused"
    loseReason: "",
    elapsed: 0,
    tempoIndex: 0,
    nextTempoIndex: 1,
    tempoTimer: 0,
    tempoDuration: 15,
    tempoCueTimer: 0,
    tempoSchedulePos: 0,
    selectedNodeIndex: 0,
    chimesCollected: 0,
    totalChimes: 0,
    stageCrackPressure: 0, // 0..100 (Level 2 counterweight overwhelm gauge)
    screenShake: 0,
    syncStreakTime: 0,
    draggingNodeIndex: -1,
    masterBeatPhase: 0,
  };
}
