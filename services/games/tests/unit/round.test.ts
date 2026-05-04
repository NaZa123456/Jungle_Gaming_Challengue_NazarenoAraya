// @ts-ignore
import { describe, it, expect } from 'bun:test';
import { Round } from '../../src/domain/entities/round.entity';

describe('Round Entity', () => {
  const makeRound = (status = 'betting') => new Round(
    '1', status as any, 2.5, 'serverSeed', 'publicSeed', 'hash', new Date()
  );

  it('should start in betting status', () => {
    const round = makeRound();
    expect(round.isBetting()).toBe(true);
  });

  it('should transition from betting to running', () => {
    const round = makeRound();
    round.start();
    expect(round.status).toBe('running');
    expect(round.isRunning()).toBe(true);
  });

  it('should transition from running to crashed', () => {
    const round = makeRound('running');
    round.crash();
    expect(round.status).toBe('crashed');
  });

  it('should throw when starting a non-betting round', () => {
    const round = makeRound('running');
    expect(() => round.start()).toThrow('Round is not in betting phase');
  });

  it('should throw when crashing a non-running round', () => {
    const round = makeRound('betting');
    expect(() => round.crash()).toThrow('Round is not running');
  });

  it('should set startedAt when started', () => {
    const round = makeRound();
    round.start();
    expect(round.startedAt).toBeDefined();
  });

  it('should set crashedAt when crashed', () => {
    const round = makeRound('running');
    round.crash();
    expect(round.crashedAt).toBeDefined();
  });
});