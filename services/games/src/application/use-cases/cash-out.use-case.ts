import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { RoundRepository } from '../../domain/repositories/round.repository';
import type { IRoundRepository } from '../../domain/repositories/round.repository';
import { BetRepository } from '../../domain/repositories/bet.repository';
import type { IBetRepository } from '../../domain/repositories/bet.repository';
import { Bet } from '../../domain/entities/bet.entity';
import { GameEngineService } from '../game-engine.service';

@Injectable()
export class CashOutUseCase {
  constructor(
    @Inject(RoundRepository) private readonly roundRepo: IRoundRepository,
    @Inject(BetRepository) private readonly betRepo: IBetRepository,
    private readonly gameEngine: GameEngineService,
  ) {}

  async execute(playerId: string, currentMultiplier: number): Promise<Bet> {
    const round = await this.roundRepo.findCurrent();
    if (!round) throw new BadRequestException('No active round');
    if (!round.isRunning()) throw new BadRequestException('Round is not running');

    const bet = await this.betRepo.findByPlayerAndRound(playerId, round.id);
    if (!bet) throw new BadRequestException('No active bet found');
    if (bet.status !== 'pending') throw new BadRequestException('Bet already settled');

    bet.cashout(currentMultiplier);
    await this.betRepo.save(bet);

    // Acreditar payout via RabbitMQ
    await this.gameEngine.creditPlayer(playerId, bet.getPayout());

    return bet;
  }
}