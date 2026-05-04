import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { GamesController } from './presentation/controllers/games.controller';
import { GameGateway } from './presentation/gateways/game.gateway';
import { JwtAuthGuard } from './presentation/guards/jwt-auth.guard';
import { PrismaService } from './infrastructure/persistence/prisma/prisma.service';
import { PrismaRoundRepository } from './infrastructure/persistence/prisma/prisma-round.repository';
import { PrismaBetRepository } from './infrastructure/persistence/prisma/prisma-bet.repository';
import { RoundRepository } from './domain/repositories/round.repository';
import { BetRepository } from './domain/repositories/bet.repository';
import { PlaceBetUseCase } from './application/use-cases/place-bet.use-case';
import { CashOutUseCase } from './application/use-cases/cash-out.use-case';
import { GameEngineService } from './application/game-engine.service';
import { RabbitMQPublisher } from './infrastructure/messaging/rabbitmq.publisher';

@Module({
  imports: [
    JwtModule.register({}),
  ],
  controllers: [GamesController],
  providers: [
    PrismaService,
    GameEngineService,
    GameGateway,
    JwtAuthGuard,
    PlaceBetUseCase,
    CashOutUseCase,
    RabbitMQPublisher,
    {
      provide: RoundRepository,
      useClass: PrismaRoundRepository,
    },
    {
      provide: BetRepository,
      useClass: PrismaBetRepository,
    },
  ],
})
export class AppModule {}