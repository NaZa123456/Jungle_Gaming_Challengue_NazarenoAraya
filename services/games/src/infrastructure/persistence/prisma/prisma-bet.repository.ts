import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { BetRepository } from '../../../domain/repositories/bet.repository';
import type { IBetRepository } from '../../../domain/repositories/bet.repository';
import { Bet } from '../../../domain/entities/bet.entity';

@Injectable()
export class PrismaBetRepository implements IBetRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Bet | null> {
    const model = await this.prisma.bet.findUnique({ where: { id } });
    if (!model) return null;
    return this.toDomain(model);
  }

  async findByRoundId(roundId: string): Promise<Bet[]> {
    const models = await this.prisma.bet.findMany({ where: { roundId } });
    return models.map(this.toDomain);
  }

  async findByPlayerAndRound(playerId: string, roundId: string): Promise<Bet | null> {
    const model = await this.prisma.bet.findUnique({
      where: { roundId_playerId: { roundId, playerId } },
    });
    if (!model) return null;
    return this.toDomain(model);
  }

  async findByPlayer(playerId: string, page: number, limit: number): Promise<{ bets: Bet[]; total: number }> {
    const [models, total] = await Promise.all([
      this.prisma.bet.findMany({
        where: { playerId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.bet.count({ where: { playerId } }),
    ]);
    return { bets: models.map(this.toDomain), total };
  }

  async save(bet: Bet): Promise<void> {
    await this.prisma.bet.upsert({
      where: { id: bet.id },
      create: {
        id: bet.id,
        roundId: bet.roundId,
        playerId: bet.playerId,
        amount: bet.amount,
        status: bet.status,
        cashoutAt: bet.cashoutAt,
        payout: bet.payout,
        createdAt: bet.createdAt,
      },
      update: {
        status: bet.status,
        cashoutAt: bet.cashoutAt,
        payout: bet.payout,
      },
    });
  }

  async saveMany(bets: Bet[]): Promise<void> {
    await Promise.all(bets.map(bet => this.save(bet)));
  }

  private toDomain(model: any): Bet {
    return new Bet(
      model.id,
      model.roundId,
      model.playerId,
      model.amount,
      model.status,
      model.cashoutAt,
      model.payout,
      model.createdAt,
    );
  }
}