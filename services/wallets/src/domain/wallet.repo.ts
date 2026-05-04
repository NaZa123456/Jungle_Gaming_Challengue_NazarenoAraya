export const WalletRepository = 'WalletRepository'; // token de inyección

export type IWalletRepository = {
  findByPlayerId(playerId: string): Promise<any | null>;
  save(wallet: any): Promise<void>;
}