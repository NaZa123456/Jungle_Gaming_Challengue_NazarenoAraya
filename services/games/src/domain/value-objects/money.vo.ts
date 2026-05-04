export class Money {
  private constructor(public readonly cents: bigint) {}

  static fromCents(cents: bigint): Money {
    if (cents < 0n) throw new Error('Money cannot be negative');
    return new Money(cents);
  }

  static fromDecimal(value: number): Money {
    if (value < 0) throw new Error('Money cannot be negative');
    return new Money(BigInt(Math.round(value * 100)));
  }

  multiply(multiplier: number): Money {
    return new Money(BigInt(Math.floor(Number(this.cents) * multiplier)));
  }

  toCents(): bigint {
    return this.cents;
  }

  toString(): string {
    return (Number(this.cents) / 100).toFixed(2);
  }
}