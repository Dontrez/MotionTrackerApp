/**
 * compassUtils.js
 *
 * Helpers for turning raw magnetometer samples into a compass heading
 * (0-360 degrees) and a human-readable cardinal direction.
 */

export function getHeading({ x, y }) {
  let angle = Math.atan2(y, x) * (180 / Math.PI);
  angle = angle - 90;
  if (angle < 0) angle += 360;
  return angle;
}

const DIRECTIONS = [
  'N', 'NNE', 'NE', 'ENE',
  'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW',
  'W', 'WNW', 'NW', 'NNW',
];

export function headingToDirection(heading) {
  const index = Math.round(heading / 22.5) % 16;
  return DIRECTIONS[index];
}

export function smoothHeading(previous, next, alpha = 0.15) {
  let diff = next - previous;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  let result = previous + alpha * diff;
  if (result < 0) result += 360;
  if (result >= 360) result -= 360;
  return result;
}
