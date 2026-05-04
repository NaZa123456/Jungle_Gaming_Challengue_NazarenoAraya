import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { DebitWalletUseCase } from '../../application/use-cases/debit-wallet.use-case';
import { CreditWalletUseCase } from '../../application/use-cases/credit-wallet.use-case';

@Controller()
export class WalletConsumer {
  constructor(
    private readonly debitUseCase: DebitWalletUseCase,
    private readonly creditUseCase: CreditWalletUseCase
  ) {}

  @EventPattern('wallet.update_balance')
  async handleUpdateBalance(@Payload() data: { playerId: string; amount: number; type: 'credit' | 'debit' }) {
    try {
      const amountBigInt = BigInt(data.amount); // ya viene en centavos como entero

      if (data.type === 'debit') {
        await this.debitUseCase.execute(data.playerId, amountBigInt);
      } else {
        await this.creditUseCase.execute(data.playerId, amountBigInt);
      }

      console.log(`[WalletConsumer] Balance updated for ${data.playerId}: ${data.type} ${data.amount}`);
    } catch (error: any) {
      console.error(`[WalletConsumer] Error updating balance: ${error.message}`);
    }
  }
}