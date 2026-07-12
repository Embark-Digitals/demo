/**
 * Deterministic seeded pseudo-randomness for the Demo Data Engine.
 * Same seed + same index → same value, always. No Math.random anywhere.
 */

export const BASE_SEED = 360_2026;

/** 32-bit string hash (FNV-1a). */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 PRNG — small, fast, deterministic. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A reproducible RNG for an entity type + index. */
export function rngFor(kind: string, index: number): () => number {
  return mulberry32(BASE_SEED ^ hashString(kind) ^ Math.imul(index + 1, 0x9e3779b1));
}

export function pick<T>(rnd: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rnd() * arr.length)];
}

export function pickN<T>(rnd: () => number, arr: readonly T[], n: number): T[] {
  const out: T[] = [];
  const used = new Set<number>();
  const count = Math.min(n, arr.length);
  while (out.length < count) {
    const i = Math.floor(rnd() * arr.length);
    if (!used.has(i)) {
      used.add(i);
      out.push(arr[i]);
    }
  }
  return out;
}

export function rangeInt(rnd: () => number, min: number, max: number): number {
  return min + Math.floor(rnd() * (max - min + 1));
}

/** Weighted choice: weights need not sum to 1. */
export function weighted<T>(rnd: () => number, entries: readonly [T, number][]): T {
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let roll = rnd() * total;
  for (const [value, w] of entries) {
    roll -= w;
    if (roll <= 0) return value;
  }
  return entries[entries.length - 1][0];
}
