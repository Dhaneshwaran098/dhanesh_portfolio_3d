/**
 * Continuous motion for the intro. A chain of separately eased tweens stops, or jumps in speed, wherever two of them
 * meet. These curves pass through the same key moments with no break in velocity and never overshoot a key.
 */
export type Key = readonly [time: number, value: number];

/** Monotone cubic interpolation (Fritsch-Carlson). It starts and ends at rest and eases through every turning point. */
export function curve(keys: readonly Key[]) {
  const last = keys.length - 1;
  const slopes = keys.slice(1).map(([time, value], i) => (value - keys[i][1]) / (time - keys[i][0]));
  const tangents = keys.map((_, i) => {
    if (i === 0 || i === last) return 0;
    const before = slopes[i - 1];
    const after = slopes[i];
    if (before * after <= 0) return 0;
    const h0 = keys[i][0] - keys[i - 1][0];
    const h1 = keys[i + 1][0] - keys[i][0];
    const w0 = 2 * h1 + h0;
    const w1 = h1 + 2 * h0;
    return (w0 + w1) / (w0 / before + w1 / after);
  });

  return (time: number) => {
    if (time <= keys[0][0]) return keys[0][1];
    if (time >= keys[last][0]) return keys[last][1];
    let i = 0;
    while (time > keys[i + 1][0]) i += 1;
    const h = keys[i + 1][0] - keys[i][0];
    const s = (time - keys[i][0]) / h;
    const s2 = s * s;
    const s3 = s2 * s;
    return (
      (2 * s3 - 3 * s2 + 1) * keys[i][1] +
      (s3 - 2 * s2 + s) * h * tangents[i] +
      (3 * s2 - 2 * s3) * keys[i + 1][1] +
      (s3 - s2) * h * tangents[i + 1]
    );
  };
}

/** The `burst` value at the moment the panel's erosion front reaches a given order (0..1). */
export const releaseAt = (order: number) => (order < 0.35 ? order * 1.143 : 0.4 + (order - 0.35) * 0.923);

/** Inverse of `releaseAt`: how far the panel has eroded for a given burst, so surface and particles stay in step. */
export const erosionAt = (burst: number) => Math.min(Math.max(burst < 0.4 ? burst / 1.143 : 0.35 + (burst - 0.4) / 0.923, 0), 1);
