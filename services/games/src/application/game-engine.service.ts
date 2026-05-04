import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { RoundRepository } from '../domain/repositories/round.repository';
import type { IRoundRepository } from '../domain/repositories/round.repository';
import { BetRepository } from '../domain/repositories/bet.repository';
import type { IBetRepository } from '../domain/repositories/bet.repository';
import { Round } from '../domain/entities/round.entity';
import { CrashPoint } from '../domain/value-objects/crash-point.vo';
import { RabbitMQPublisher } from '../infrastructure/messaging/rabbitmq.publisher';
import { randomBytes } from 'crypto';

@Injectable()
export class GameEngineService implements OnModuleInit {
  private currentMultiplier: number = 1.0;
  private gameLoopInterval: ReturnType<typeof setInterval> | null = null;
  private bettingTimeout: ReturnType<typeof setTimeout> | null = null;
  private onRoundUpdate?: (event: any) => void;

  constructor(
    @Inject(RoundRepository) private readonly roundRepo: IRoundRepository,
    @Inject(BetRepository) private readonly betRepo: IBetRepository,
    private readonly publisher: RabbitMQPublisher,
  ) {}

  async onModuleInit() {
    await this.startNewRound();
  }

  setEventEmitter(callback: (event: any) => void) {
    this.onRoundUpdate = callback;
  }

  getCurrentMultiplier(): number {
    return this.currentMultiplier;
  }

  private emit(event: any) {
    if (this.onRoundUpdate) this.onRoundUpdate(event);
  }

  private async startNewRound() {
    const serverSeed = randomBytes(32).toString('hex');
    const publicSeed = CrashPoint.hashToPublicSeed(serverSeed);
    const crashPointVO = CrashPoint.generate(serverSeed, publicSeed);
    const { createHmac } = await import('crypto');
    const hash = createHmac('sha256', serverSeed).update(publicSeed).digest('hex');

    const round = new Round(
      crypto.randomUUID(),
      'betting',
      crashPointVO.value,
      serverSeed,
      publicSeed,
      hash,
      new Date(),
    );

    await this.roundRepo.save(round);
    this.currentMultiplier = 1.0;

    this.emit({ type: 'round:betting', payload: { roundId: round.id, publicSeed, hash, duration: 10000 } });

    this.bettingTimeout = setTimeout(() => this.runRound(round.id, crashPointVO.value), 10000);
  }

  private async runRound(roundId: string, crashPoint: number) {
    const round = await this.roundRepo.findById(roundId);
    if (!round) return;

    round.start();
    await this.roundRepo.save(round);

    this.emit({ type: 'round:started', payload: { roundId } });

    const startTime = Date.now();

    this.gameLoopInterval = setInterval(async () => {
      const elapsed = (Date.now() - startTime) / 1000;
      this.currentMultiplier = Math.floor(Math.pow(Math.E, 0.1 * elapsed) * 100) / 100;
      this.currentMultiplier = Math.max(1.0, this.currentMultiplier);

      this.emit({ type: 'round:tick', payload: { multiplier: this.currentMultiplier } });

      if (this.currentMultiplier >= crashPoint) {
        clearInterval(this.gameLoopInterval!);
        await this.crashRound(roundId, crashPoint);
      }
    }, 100);
  }

  private async crashRound(roundId: string, crashPoint: number) {
    const round = await this.roundRepo.findById(roundId);
    if (!round) return;

    round.crash();
    await this.roundRepo.save(round);

    const bets = await this.betRepo.findByRoundId(roundId);
    const pendingBets = bets.filter(b => b.status === 'pending');
    pendingBets.forEach(b => b.lose());
    await this.betRepo.saveMany(pendingBets);

    this.emit({
      type: 'round:crashed',
      payload: {
        roundId,
        crashPoint,
        serverSeed: round.serverSeed,
        publicSeed: round.publicSeed,
        hash: round.hash,
      },
    });

    setTimeout(() => this.startNewRound(), 3000);
  }

  async debitPlayer(playerId: string, amount: bigint) {
    await this.publisher.publish({
      type: 'debit',
      playerId,
      amount: Number(amount),
    });
  }

  async creditPlayer(playerId: string, amount: bigint) {
    await this.publisher.publish({
      type: 'credit',
      playerId,
      amount: Number(amount),
    });
  }
}