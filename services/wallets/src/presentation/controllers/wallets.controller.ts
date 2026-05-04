import { Controller, Get, Post, Inject, NotFoundException, UseGuards } from "@nestjs/common";
import { WalletRepository, type IWalletRepository } from '../../domain/wallet.repo';
import { JwtAuthGuard } from "../guards/jwt-auth.guard";
import { CurrentUser } from "../decorators/current-user.decorator";

@Controller('wallets')
export class WalletsController {
  @Inject(WalletRepository)
  private readonly walletRepository!: IWalletRepository;

  @Get('health')
  check() {
    return { status: "ok", service: "wallets" };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createWallet(@CurrentUser() user: { id: string; username: string }) {
    const existing = await this.walletRepository.findByPlayerId(user.id);
    if (existing) return { id: existing.id, playerId: existing.playerId, balance: existing.getBalance().toString() };

    const { Wallet } = await import('../../domain/entities/wallet.entity');
    const wallet = new Wallet(crypto.randomUUID(), user.id, BigInt(0));
    await this.walletRepository.save(wallet);
    return { id: wallet.id, playerId: wallet.playerId, balance: wallet.getBalance().toString() };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getBalance(@CurrentUser() user: { id: string }) {
    const wallet = await this.walletRepository.findByPlayerId(user.id);
    if (!wallet) throw new NotFoundException('Wallet not found');
    return { id: wallet.id, playerId: wallet.playerId, balance: wallet.getBalance().toString() };
  }
}