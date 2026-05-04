import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../../../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService implements OnModuleInit {
  private client: PrismaClient;

  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });
    this.client = new PrismaClient({ adapter });
  }

  get wallet() {
    return this.client.wallet;
  }

  async onModuleInit() {
    try {
      await this.client.$connect();
    } catch (error) {
      console.error('Error conectando a la base de datos:', error);
      throw error;
    }
  }
}