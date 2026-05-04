// @ts-ignore
import { describe, it, expect } from 'bun:test';
import { createHmac } from 'crypto';
import { CrashPoint } from '../../src/domain/value-objects/crash-point.vo';

describe('CrashPoint (Provably Fair)', () => {
  it('should generate a crash point >= 1.0', () => {
    const cp = CrashPoint.generate('serverSeed123', 'publicSeed123');
    expect(cp.value).toBeGreaterThanOrEqual(1.0);
  });

  it('should be deterministic', () => {
    const cp1 = CrashPoint.generate('seed', 'public');
    const cp2 = CrashPoint.generate('seed', 'public');
    expect(cp1.value).toBe(cp2.value);
  });

  it('should verify correctly', () => {
    const serverSeed = 'myServerSeed';
    const publicSeed = CrashPoint.hashToPublicSeed(serverSeed);
    const hmac = createHmac('sha256', serverSeed).update(publicSeed).digest('hex');
    expect(CrashPoint.verify(serverSeed, publicSeed, hmac)).toBe(true);
  });

  it('should fail verification with wrong seed', () => {
    expect(CrashPoint.verify('wrongSeed', 'publicSeed', 'wrongHash')).toBe(false);
  });

  it('should generate different crash points for different seeds', () => {
    const cp1 = CrashPoint.generate('seed1', 'public1');
    const cp2 = CrashPoint.generate('seed2', 'public2');
    expect(cp1.value).not.toBe(cp2.value);
  });
});