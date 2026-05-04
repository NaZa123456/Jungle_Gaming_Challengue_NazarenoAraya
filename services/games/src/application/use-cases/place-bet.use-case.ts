import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { RoundRepository } from '../../domain/repositories/round.repository';
import type { IRoundRepository } from '../../domain/repositories/round.repository';
import { BetRepository } from '../../domain/repositories/bet.repository';
import type { IBetRepository } from '../../domain/repositories/bet.repository';
import { Bet } from '../../domain/entities/bet.entity';
import { GameEngineService } from '../game-engine.service';

@Injectable()
export class PlaceBetUseCase {
  constructor(
    @Inject(RoundRepository) private readonly roundRepo: IRoundRepository,
    @Inject(BetRepository) private readonly betRepo: IBetRepository,
    private readonly gameEngine: GameEngineService,
  ) {}

  async execute(playerId: string, amount: bigint): Promise<Bet> {
    if (amount < 100n) throw new BadRequestException('Minimum bet is 1.00');
    if (amount > 100000n) throw new BadRequestException('Maximum bet is 1000.00');

    const round = await this.roundRepo.findCurrent();
    if (!round) throw new BadRequestException('No active round');
    if (!round.isBetting()) throw new BadRequestException('Betting phase is over');

    const existing = await this.betRepo.findByPlayerAndRound(playerId, round.id);
    if (existing) throw new BadRequestException('Already placed a bet this round');

    const bet = new Bet(crypto.randomUUID(), round.id, playerId, amount, 'pending');
    await this.betRepo.save(bet);

    // Debitar saldo via RabbitMQ
    await this.gameEngine.debitPlayer(playerId, amount);

    return bet;
  }
}