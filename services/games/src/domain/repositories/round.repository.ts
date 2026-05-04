import { Round } from '../entities/round.entity';

export const RoundRepository = 'RoundRepository';

export type IRoundRepository = {
  findById(id: string): Promise<Round | null>;
  findCurrent(): Promise<Round | null>;
  findHistory(page: number, limit: number): Promise<{ rounds: Round[]; total: number }>;
  save(round: Round): Promise<void>;
};
