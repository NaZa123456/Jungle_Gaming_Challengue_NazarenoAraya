import {
  Controller, Get, Post, Query, Param, UseGuards, BadRequestException, NotFoundException
} from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';
import { PlaceBetUseCase } from '../../application/use-cases/place-bet.use-case';
import { CashOutUseCase } from '../../application/use-cases/cash-out.use-case';
import { GameEngineService } from '../../application/game-engine.service';
import { RoundRepository } from '../../domain/repositories/round.repository';
import type { IRoundRepository } from '../../domain/repositories/round.repository';
import { BetRepository } from '../../domain/repositories/bet.repository';
import type { IBetRepository } from '../../domain/repositories/bet.repository';
import { Inject } from '@nestjs/common';
import { Body } from '@nestjs/common';
import { CrashPoint } from '../../domain/value-objects/crash-point.vo';

@Controller('games')
export class GamesController {
  constructor(
    private readonly placeBetUseCase: PlaceBetUseCase,
    private readonly cashOutUseCase: CashOutUseCase,
    private readonly gameEngine: GameEngineService,
    @Inject(RoundRepository) private readonly roundRepo: IRoundRepository,
    @Inject(BetRepository) private readonly betRepo: IBetRepository,
  ) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'games' };
  }

  

  @Get('rounds/current')
  async getCurrentRound() {
    const round = await this.roundRepo.findCurrent();
    if (!round) throw new NotFoundException('No active round');
    const bets = await this.betRepo.findByRoundId(round.id);
    return {
      ...round,
      multiplier: this.gameEngine.getCurrentMultiplier(),
      bets: bets.map(b => ({
        id: b.id,
        playerId: b.playerId,
        amount: b.amount.toString(),
        status: b.status,
        cashoutAt: b.cashoutAt,
        payout: b.payout?.toString(),
      })),
    };
  }

  @Get('rounds/history')
  async getHistory(@Query('page') page = '1', @Query('limit') limit = '20') {
    const { rounds, total } = await this.roundRepo.findHistory(+page, +limit);
    return {
      data: rounds.map(r => ({
        id: r.id,
        crashPoint: r.crashPoint,
        publicSeed: r.publicSeed,
        hash: r.hash,
        crashedAt: r.crashedAt,
      })),
      total,
      page: +page,
      limit: +limit,
    };
  }

  @Get('rounds/:roundId/verify')
  async verifyRound(@Param('roundId') roundId: string) {
    const round = await this.roundRepo.findById(roundId);
    if (!round) throw new NotFoundException('Round not found');
    const isValid = CrashPoint.verify(round.serverSeed, round.publicSeed, round.hash);
    const computed = CrashPoint.generate(round.serverSeed, round.publicSeed);
    return {
      roundId: round.id,
      serverSeed: round.serverSeed,
      publicSeed: round.publicSeed,
      hash: round.hash,
      crashPoint: round.crashPoint,
      computedCrashPoint: computed.value,
      isValid,
    };
  }

  @Get('bets/me')
  @UseGuards(JwtAuthGuard)
  async getMyBets(
    @CurrentUser() user: { id: string },
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    const { bets, total } = await this.betRepo.findByPlayer(user.id, +page, +limit);
    return {
      data: bets.map(b => ({
        id: b.id,
        roundId: b.roundId,
        amount: b.amount.toString(),
        status: b.status,
        cashoutAt: b.cashoutAt,
        payout: b.payout?.toString(),
        createdAt: b.createdAt,
      })),
      total,
    };
  }

  @Post('bet')
  @UseGuards(JwtAuthGuard)
  async placeBet(
    @CurrentUser() user: { id: string },
    @Body() body: { amount: number },
  ) {
    if (!body.amount) throw new BadRequestException('Amount is required');
    const amountInCents = BigInt(Math.round(body.amount * 100));
    const bet = await this.placeBetUseCase.execute(user.id, amountInCents);
    return {
      id: bet.id,
      roundId: bet.roundId,
      amount: bet.amount.toString(),
      status: bet.status,
    };
  }

  @Post('bet/cashout')
  @UseGuards(JwtAuthGuard)
  async cashOut(@CurrentUser() user: { id: string }) {
    const multiplier = this.gameEngine.getCurrentMultiplier();
    const bet = await this.cashOutUseCase.execute(user.id, multiplier);
    return {
      id: bet.id,
      payout: bet.getPayout().toString(),
      cashoutAt: bet.cashoutAt,
    };
  }
}