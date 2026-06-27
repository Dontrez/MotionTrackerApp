/**
 * motionUtils.js
 * Helper functions for turning raw accelerometer samples into
 * higher-level events, like step counts.
 */

export function getMagnitude({ x, y, z }) {
  return Math.sqrt(x * x + y * y + z * z);
}

/**
 * Simple peak-detection step counter. Looks for a rise above `threshold`
 * followed by a fall back below it, debounced to avoid double-counting.
 */
export class StepDetector {
  constructor(threshold = 1.2, debounceMs = 300) {
    this.threshold = threshold;
    this.debounceMs = debounceMs;
    this.isAboveThreshold = false;
    this.lastStepTime = 0;
    this.steps = 0;
  }

  addSample(data) {
    const magnitude = getMagnitude(data);
    const now = Date.now();

    if (magnitude > this.threshold && !this.isAboveThreshold) {
      this.isAboveThreshold = true;
      if (now - this.lastStepTime > this.debounceMs) {
        this.steps += 1;
        this.lastStepTime = now;
      }
    } else if (magnitude < this.threshold) {
      this.isAboveThreshold = false;
    }

    return this.steps;
  }

  reset() {
    this.steps = 0;
    this.isAboveThreshold = false;
    this.lastStepTime = 0;
  }
}

/**
 * Detects a "shake" gesture: a sharp spike in acceleration magnitude
 * above a high threshold, debounced so a single shake doesn't fire
 * multiple times.
 */
export class ShakeDetector {
  constructor(threshold = 2.5, debounceMs = 1000, onShake = () => {}) {
    this.threshold = threshold;
    this.debounceMs = debounceMs;
    this.onShake = onShake;
    this.lastShakeTime = 0;
  }

  addSample(data) {
    const magnitude = getMagnitude(data);
    const now = Date.now();

    if (magnitude > this.threshold && now - this.lastShakeTime > this.debounceMs) {
      this.lastShakeTime = now;
      this.onShake();
      return true;
    }
    return false;
  }
}
