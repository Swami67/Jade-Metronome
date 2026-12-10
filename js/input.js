import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./config.js";

/**
 * Keyboard & mouse input controller:
 * - WASD / Arrows for movement & jump
 * - 1/2/Tab to select jade-tablet metronome node, Q/E or [/] to slide weight
 * - Mouse click & drag directly along any jade-tablet metronome track
 * - R for instant restart, M to mute, Space/Enter to advance on win
 */
export class InputController {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keys = new Set();
    this.left = false;
    this.right = false;
    this._bindEvents();
  }

  _toCanvasCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  _bindEvents() {
    window.addEventListener("keydown", (e) => {
      const code = e.code;
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(code)) {
        e.preventDefault();
      }

      this.keys.add(code);
      this._syncDirections();

      if (code === "Space" || code === "KeyW" || code === "ArrowUp") {
        this.callbacks.onJump(code);
      } else if (code === "Enter") {
        this.callbacks.onAdvance();
      } else if (code === "Digit1") {
        this.callbacks.onSelectNode(0);
      } else if (code === "Digit2") {
        this.callbacks.onSelectNode(1);
      } else if (code === "Tab") {
        this.callbacks.onCycleNode();
