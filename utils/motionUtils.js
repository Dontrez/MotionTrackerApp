/**
 * motionUtils.js
 * Helper functions for working with raw accelerometer samples.
 */

/**
 * Calculates the magnitude (length) of the 3D acceleration vector.
 * @param {{x: number, y: number, z: number}} data
 * @returns {number}
 */
export function getMagnitude({ x, y, z }) {
  return Math.sqrt(x * x + y * y + z * z);
}
