import { MOTION } from '../animation/motion';

/** Full-frame authored dwell, including motion; not a reading-speed estimator.
 * Reduced motion intentionally has no input here: removing movement must not remove reading time.
 * The legacy baseline is a floor at 1x; use a longer value for concepts and formulas.
 */
export function playbackDwellMs(authoredMs?: number, speed = 1): number {
  const base = typeof authoredMs === 'number' && Number.isFinite(authoredMs) ? Math.max(MOTION.dwellMs, authoredMs) : MOTION.dwellMs;
  const factor = Number.isFinite(speed) ? Math.max(speed, 0.25) : 1;
  return Math.max(MOTION.minDurationMs, Math.round(base / factor));
}
