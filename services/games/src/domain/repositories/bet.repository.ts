import { Bet } from '../entities/bet.entity';

export const BetRepository = 'BetRepository';

export type IBetRepository = {
  findById(id: string): Promise<Bet | null>;
  findByRoundId(roundId: string): Promise<Bet[]>;
  findByPlayerAndRound(playerId: string, roundId: string): Promise<Bet | null>;
  findByPlayer(playerId: string, page: number, limit: number): Promise<{ bets: Bet[]; total: number }>;
  save(bet: Bet): Promise<void>;
  saveMany(bets: Bet[]): Promise<void>;
};