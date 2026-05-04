import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import type { IRoundRepository } from '../../../domain/repositories/round.repository';
import { Round } from '../../../domain/entities/round.entity';

@Injectable()
export class PrismaRoundRepository implements IRoundRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Round | null> {
    const model = await this.prisma.round.findUnique({ where: { id } });
    if (!model) return null;
    return this.toDomain(model);
  }

  async findCurrent(): Promise<Round | null> {
    const model = await this.prisma.round.findFirst({
      where: { status: { in: ['betting', 'running'] } },
      orderBy: { createdAt: 'desc' },
    });
    if (!model) return null;
    return this.toDomain(model);
  }

  async findHistory(page: number, limit: number): Promise<{ rounds: Round[]; total: number }> {
    const [models, total] = await Promise.all([
      this.prisma.round.findMany({
        where: { status: 'crashed' },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.round.count({ where: { status: 'crashed' } }),
    ]);
    return { rounds: models.map(this.toDomain), total };
  }

  async save(round: Round): Promise<void> {
    await this.prisma.round.upsert({
      where: { id: round.id },
      create: {
        id: round.id,
        status: round.status,
        crashPoint: round.crashPoint,
        serverSeed: round.serverSeed,
        publicSeed: round.publicSeed,
        hash: round.hash,
        createdAt: round.createdAt,
        startedAt: round.startedAt,
        crashedAt: round.crashedAt,
      },
      update: {
        status: round.status,
        startedAt: round.startedAt,
        crashedAt: round.crashedAt,
      },
    });
  }

  private toDomain(model: any): Round {
    return new Round(
      model.id,
      model.status,
      model.crashPoint,
      model.serverSeed,
      model.publicSeed,
      model.hash,
      model.createdAt,
      model.startedAt,
      model.crashedAt,
    );
  }
}