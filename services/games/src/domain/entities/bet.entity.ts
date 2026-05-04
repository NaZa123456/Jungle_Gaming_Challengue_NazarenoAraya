export type BetStatus = 'pending' | 'won' | 'lost';

export class Bet {
  constructor(
    public readonly id: string,
    public readonly roundId: string,
    public readonly playerId: string,
    public readonly amount: bigint,
    public status: BetStatus,
    public cashoutAt?: number,
    public payout?: bigint,
    public readonly createdAt: Date = new Date(),
  ) {}

  cashout(multiplier: number): void {
    if (this.status !== 'pending') throw new Error('Bet already settled');
    if (multiplier <= 0) throw new Error('Multiplier must be positive');
    this.status = 'won';
    this.cashoutAt = multiplier;
    this.payout = BigInt(Math.floor(Number(this.amount) * multiplier));
  }

  lose(): void {
    if (this.status !== 'pending') throw new Error('Bet already settled');
    this.status = 'lost';
    this.payout = BigInt(0);
  }

  getPayout(): bigint {
    return this.payout ?? BigInt(0);
  }
}