/**
 * Procedural Web Audio synthesizer for jade metronome clicks,
 * tempo shifts, counterweight fractures, and player feedback.
 */

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _playTone({ freq, endFreq = null, type = "sine", duration = 0.1, gain = 0.08 }) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env);
    env.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playMetronomeTick(nodeIndex, synced) {
    const base = nodeIndex === 0 ? 740 : nodeIndex === 1 ? 622 : 880;
    this._playTone({
      freq: synced ? base : base * 0.72,
      endFreq: synced ? base * 0.92 : base * 0.55,
      type: synced ? "triangle" : "sawtooth",
      duration: 0.065,
      gain: synced ? 0.045 : 0.028,
    });
  }

  playSlideNotch() {
    this._playTone({ freq: 520, endFreq: 780, type: "sine", duration: 0.07, gain: 0.06 });
  }

  playNodeSync() {
    this._playTone({ freq: 587.33, type: "triangle", duration: 0.16, gain: 0.08 });
    setTimeout(() => {
      this._playTone({ freq: 880, type: "triangle", duration: 0.22, gain: 0.08 });
    }, 55);
  }

  playTempoShift() {
    this._playTone({ freq: 293.66, endFreq: 220, type: "sine", duration: 0.35, gain: 0.09 });
  }

  playJump() {
    this._playTone({ freq: 260, endFreq: 490, type: "sine", duration: 0.11, gain: 0.06 });
  }

  playChimePickup() {
    this._playTone({ freq: 659.25, type: "sine", duration: 0.18, gain: 0.09 });
    setTimeout(() => {
      this._playTone({ freq: 987.77, type: "sine", duration: 0.25, gain: 0.09 });
    }, 70);
  }

  playStoneCrack() {
    this._playTone({ freq: 145, endFreq: 52, type: "sawtooth", duration: 0.2, gain: 0.075 });
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this._playTone({ freq: n, type: "triangle", duration: 0.28, gain: 0.09 });
      }, idx * 90);
    });
  }

  playLose() {
    const notes = [329.63, 277.18, 220, 146.83];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this._playTone({ freq: n, type: "sawtooth", duration: 0.22, gain: 0.07 });
      }, idx * 85);
    });
  }
}
