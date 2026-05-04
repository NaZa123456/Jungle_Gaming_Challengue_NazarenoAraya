export type RoundStatus = 'betting' | 'running' | 'crashed';

export class Round {
  constructor(
    public readonly id: string,
    public status: RoundStatus,
    public readonly crashPoint: number,
    public readonly serverSeed: string,
    public readonly publicSeed: string,
    public readonly hash: string,
    public readonly createdAt: Date,
    public startedAt?: Date,
    public crashedAt?: Date,
  ) {}

  start(): void {
    if (this.status !== 'betting') throw new Error('Round is not in betting phase');
    this.status = 'running';
    this.startedAt = new Date();
  }

  crash(): void {
    if (this.status !== 'running') throw new Error('Round is not running');
    this.status = 'crashed';
    this.crashedAt = new Date();
  }

  isBetting(): boolean {
    return this.status === 'betting';
  }

  isRunning(): boolean {
    return this.status === 'running';
  }
}