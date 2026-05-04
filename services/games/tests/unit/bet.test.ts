// @ts-ignore
import { describe, it, expect } from 'bun:test';
import { Bet } from '../../src/domain/entities/bet.entity';

describe('Bet Entity', () => {
  const makeBet = () => new Bet('1', 'round1', 'player1', BigInt(1000), 'pending');

  it('should start as pending', () => {
    const bet = makeBet();
    expect(bet.status).toBe('pending');
  });

  it('should cashout correctly', () => {
    const bet = makeBet();
    bet.cashout(2.5);
    expect(bet.status).toBe('won');
    expect(bet.cashoutAt).toBe(2.5);
    expect(bet.getPayout()).toBe(BigInt(2500));
  });

  it('should lose correctly', () => {
    const bet = makeBet();
    bet.lose();
    expect(bet.status).toBe('lost');
    expect(bet.getPayout()).toBe(BigInt(0));
  });

  it('should throw when cashing out a settled bet', () => {
    const bet = makeBet();
    bet.lose();
    expect(() => bet.cashout(2.0)).toThrow('Bet already settled');
  });

  it('should throw when losing a settled bet', () => {
    const bet = makeBet();
    bet.cashout(1.5);
    expect(() => bet.lose()).toThrow('Bet already settled');
  });

  it('should throw when cashout multiplier is zero or negative', () => {
    const bet = makeBet();
    expect(() => bet.cashout(0)).toThrow('Multiplier must be positive');
    expect(() => bet.cashout(-1)).toThrow('Multiplier must be positive');
  });
});