import { Injectable, Inject } from '@nestjs/common';
import { WalletRepository, type IWalletRepository } from '../../domain/wallet.repo';

@Injectable()
export class DebitWalletUseCase {
  constructor(
    @Inject(WalletRepository) 
private readonly walletRepository: IWalletRepository,
  ) {}

  async execute(playerId: string, amount: bigint): Promise<void> {
    const wallet = await this.walletRepository.findByPlayerId(playerId);
    
    if (!wallet) {
      throw new Error('Wallet not found'); 
    }

    
    wallet.debit(amount); 
    
    // Save
    await this.walletRepository.save(wallet); 
  }
}