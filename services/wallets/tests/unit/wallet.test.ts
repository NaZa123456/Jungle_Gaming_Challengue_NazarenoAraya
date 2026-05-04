// @ts-ignore
import { describe, it, expect } from 'bun:test';
import { Wallet } from '../../src/domain/entities/wallet.entity';

describe('Wallet Entity', () => {
  it('should start with correct balance', () => {
    const wallet = new Wallet('1', 'player1', BigInt(0));
    expect(wallet.getBalance()).toBe(BigInt(0));
  });

  it('should credit correctly', () => {
    const wallet = new Wallet('1', 'player1', BigInt(0));
    wallet.credit(BigInt(100));
    expect(wallet.getBalance()).toBe(BigInt(100));
  });

  it('should debit correctly', () => {
    const wallet = new Wallet('1', 'player1', BigInt(500));
    wallet.debit(BigInt(200));
    expect(wallet.getBalance()).toBe(BigInt(300));
  });

  it('should throw on insufficient funds', () => {
    const wallet = new Wallet('1', 'player1', BigInt(50));
    expect(() => wallet.debit(BigInt(100))).toThrow('Insufficient funds');
  });

  it('should never go negative', () => {
    const wallet = new Wallet('1', 'player1', BigInt(0));
    expect(() => wallet.debit(BigInt(1))).toThrow();
  });

  it('should throw when crediting zero or negative', () => {
    const wallet = new Wallet('1', 'player1', BigInt(100));
    expect(() => wallet.credit(BigInt(0))).toThrow('Amount must be positive');
    expect(() => wallet.credit(BigInt(-1))).toThrow('Amount must be positive');
  });

  it('should throw when debiting zero or negative', () => {
    const wallet = new Wallet('1', 'player1', BigInt(100));
    expect(() => wallet.debit(BigInt(0))).toThrow('Amount must be positive');
  });

  it('should handle multiple operations correctly', () => {
    const wallet = new Wallet('1', 'player1', BigInt(1000));
    wallet.credit(BigInt(500));
    wallet.debit(BigInt(200));
    expect(wallet.getBalance()).toBe(BigInt(1300));
  });
});