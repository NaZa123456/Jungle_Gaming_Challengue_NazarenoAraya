import { createHmac, createHash } from 'crypto';

export class CrashPoint {
  private constructor(public readonly value: number) {}

  static generate(serverSeed: string, publicSeed: string): CrashPoint {
    const hmac = createHmac('sha256', serverSeed);
    hmac.update(publicSeed);
    const hash = hmac.digest('hex');

    const crashPoint = CrashPoint.hashToCrashPoint(hash);
    return new CrashPoint(crashPoint);
  }

  static verify(serverSeed: string, publicSeed: string, expectedHash: string): boolean {
    const hmac = createHmac('sha256', serverSeed);
    hmac.update(publicSeed);
    const hash = hmac.digest('hex');
    return hash === expectedHash;
  }

  static hashToPublicSeed(serverSeed: string): string {
    return createHash('sha256').update(serverSeed).digest('hex');
  }

  private static hashToCrashPoint(hash: string): number {
    const HOUSE_EDGE = 0.01; // 1% house edge

    const h = parseInt(hash.slice(0, 8), 16);
    const e = Math.pow(2, 32);

    const result = Math.floor((100 * e - h) / (e - h)) / 100;

    // House edge: 1% chance de crash em 1.00x
    if (h % 100 === 0) return 1.0;

    return Math.max(1.0, result);
  }

  toString(): string {
    return this.value.toFixed(2) + 'x';
  }
}