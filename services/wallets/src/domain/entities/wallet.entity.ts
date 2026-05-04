export class Wallet {
  constructor(
    public readonly id: string,
    public readonly playerId: string,
    private balance: bigint, // Siempre en centavos
  ) {}

  public debit(amount: bigint): void {
    if (amount <= 0n) throw new Error('Amount must be positive');
    if (this.balance < amount) throw new Error('Insufficient funds'); // Regla eliminatoria
    this.balance -= amount;
  }

  public credit(amount: bigint): void {
    if (amount <= 0n) throw new Error('Amount must be positive');
    this.balance += amount;
  }

  public getBalance(): bigint {
    return this.balance;
  }
}