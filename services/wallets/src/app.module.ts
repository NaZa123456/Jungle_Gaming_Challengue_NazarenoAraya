import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { WalletsController } from './presentation/controllers/wallets.controller';
import { WalletConsumer } from './presentation/consumers/wallet.consumer';
import { PrismaService } from './infrastructure/persistence/prisma/prisma.service';
import { PrismaWalletRepository } from './infrastructure/persistence/prisma/prisma-wallet.repository';
import { WalletRepository } from './domain/wallet.repo';
import { DebitWalletUseCase } from './application/use-cases/debit-wallet.use-case';
import { CreditWalletUseCase } from './application/use-cases/credit-wallet.use-case';
import { JwtAuthGuard } from './presentation/guards/jwt-auth.guard';

@Module({
  imports: [
    JwtModule.register({}), // sin secret porque solo decodificamos, no verificamos firma
  ],
  controllers: [WalletsController, WalletConsumer],
  providers: [
    PrismaService,
    DebitWalletUseCase,
    CreditWalletUseCase,
    JwtAuthGuard,
    {
      provide: WalletRepository,
      useClass: PrismaWalletRepository,
    },
  ],
})
export class AppModule {}