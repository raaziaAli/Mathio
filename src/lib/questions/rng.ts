/**
 * Small seeded random number generator (mulberry32).
 * The same seed always produces the same question, which is how a saved
 * assessment can be re-rendered, printed and graded later.
 */
export class Rng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** Float in [0, 1). */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Integer in [min, max], inclusive. */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** Integer in [min, max] that is not zero and not in `exclude`. */
  nonzero(min: number, max: number, exclude: number[] = []): number {
    for (let i = 0; i < 1000; i++) {
      const n = this.int(min, max);
      if (n !== 0 && !exclude.includes(n)) return n;
    }
    throw new Error(`No valid integer in [${min}, ${max}]`);
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }

  shuffle<T>(items: readonly T[]): T[] {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  sign(): 1 | -1 {
    return this.next() < 0.5 ? 1 : -1;
  }
}

/** A fresh random seed for a new question version. */
export function newSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}
