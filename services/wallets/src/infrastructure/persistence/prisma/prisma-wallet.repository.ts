import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { WalletRepository, type IWalletRepository } from '../../../domain/wallet.repo';
import { Wallet } from '../../../domain/entities/wallet.entity';

@Injectable()
export class PrismaWalletRepository implements IWalletRepository {
  constructor(private prisma: PrismaService) {}

  async findByPlayerId(playerId: string): Promise<Wallet | null> {
    const model = await this.prisma.wallet.findUnique({ where: { playerId } });
    if (!model) return null;

    // Convertimos el modelo de DB a nuestra Entidad
    return new Wallet(model.id, model.playerId, model.balance); 
  }

  async save(wallet: Wallet): Promise<void> {
    await this.prisma.wallet.upsert({
      where: { playerId: wallet.playerId },
      update: { balance: wallet.getBalance() },
      create: {
        id: wallet.id,
        playerId: wallet.playerId,
        balance: wallet.getBalance(),
      },
    });
  }
}